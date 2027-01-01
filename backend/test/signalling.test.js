import assert from "node:assert/strict";
import { once } from "node:events";
import { afterEach, beforeEach, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { io as connectClient } from "socket.io-client";
import { loadConfig } from "../src/config.js";
import { createServer } from "../src/createServer.js";
import { MAX_PARTICIPANTS } from "../src/roomRegistry.js";

const STUN = "stun:stun.example.org:3478";

let server;
let baseUrl;
let clients;

beforeEach(async () => {
  clients = [];
  server = createServer(loadConfig({ PORT: "0", STUN_URLS: STUN }));
  server.httpServer.listen(0);
  await once(server.httpServer, "listening");
  baseUrl = `http://localhost:${server.httpServer.address().port}`;
});

afterEach(async () => {
  clients.forEach((client) => client.disconnect());
  await server.io.close();
});

const connect = async () => {
  const client = connectClient(baseUrl, { forceNew: true });
  clients.push(client);
  await once(client, "connect");
  return client;
};

const host = async (identity = "Host") => {
  const client = await connect();
  const reply = await client.emitWithAck("create-room", { identity });
  return { client, roomId: reply.roomId, reply };
};

const join = async (roomId, identity = "Guest") => {
  const client = await connect();
  const reply = await client.emitWithAck("join-room", { identity, roomId });
  return { client, reply };
};

const getRoom = async (roomId) =>
  (await fetch(`${baseUrl}/api/room-exists/${roomId}`)).json();

test("a guest joins and both sides learn about each other", async () => {
  const { client, roomId, reply: hosted } = await host("Asha");
  assert.deepEqual(hosted.iceServers, [{ urls: STUN }]);

  const joined = once(client, "participant-joined");
  const guest = await join(roomId, "  Ben ");

  assert.deepEqual(
    guest.reply.participants.map(({ identity }) => identity),
    ["Asha", "Ben"]
  );
  const [participant] = await joined;
  assert.equal(participant.socketId, guest.client.id);
});

test("the server refuses more people than a meeting can hold", async () => {
  const { roomId } = await host();
  for (let count = 2; count <= MAX_PARTICIPANTS; count += 1) {
    assert.equal((await join(roomId)).reply.ok, true);
  }
  assert.deepEqual(await getRoom(roomId), { roomExists: true, full: true });
  assert.equal((await join(roomId)).reply.code, "ROOM_FULL");
});

test("joining an unknown meeting fails without crashing the server", async () => {
  assert.equal((await join("missing")).reply.code, "ROOM_NOT_FOUND");
  assert.equal((await join({ $ne: null })).reply.code, "ROOM_NOT_FOUND");

  const client = await connect();
  client.emit("join-room");
  client.emit("signal", null);
  client.emit("direct-message", "text");
  const reply = await client.emitWithAck("create-room", { identity: " " });
  assert.equal(reply.code, "INVALID_INPUT");
  assert.equal((await fetch(`${baseUrl}/api/health`)).status, 200);
});

test("one connection cannot be in two meetings", async () => {
  const first = await host();
  const second = await host();
  const reply = await first.client.emitWithAck("join-room", {
    identity: "Host",
    roomId: second.roomId,
  });
  assert.equal(reply.code, "ALREADY_IN_ROOM");
});

test("signals and private messages reach a member of the same meeting", async () => {
  const { client, roomId } = await host();
  const guest = await join(roomId);

  const signalled = once(client, "signal");
  guest.client.emit("signal", { to: client.id, signal: { type: "offer" } });
  assert.deepEqual((await signalled)[0], {
    from: guest.client.id,
    signal: { type: "offer" },
  });

  const messaged = once(client, "direct-message");
  // A forged sender in the payload must not be passed on.
  await guest.client.emitWithAck("direct-message", {
    to: client.id,
    from: "forged",
    content: " hello ",
  });
  assert.deepEqual((await messaged)[0], {
    from: guest.client.id,
    content: "hello",
  });
});

test("outsiders cannot signal or message people in a meeting", async () => {
  const { client, roomId } = await host();
  const member = await join(roomId);
  const otherMeeting = await host();
  const noMeeting = await connect();

  const received = [];
  client.on("signal", (data) => received.push(data));
  client.on("direct-message", (data) => received.push(data));

  for (const outsider of [otherMeeting.client, noMeeting]) {
    for (const event of ["signal", "direct-message"]) {
      const reply = await outsider.emitWithAck(event, {
        to: client.id,
        signal: {},
        content: "hi",
      });
      assert.equal(reply.code, "NOT_IN_SAME_ROOM");
    }
  }
  // A room id is not a person: it must not broadcast to the whole meeting.
  const reply = await member.client.emitWithAck("direct-message", {
    to: roomId,
    content: "hi",
  });
  assert.equal(reply.code, "NOT_IN_SAME_ROOM");

  await wait(50);
  assert.deepEqual(received, []);
});

test("leaving tells the others, and the last one out closes the meeting", async () => {
  const { client, roomId } = await host();
  const guest = await join(roomId);
  const guestId = guest.client.id;

  const left = once(client, "participant-left");
  guest.client.disconnect();
  assert.deepEqual((await left)[0], { socketId: guestId });

  client.disconnect();
  for (let tries = 0; tries < 20 && (await getRoom(roomId)).roomExists; tries += 1) {
    await wait(25);
  }
  assert.equal((await getRoom(roomId)).roomExists, false);
});

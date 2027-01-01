import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { loadConfig } from "../src/config.js";
import { createIceServerProvider } from "../src/iceServers.js";

const settings = {
  stunUrls: ["stun:one"],
  twilio: { accountSid: "sid", authToken: "token" },
};

test("production needs an explicit client origin", () => {
  assert.throws(() => loadConfig({ NODE_ENV: "production" }), /CLIENT_ORIGIN/);
});

test("half a Twilio key pair is rejected", () => {
  assert.throws(() => loadConfig({ TWILIO_ACCOUNT_SID: "sid" }), /TWILIO/);
});

test("one Twilio token is fetched and shared between participants", async () => {
  const createToken = mock.fn(async () => ({
    iceServers: [{ url: "turn:x", urls: "turn:x", username: "u", credential: "c" }],
  }));
  const getIceServers = createIceServerProvider(settings, createToken);

  await getIceServers();
  assert.deepEqual(await getIceServers(), [
    { urls: "stun:one" },
    { urls: "turn:x", username: "u", credential: "c" },
  ]);
  assert.equal(createToken.mock.callCount(), 1);
});

test("meetings still start with STUN when Twilio fails", async (t) => {
  t.mock.method(console, "error", () => {});
  const getIceServers = createIceServerProvider(settings, async () => {
    throw new Error("unavailable");
  });
  assert.deepEqual(await getIceServers(), [{ urls: "stun:one" }]);
});

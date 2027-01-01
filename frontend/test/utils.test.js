import assert from "node:assert/strict";
import { test } from "node:test";
import {
  decodeChatMessage,
  encodeChatMessage,
  MAX_MESSAGE_LENGTH,
} from "../src/utils/chatMessage.js";
import { buildInviteLink, parseRoomId } from "../src/utils/meetingLink.js";

test("an invite link and a plain ID both lead to the same meeting", () => {
  const link = buildInviteLink("http://localhost:4142", "abc-123");
  assert.equal(parseRoomId(link), "abc-123");
  assert.equal(parseRoomId("  abc-123 "), "abc-123");
});

test("a link without a meeting gives an empty ID", () => {
  assert.equal(parseRoomId("http://localhost:4142/join-room"), "");
});

test("a chat message survives encoding, newlines and markup included", () => {
  const content = '<b>"hi"</b>\nthere';
  assert.equal(decodeChatMessage(encodeChatMessage(content)), content);
});

test("malformed chat data from another browser is ignored", () => {
  for (const data of ["not json", "null", "{}", '{"content":5}', '{"content":"  "}']) {
    assert.equal(decodeChatMessage(data), null, data);
  }
});

test("an oversized chat message is cut to the limit", () => {
  const data = encodeChatMessage("x".repeat(MAX_MESSAGE_LENGTH + 50));
  assert.equal(decodeChatMessage(data).length, MAX_MESSAGE_LENGTH);
});

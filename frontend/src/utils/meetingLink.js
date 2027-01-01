export const buildInviteLink = (origin, roomId) =>
  `${origin}/join-room?room=${encodeURIComponent(roomId)}`;

/** Accepts a meeting ID or a pasted invite link and returns the meeting ID. */
export const parseRoomId = (text) => {
  const value = text.trim();
  if (!URL.canParse(value)) return value;
  return new URL(value).searchParams.get("room")?.trim() ?? "";
};

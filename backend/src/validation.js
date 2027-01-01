import { MeetingError } from "./meetingError.js";

export const MAX_NAME_LENGTH = 40;
export const MAX_MESSAGE_LENGTH = 1000;

const requireText = (value, label, maxLength) => {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) {
    throw new MeetingError("INVALID_INPUT", `${label} is required.`);
  }
  if (text.length > maxLength) {
    throw new MeetingError(
      "INVALID_INPUT",
      `${label} can have at most ${maxLength} characters.`
    );
  }
  return text;
};

export const parseName = (value) =>
  requireText(value, "Your name", MAX_NAME_LENGTH);

export const parseMessage = (value) =>
  requireText(value, "A message", MAX_MESSAGE_LENGTH);

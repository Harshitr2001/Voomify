export const MAX_MESSAGE_LENGTH = 1000;

/** Group chat travels directly between browsers, so incoming data is untrusted. */
export const encodeChatMessage = (content) => JSON.stringify({ content });

export const decodeChatMessage = (data) => {
  try {
    const { content } = JSON.parse(data);
    if (typeof content !== "string") return null;
    return content.trim().slice(0, MAX_MESSAGE_LENGTH) || null;
  } catch {
    return null;
  }
};

import { SERVER_URL } from "../config";

export const getRoomStatus = async (roomId) => {
  const response = await fetch(
    `${SERVER_URL}/api/room-exists/${encodeURIComponent(roomId)}`
  );
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
};

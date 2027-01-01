import { randomUUID } from "node:crypto";
import { MeetingError } from "./meetingError.js";

// Every participant sends video to every other one, so rooms stay small.
export const MAX_PARTICIPANTS = 4;

/** Rooms and their members, kept in memory and keyed by socket id. */
export class RoomRegistry {
  #rooms = new Map(); // roomId -> Map(socketId -> participant)
  #roomIdBySocket = new Map();

  create(participant) {
    this.#assertNotInRoom(participant.socketId);
    const roomId = randomUUID();
    this.#rooms.set(roomId, new Map());
    this.#add(roomId, participant);
    return roomId;
  }

  join(roomId, participant) {
    this.#assertNotInRoom(participant.socketId);
    const { exists, full } = this.status(roomId);
    if (!exists) {
      throw new MeetingError(
        "ROOM_NOT_FOUND",
        "Meeting not found. Check your meeting ID."
      );
    }
    if (full) {
      throw new MeetingError(
        "ROOM_FULL",
        "Meeting is full. Please try again later."
      );
    }
    this.#add(roomId, participant);
  }

  /** Removes the socket and returns the room id it was in, if any. */
  leave(socketId) {
    const roomId = this.#roomIdBySocket.get(socketId);
    if (!roomId) return null;

    const room = this.#rooms.get(roomId);
    room.delete(socketId);
    this.#roomIdBySocket.delete(socketId);
    if (room.size === 0) this.#rooms.delete(roomId);
    return roomId;
  }

  status(roomId) {
    const room = this.#rooms.get(roomId);
    return {
      exists: Boolean(room),
      full: Boolean(room) && room.size >= MAX_PARTICIPANTS,
    };
  }

  participants(roomId) {
    return [...(this.#rooms.get(roomId)?.values() ?? [])];
  }

  assertSameRoom(socketId, otherSocketId) {
    const roomId = this.#roomIdBySocket.get(socketId);
    if (!roomId || roomId !== this.#roomIdBySocket.get(otherSocketId)) {
      throw new MeetingError(
        "NOT_IN_SAME_ROOM",
        "This person is not in your meeting."
      );
    }
  }

  #add(roomId, participant) {
    this.#rooms.get(roomId).set(participant.socketId, participant);
    this.#roomIdBySocket.set(participant.socketId, roomId);
  }

  #assertNotInRoom(socketId) {
    if (this.#roomIdBySocket.has(socketId)) {
      throw new MeetingError("ALREADY_IN_ROOM", "You are already in a meeting.");
    }
  }
}

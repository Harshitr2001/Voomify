import { Server } from "socket.io";
import { MeetingError } from "./meetingError.js";
import { parseMessage, parseName } from "./validation.js";

const MAX_PAYLOAD_BYTES = 100 * 1024;

/**
 * Runs a handler and answers the client's acknowledgement with its result.
 * A malformed event can therefore never crash the server for everybody else.
 */
const withReply = (handler) => async (payload, reply) => {
  const respond = typeof reply === "function" ? reply : () => {};
  try {
    respond({ ok: true, ...(await handler(payload ?? {})) });
  } catch (error) {
    if (!(error instanceof MeetingError)) console.error(error);
    respond({
      ok: false,
      code: error.code ?? "SERVER_ERROR",
      message:
        error instanceof MeetingError
          ? error.message
          : "Something went wrong. Please try again.",
    });
  }
};

export const attachSignalling = (
  httpServer,
  { config, rooms, getIceServers }
) => {
  const io = new Server(httpServer, {
    cors: { origin: config.clientOrigins },
    maxHttpBufferSize: MAX_PAYLOAD_BYTES,
  });

  io.on("connection", (socket) => {
    const toParticipant = ({ identity, onlyAudio }) => ({
      socketId: socket.id,
      identity: parseName(identity),
      onlyAudio: onlyAudio === true,
    });

    const fetchIceServers = async () => {
      const iceServers = await getIceServers();
      if (!socket.connected) {
        throw new MeetingError("DISCONNECTED", "The connection was lost.");
      }
      return iceServers;
    };

    const leaveRoom = () => {
      const roomId = rooms.leave(socket.id);
      if (!roomId) return;
      io.to(roomId).emit("participant-left", { socketId: socket.id });
    };

    const createRoom = async (payload) => {
      const participant = toParticipant(payload);
      const iceServers = await fetchIceServers();
      const roomId = rooms.create(participant);
      socket.join(roomId);
      return { roomId, iceServers, participants: rooms.participants(roomId) };
    };

    const joinRoom = async (payload) => {
      const participant = toParticipant(payload);
      const { roomId } = payload;
      const iceServers = await fetchIceServers();
      rooms.join(roomId, participant);
      socket.join(roomId);
      // Members hear about the newcomer before any of its WebRTC offers arrive.
      socket.to(roomId).emit("participant-joined", participant);
      return { roomId, iceServers, participants: rooms.participants(roomId) };
    };

    const relaySignal = ({ to, signal }) => {
      rooms.assertSameRoom(socket.id, to);
      io.to(to).emit("signal", { from: socket.id, signal });
    };

    const relayDirectMessage = ({ to, content }) => {
      rooms.assertSameRoom(socket.id, to);
      const message = { from: socket.id, content: parseMessage(content) };
      io.to(to).emit("direct-message", message);
      return { content: message.content };
    };

    socket.on("create-room", withReply(createRoom));
    socket.on("join-room", withReply(joinRoom));
    socket.on("signal", withReply(relaySignal));
    socket.on("direct-message", withReply(relayDirectMessage));
    // Clients open one socket per meeting and close it to leave.
    socket.on("disconnect", leaveRoom);
  });

  return io;
};

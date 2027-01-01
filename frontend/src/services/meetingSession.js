import { io } from "socket.io-client";
import { SERVER_URL } from "../config";
import { chatActions } from "../store/chatSlice";
import { meetingActions } from "../store/meetingSlice";
import { store } from "../store/store";
import { decodeChatMessage, encodeChatMessage } from "../utils/chatMessage";
import { describeMediaError } from "../utils/mediaErrors";
import * as mediaStreams from "./mediaStreams";
import { PeerConnections } from "./peerConnections";

const REPLY_TIMEOUT_MS = 10_000;
const CAMERA = { width: { ideal: 640 }, height: { ideal: 480 } };

// The meeting this tab is in: { socket, peers, localStream, screenStream }.
let session = null;

const { dispatch, getState } = store;

const stopTracks = (stream) =>
  stream?.getTracks().forEach((track) => track.stop());

const request = async (socket, event, payload) => {
  const { ok, message, ...result } = await socket
    .timeout(REPLY_TIMEOUT_MS)
    .emitWithAck(event, payload)
    .catch(() => {
      throw new Error("The meeting server did not answer. Please try again.");
    });
  if (!ok) throw new Error(message);
  return result;
};

const getLocalMedia = (onlyAudio) => {
  if (!navigator.mediaDevices) {
    throw new Error(
      "The camera and microphone only work on HTTPS pages or on localhost."
    );
  }
  return navigator.mediaDevices
    .getUserMedia({ audio: true, video: onlyAudio ? false : CAMERA })
    .catch((error) => {
      throw new Error(describeMediaError(error));
    });
};

const fail = (message) => {
  stopMeeting();
  dispatch(meetingActions.connectionFailed(message));
};

const createPeers = (localStream, socket) =>
  new PeerConnections(localStream, {
    onSignal: (to, signal) => socket.emit("signal", { to, signal }),
    onStream: mediaStreams.setRemoteStream,
    onStateChange: (socketId, connection) => {
      if (connection === "failed") mediaStreams.removeRemoteStream(socketId);
      dispatch(
        meetingActions.participantConnectionChanged({ socketId, connection })
      );
    },
    onData: (socketId, data) => {
      const content = decodeChatMessage(data);
      // The name comes from the server's list, not from the sender's message.
      const sender = getState().meeting.participants.find(
        (participant) => participant.socketId === socketId
      );
      if (!content || !sender) return;
      dispatch(
        chatActions.groupMessageAdded({
          author: sender.identity,
          content,
          isMine: false,
        })
      );
    },
  });

/** Runs on the first connection and again after every reconnection. */
const enterRoom = async ({ socket, peers }) => {
  const { identity, onlyAudio, roomId } = getState().meeting;
  peers.closeAll();

  try {
    const room = roomId
      ? await request(socket, "join-room", { identity, onlyAudio, roomId })
      : await request(socket, "create-room", { identity, onlyAudio });
    if (session?.socket !== socket) return;

    peers.iceServers = room.iceServers;
    dispatch(meetingActions.roomEntered({ ...room, selfId: socket.id }));
    room.participants
      .filter(({ socketId }) => socketId !== socket.id)
      .forEach(({ socketId }) => peers.open(socketId, { initiator: true }));
  } catch (error) {
    if (session?.socket !== socket) return;
    // The connection dropped mid-request: socket.io reconnects and retries.
    if (!socket.connected) return;
    fail(error.message);
  }
};

const listen = (current) => {
  const { socket, peers } = current;

  socket.on("connect", () => enterRoom(current));

  socket.on("connect_error", () => {
    if (getState().meeting.status === "connecting") {
      fail("Cannot reach the meeting server. Please try again.");
    }
  });

  socket.on("disconnect", (reason) => {
    if (reason !== "io client disconnect") {
      dispatch(meetingActions.connectionLost());
    }
  });

  socket.on("participant-joined", (participant) => {
    dispatch(meetingActions.participantJoined(participant));
    peers.open(participant.socketId, { initiator: false });
  });

  socket.on("participant-left", ({ socketId }) => {
    peers.close(socketId);
    mediaStreams.removeRemoteStream(socketId);
    dispatch(meetingActions.participantLeft(socketId));
  });

  socket.on("signal", ({ from, signal }) => peers.signal(from, signal));

  socket.on("direct-message", ({ from, content }) => {
    dispatch(
      chatActions.directMessageAdded({ socketId: from, content, isMine: false })
    );
  });
};

/** Starts the devices, then creates or joins the meeting in the store. */
export const startMeeting = async () => {
  stopMeeting();
  const current = {};
  session = current;
  dispatch(meetingActions.connecting());

  try {
    const localStream = await getLocalMedia(getState().meeting.onlyAudio);
    if (session !== current) {
      stopTracks(localStream);
      return;
    }
    current.localStream = localStream;
    current.socket = io(SERVER_URL, { forceNew: true });
    current.peers = createPeers(localStream, current.socket);
    mediaStreams.setLocalStream(localStream);
    listen(current);
  } catch (error) {
    if (session === current) fail(error.message);
  }
};

export const stopMeeting = () => {
  const current = session;
  session = null;
  if (!current) return;

  current.socket?.disconnect();
  current.peers?.closeAll();
  stopTracks(current.localStream);
  stopTracks(current.screenStream);
  mediaStreams.clearStreams();
};

export const toggleMic = () => {
  const [track] = session.localStream.getAudioTracks();
  track.enabled = !track.enabled;
  dispatch(meetingActions.micToggled());
};

export const toggleCamera = () => {
  const [track] = session.localStream.getVideoTracks();
  track.enabled = !track.enabled;
  dispatch(meetingActions.cameraToggled());
};

const stopScreenShare = () => {
  session.peers.sendVideoTrack(session.localStream.getVideoTracks()[0]);
  stopTracks(session.screenStream);
  session.screenStream = null;
  mediaStreams.setScreenStream(null);
  dispatch(meetingActions.screenShareChanged(false));
};

const startScreenShare = async () => {
  const current = session;
  let stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      audio: false,
      video: true,
    });
  } catch {
    return; // the person closed the browser's screen picker
  }
  if (session !== current) {
    stopTracks(stream);
    return;
  }

  const [track] = stream.getVideoTracks();
  // Also covers the browser's own "Stop sharing" button.
  track.addEventListener("ended", () => {
    if (session?.screenStream === stream) stopScreenShare();
  });
  current.screenStream = stream;
  current.peers.sendVideoTrack(track);
  mediaStreams.setScreenStream(stream);
  dispatch(meetingActions.screenShareChanged(true));
};

export const toggleScreenShare = () =>
  session.screenStream ? stopScreenShare() : startScreenShare();

export const sendGroupMessage = (content) => {
  session.peers.broadcast(encodeChatMessage(content));
  dispatch(
    chatActions.groupMessageAdded({
      author: getState().meeting.identity,
      content,
      isMine: true,
    })
  );
};

/** Resolves once the server has passed the message on; rejects otherwise. */
export const sendDirectMessage = async (socketId, text) => {
  const { content } = await request(session.socket, "direct-message", {
    to: socketId,
    content: text,
  });
  dispatch(chatActions.directMessageAdded({ socketId, content, isMine: true }));
};

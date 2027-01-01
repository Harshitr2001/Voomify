import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  identity: "",
  onlyAudio: false,
  roomId: null, // null while hosting a meeting that has not been created yet
  selfId: null,
  status: "idle", // idle | connecting | connected | reconnecting | failed
  error: null,
  participants: [], // { socketId, identity, onlyAudio, connection }
  isMicOn: true,
  isCameraOn: true,
  isSharingScreen: false,
};

const meetingSlice = createSlice({
  name: "meeting",
  initialState,
  reducers: {
    meetingPrepared: (state, { payload }) => ({
      ...initialState,
      identity: payload.identity,
      onlyAudio: payload.onlyAudio,
      roomId: payload.roomId,
    }),
    meetingLeft: () => initialState,
    connecting: (state) => {
      state.status = "connecting";
      state.error = null;
      state.participants = [];
      state.isMicOn = true;
      state.isCameraOn = true;
      state.isSharingScreen = false;
    },
    connectionLost: (state) => {
      state.status = "reconnecting";
    },
    connectionFailed: (state, { payload }) => {
      state.status = "failed";
      state.error = payload;
    },
    roomEntered: (state, { payload }) => {
      state.status = "connected";
      state.roomId = payload.roomId;
      state.selfId = payload.selfId;
      state.participants = payload.participants.map((participant) => ({
        ...participant,
        connection: "connecting",
      }));
    },
    participantJoined: (state, { payload }) => {
      state.participants.push({ ...payload, connection: "connecting" });
    },
    participantLeft: (state, { payload }) => {
      state.participants = state.participants.filter(
        ({ socketId }) => socketId !== payload
      );
    },
    participantConnectionChanged: (state, { payload }) => {
      const participant = state.participants.find(
        ({ socketId }) => socketId === payload.socketId
      );
      if (participant) participant.connection = payload.connection;
    },
    micToggled: (state) => {
      state.isMicOn = !state.isMicOn;
    },
    cameraToggled: (state) => {
      state.isCameraOn = !state.isCameraOn;
    },
    screenShareChanged: (state, { payload }) => {
      state.isSharingScreen = payload;
    },
  },
});

export const meetingActions = meetingSlice.actions;
export const selectMeeting = (state) => state.meeting;
export default meetingSlice.reducer;

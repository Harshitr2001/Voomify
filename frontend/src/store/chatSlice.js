import { createSlice, nanoid } from "@reduxjs/toolkit";
import { meetingActions } from "./meetingSlice";

const initialState = {
  groupMessages: [], // { id, author, content, isMine }
  conversations: {}, // other person's socketId -> { messages, unread }
  activeConversation: null, // { socketId, identity }
};

const withId = (payload) => ({ payload: { ...payload, id: nanoid() } });

const conversationWith = (state, socketId) => {
  state.conversations[socketId] ??= { messages: [], unread: 0 };
  return state.conversations[socketId];
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    groupMessageAdded: {
      prepare: withId,
      reducer: (state, { payload }) => {
        state.groupMessages.push(payload);
      },
    },
    directMessageAdded: {
      prepare: withId,
      reducer: (state, { payload: { socketId, ...message } }) => {
        const conversation = conversationWith(state, socketId);
        conversation.messages.push(message);
        if (state.activeConversation?.socketId !== socketId) {
          conversation.unread += 1;
        }
      },
    },
    conversationOpened: (state, { payload: { socketId, identity } }) => {
      state.activeConversation = { socketId, identity };
      conversationWith(state, socketId).unread = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(meetingActions.meetingPrepared, () => initialState)
      .addCase(meetingActions.meetingLeft, () => initialState);
  },
});

export const chatActions = chatSlice.actions;
export const selectChat = (state) => state.chat;
export const selectHasUnread = (state) =>
  Object.values(state.chat.conversations).some(({ unread }) => unread > 0);
export default chatSlice.reducer;

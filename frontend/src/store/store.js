import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./chatSlice";
import meetingReducer from "./meetingSlice";

export const store = configureStore({
  reducer: { meeting: meetingReducer, chat: chatReducer },
});

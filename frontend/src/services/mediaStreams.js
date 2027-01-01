import { useSyncExternalStore } from "react";

// MediaStream objects cannot be serialised, so they live here and not in Redux.
const EMPTY = { local: null, screen: null, remote: {} };

let snapshot = EMPTY;
const listeners = new Set();

const update = (changes) => {
  snapshot = { ...snapshot, ...changes };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const setLocalStream = (local) => update({ local });

export const setScreenStream = (screen) => update({ screen });

export const setRemoteStream = (socketId, stream) =>
  update({ remote: { ...snapshot.remote, [socketId]: stream } });

export const removeRemoteStream = (socketId) => {
  const remote = { ...snapshot.remote };
  delete remote[socketId];
  update({ remote });
};

export const clearStreams = () => update(EMPTY);

export const useMediaStreams = () =>
  useSyncExternalStore(subscribe, () => snapshot);

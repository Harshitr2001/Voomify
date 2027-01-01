import { createServer as createHttpServer } from "node:http";
import { createApp } from "./app.js";
import { createIceServerProvider } from "./iceServers.js";
import { RoomRegistry } from "./roomRegistry.js";
import { attachSignalling } from "./signalling.js";

/** Wires the HTTP API and the signalling socket around one room registry. */
export const createServer = (
  config,
  { getIceServers = createIceServerProvider(config) } = {}
) => {
  const rooms = new RoomRegistry();
  const httpServer = createHttpServer(createApp({ config, rooms }));
  const io = attachSignalling(httpServer, { config, rooms, getIceServers });
  return { httpServer, io };
};

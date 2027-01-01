import dotenv from "dotenv";
import { loadConfig } from "./config.js";
import { createServer } from "./createServer.js";

dotenv.config({ quiet: true });

const start = () => {
  const config = loadConfig(process.env);
  const { httpServer, io } = createServer(config);

  httpServer.listen(config.port, () => {
    console.log(`Signalling server: http://localhost:${config.port}`);
    console.log(`TURN relay: ${config.twilio ? "Twilio" : "off (no Twilio keys)"}`);
  });

  const shutDown = () => io.close(() => process.exit(0));
  process.on("SIGINT", shutDown);
  process.on("SIGTERM", shutDown);
};

try {
  start();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

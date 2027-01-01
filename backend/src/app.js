import cors from "cors";
import express from "express";
import morgan from "morgan";

export const createApp = ({ config, rooms }) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: config.clientOrigins }));
  app.use(morgan(config.isProduction ? "combined" : "dev"));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/room-exists/:roomId", (req, res) => {
    const { exists, full } = rooms.status(req.params.roomId);
    res.json({ roomExists: exists, full });
  });

  app.use((req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  // Express recognises an error handler by its four arguments.
  app.use((error, req, res, _next) => {
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    res
      .status(status)
      .json({ message: status >= 500 ? "Something went wrong" : error.message });
  });

  return app;
};

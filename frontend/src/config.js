const serverUrl = import.meta.env.VITE_SERVER_URL;

if (!serverUrl) {
  throw new Error("VITE_SERVER_URL is not set. Copy .env.example to .env.");
}

export const SERVER_URL = serverUrl.replace(/\/+$/, "");

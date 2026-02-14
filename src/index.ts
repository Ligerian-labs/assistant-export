import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { chatRoute } from "./api/chat";
import { ingestRoute } from "./api/ingest";
import { initDb } from "./db";

const app = new Hono();

// Initialise SQLite tables on startup
initDb();

// API routes
app.route("/api", chatRoute);
app.route("/api", ingestRoute);

// Serve frontend (vanilla HTML/JS/CSS)
app.use("/*", serveStatic({ root: "./frontend" }));

console.log("🌍 Assistant Export running on http://localhost:3000");

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};

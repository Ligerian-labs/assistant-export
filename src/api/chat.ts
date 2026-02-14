import { Hono } from "hono";
import { getDb } from "../db";
import { retrieve } from "../core/rag";
import { generateReply, type Message } from "../core/llm";
import { randomUUID } from "crypto";

export const chatRoute = new Hono();

chatRoute.post("/chat", async (c) => {
  const body = await c.req.json<{ message: string; session_id?: string }>();
  const sessionId = body.session_id || randomUUID();
  const db = getDb();

  // Load conversation history
  const rows = db
    .prepare(
      "SELECT role, content FROM conversations WHERE session_id = ? ORDER BY id"
    )
    .all(sessionId) as Message[];

  // RAG retrieval
  const context = await retrieve(body.message);

  // Build messages array
  const history: Message[] = [...rows, { role: "user", content: body.message }];

  // Generate reply
  let reply: string;
  try {
    reply = await generateReply(history, context);
  } catch {
    reply =
      "🚧 Assistant Export est en cours de développement. Revenez bientôt !";
  }

  // Persist both messages
  const insert = db.prepare(
    "INSERT INTO conversations (session_id, role, content) VALUES (?, ?, ?)"
  );
  insert.run(sessionId, "user", body.message);
  insert.run(sessionId, "assistant", reply);

  return c.json({
    reply,
    sources: context.map((ch) => ({
      title: ch.title,
      url: ch.url,
      snippet: ch.snippet,
    })),
    session_id: sessionId,
  });
});

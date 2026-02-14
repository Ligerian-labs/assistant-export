import { Hono } from "hono";
import { getDb } from "../db";
import { embed, serializeEmbedding } from "../core/embeddings";

export const ingestRoute = new Hono();

/** Chunk text into ~500-token pieces with overlap. */
function chunkText(text: string, chunkSize = 2000, overlap = 200): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    chunks.push(text.slice(i, i + chunkSize));
  }
  return chunks;
}

ingestRoute.post("/ingest", async (c) => {
  const body = await c.req.json<{
    content: string;
    source: string;
    title?: string;
    url?: string;
  }>();

  const db = getDb();
  const chunks = chunkText(body.content);
  const insert = db.prepare(
    "INSERT INTO documents (source, title, url, content, embedding) VALUES (?, ?, ?, ?, ?)"
  );

  let count = 0;
  for (const chunk of chunks) {
    const vec = await embed(chunk);
    insert.run(
      body.source,
      body.title ?? "",
      body.url ?? null,
      chunk,
      serializeEmbedding(vec)
    );
    count++;
  }

  return c.json({ ok: true, chunks_inserted: count });
});

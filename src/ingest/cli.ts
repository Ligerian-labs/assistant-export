/**
 * CLI helper to ingest a local file into the vector store.
 * Usage: bun run src/ingest/cli.ts <file> [--source name] [--url url]
 */

import { initDb, getDb } from "../db";
import { embed, serializeEmbedding } from "../core/embeddings";
import { readFileSync } from "fs";

const args = process.argv.slice(2);
const filePath = args[0];
if (!filePath) {
  console.error("Usage: bun run src/ingest/cli.ts <file> [--source name] [--url url]");
  process.exit(1);
}

const sourceIdx = args.indexOf("--source");
const urlIdx = args.indexOf("--url");
const source = sourceIdx !== -1 ? args[sourceIdx + 1] : "file";
const url = urlIdx !== -1 ? args[urlIdx + 1] : null;

initDb();
const db = getDb();
const text = readFileSync(filePath, "utf-8");

// Chunk
const CHUNK_SIZE = 2000;
const OVERLAP = 200;
const chunks: string[] = [];
for (let i = 0; i < text.length; i += CHUNK_SIZE - OVERLAP) {
  chunks.push(text.slice(i, i + CHUNK_SIZE));
}

const insert = db.prepare(
  "INSERT INTO documents (source, title, url, content, embedding) VALUES (?, ?, ?, ?, ?)"
);

let count = 0;
for (const chunk of chunks) {
  const vec = await embed(chunk);
  insert.run(source, filePath, url, chunk, serializeEmbedding(vec));
  count++;
}

console.log(`✅ Ingested ${count} chunks from ${filePath}`);

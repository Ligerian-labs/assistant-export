/**
 * RAG retrieval: embed the query, scan documents table, return top-k chunks.
 */

import { getDb } from "../db";
import { config } from "../config";
import {
  embed,
  cosineSimilarity,
  deserializeEmbedding,
} from "./embeddings";

export interface RetrievedChunk {
  title: string;
  url: string | null;
  snippet: string;
  score: number;
}

export async function retrieve(query: string): Promise<RetrievedChunk[]> {
  const db = getDb();
  const rows = db
    .prepare("SELECT title, url, content, embedding FROM documents WHERE embedding IS NOT NULL")
    .all() as { title: string; url: string | null; content: string; embedding: Buffer }[];

  if (rows.length === 0) return [];

  const queryVec = await embed(query);

  const scored = rows.map((row) => ({
    title: row.title,
    url: row.url,
    snippet: row.content.slice(0, 300),
    score: cosineSimilarity(queryVec, deserializeEmbedding(row.embedding)),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, config.ragTopK);
}

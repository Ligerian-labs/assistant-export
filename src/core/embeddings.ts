/**
 * Minimal embedding helpers using SQLite as the vector store.
 *
 * Strategy: store float32 embeddings as BLOBs in the `documents` table and
 * compute cosine similarity in JS at query time.  This avoids any native
 * vector-DB dependency while staying fast enough for moderate corpus sizes
 * (a few thousand chunks).
 *
 * For embeddings we call the Anthropic-compatible /v1/embeddings or fall back
 * to a tiny local approach.  In v1 we keep a placeholder that returns a
 * zero-vector so the rest of the pipeline works end-to-end; swap in a real
 * provider (OpenAI, Voyage, local ONNX) when ready.
 */

const EMBEDDING_DIM = 384; // same as all-MiniLM-L6-v2

/** Placeholder: returns a zero vector. Replace with real embedding call. */
export async function embed(text: string): Promise<Float32Array> {
  // TODO: call a real embedding model (OpenAI, Voyage AI, or local ONNX)
  void text;
  return new Float32Array(EMBEDDING_DIM);
}

/** Cosine similarity between two Float32Arrays. */
export function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0,
    normA = 0,
    normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/** Serialize Float32Array → Buffer for SQLite BLOB storage. */
export function serializeEmbedding(v: Float32Array): Buffer {
  return Buffer.from(v.buffer, v.byteOffset, v.byteLength);
}

/** Deserialize BLOB → Float32Array. */
export function deserializeEmbedding(buf: Buffer): Float32Array {
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
}

/** Application configuration — reads from environment / .env */
export const config = {
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
  sqliteDbPath: process.env.SQLITE_DB_PATH ?? "./data/assistant.db",
  llmModel: process.env.LLM_MODEL ?? "claude-sonnet-4-20250514",
  ragTopK: Number(process.env.RAG_TOP_K ?? 5),
} as const;

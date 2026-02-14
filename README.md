# 🌍 Assistant Export

AI-powered export assistant for French SMEs — answers questions about export procedures, customs, and regulations using RAG + Claude.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Bun](https://bun.sh) |
| Backend | [Hono](https://hono.dev) (TypeScript) |
| LLM | Claude (Anthropic SDK) |
| Vector store | SQLite (embeddings as BLOBs + cosine similarity in JS) |
| Chat history | SQLite |
| Frontend | Vanilla HTML / CSS / JS |

## Quick Start

```bash
# Install dependencies
bun install

# Copy and fill in your API key
cp .env.example .env

# Run dev server (with hot reload)
bun run dev

# Open http://localhost:3000
```

## Ingest Documents

```bash
# Via API
curl -X POST http://localhost:3000/api/ingest \
  -H 'Content-Type: application/json' \
  -d '{"content":"...", "source":"douanes.gouv.fr", "title":"Procédures export", "url":"https://..."}'

# Via CLI
bun run ingest path/to/document.txt --source douanes --url https://...
```

## Project Structure

```
src/
├── index.ts              # Hono server entrypoint
├── config.ts             # Environment config
├── api/
│   ├── chat.ts           # POST /api/chat
│   └── ingest.ts         # POST /api/ingest
├── core/
│   ├── llm.ts            # Claude client
│   ├── rag.ts            # Retrieval logic
│   └── embeddings.ts     # Embedding + cosine similarity
├── db/
│   └── index.ts          # SQLite schema & helpers
└── ingest/
    └── cli.ts            # CLI ingestion tool
frontend/
├── index.html
├── app.js
└── style.css
```

## Testing

```bash
bun test
```

## License

MIT

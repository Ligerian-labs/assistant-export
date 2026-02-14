# Architecture — Assistant Export

## Overview

Assistant Export is a RAG-based (Retrieval-Augmented Generation) chatbot that answers questions about French export procedures by combining document retrieval with LLM generation.

## System Design

```
                         ┌─────────────────────────────────┐
                         │          Frontend (SPA)          │
                         │    HTML/CSS/JS — Chat Interface  │
                         └──────────────┬──────────────────┘
                                        │ HTTP
                         ┌──────────────▼──────────────────┐
                         │     Hono Backend (Bun runtime)   │
                         │                                  │
                         │  ┌───────────┐  ┌────────────┐  │
                         │  │ Chat API  │  │ Ingest API │  │
                         │  └─────┬─────┘  └─────┬──────┘  │
                         │        │              │          │
                         │  ┌─────▼──────────────▼──────┐  │
                         │  │      RAG Engine            │  │
                         │  │  - Query embedding         │  │
                         │  │  - Cosine similarity       │  │
                         │  │  - Context assembly        │  │
                         │  └─────┬─────────────────────┘  │
                         │        │                         │
                         └────────┼─────────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │              │
             ┌──────▼─────┐ ┌────▼────┐ ┌──────▼──────┐
             │   SQLite    │ │ SQLite  │ │ Claude API  │
             │ (vectors)   │ │ (hist.) │ │ (generation)│
             └─────────────┘ └─────────┘ └─────────────┘
```

## Components

### 1. Frontend
- Vanilla HTML/CSS/JS chat interface (unchanged from v1)
- Sends user messages to `POST /api/chat`
- Renders assistant responses with source citations
- Maintains conversation context via session ID

### 2. Hono Backend (Bun)

#### Chat API (`POST /api/chat`)
- Receives user message + session ID
- Calls RAG engine to retrieve relevant document chunks
- Builds prompt with context + conversation history
- Calls Claude API for generation
- Stores message pair in SQLite
- Returns response with sources

#### Ingest API (`POST /api/ingest`)
- Accepts document content as JSON
- Chunks text, generates embeddings, stores in SQLite

### 3. RAG Engine
- **Embedding**: Pluggable (placeholder in v1; swap in OpenAI, Voyage, or local ONNX)
- **Vector store**: SQLite — embeddings stored as BLOB columns, cosine similarity computed in JS
- **Retrieval**: Top-k similarity search (k=5 by default)
- **Context assembly**: Retrieved chunks formatted with source metadata

### 4. Document Ingestion
1. **Input**: raw text via API or CLI
2. **Chunker**: Splits into ~500-token chunks with overlap
3. **Embedder**: Generates embeddings
4. **Storage**: Inserts chunks + embeddings into SQLite `documents` table

### 5. Data Sources (v1)
- [douanes.gouv.fr](https://www.douanes.gouv.fr) — Customs procedures
- [Business France guides](https://www.businessfrance.fr) — Country market guides
- [CCI export resources](https://www.cci.fr) — Chamber of Commerce export guides
- [Enterprise Europe Network](https://een.ec.europa.eu) — EU export support

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Runtime | Bun | Fast, built-in TS support, single binary |
| Framework | Hono | Lightweight, fast, works great on Bun |
| LLM | Claude (Anthropic) | Best French language support, long context |
| Vector DB | SQLite + BLOB | Zero infra, no native deps beyond better-sqlite3 |
| DB | SQLite | Zero config, sufficient for v1 |
| Frontend | Vanilla JS | No build step, fast to iterate, embed anywhere |

## Future Considerations (v2+)
- **Real embedding model** (OpenAI, Voyage AI, or local ONNX via @xenova/transformers)
- **Streaming responses** via SSE
- **Web scraper** for automated ingestion from public export sites
- **Multi-tenant** support for different regions/institutions
- **Admin dashboard** for document management
- **Postgres + pgvector** migration for production scale
- **Authentication** for institutional deployments
- **Multilingual** support (EN, DE, ES for trade partners)
- **Export procedure wizard** — guided step-by-step flows

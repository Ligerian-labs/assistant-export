# Architecture — Assistant Export

## Overview

Assistant Export is a RAG-based (Retrieval-Augmented Generation) chatbot that answers questions about French export procedures by combining document retrieval with LLM generation.

## System Design

```
                         ┌─────────────────────────────────┐
                         │          Frontend (SPA)          │
                         │    HTML/CSS/JS — Chat Interface  │
                         └──────────────┬──────────────────┘
                                        │ HTTP/WebSocket
                         ┌──────────────▼──────────────────┐
                         │        FastAPI Backend           │
                         │                                  │
                         │  ┌───────────┐  ┌────────────┐  │
                         │  │ Chat API  │  │ Ingest API │  │
                         │  └─────┬─────┘  └─────┬──────┘  │
                         │        │              │          │
                         │  ┌─────▼──────────────▼──────┐  │
                         │  │      RAG Engine            │  │
                         │  │  - Query embedding         │  │
                         │  │  - Similarity search       │  │
                         │  │  - Context assembly        │  │
                         │  └─────┬─────────────────────┘  │
                         │        │                         │
                         └────────┼─────────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │              │
             ┌──────▼─────┐ ┌────▼────┐ ┌──────▼──────┐
             │  ChromaDB   │ │ SQLite  │ │ Claude API  │
             │ (vectors)   │ │ (hist.) │ │ (generation)│
             └─────────────┘ └─────────┘ └─────────────┘
```

## Components

### 1. Frontend
- Vanilla HTML/CSS/JS chat interface
- Sends user messages to `/api/chat`
- Renders assistant responses with source citations
- Maintains conversation context via session ID

### 2. FastAPI Backend

#### Chat API (`/api/chat`)
- Receives user message + session ID
- Calls RAG engine to retrieve relevant document chunks
- Builds prompt with context + conversation history
- Calls Claude API for generation
- Stores message pair in SQLite
- Returns response with sources

#### Ingest API (`/api/ingest`)
- Accepts document uploads (PDF, HTML, text)
- Triggers the ingestion pipeline

### 3. RAG Engine
- **Embedding**: Sentence Transformers (`all-MiniLM-L6-v2`) — runs locally, no API cost
- **Vector store**: ChromaDB (local, file-based)
- **Retrieval**: Top-k similarity search (k=5 by default)
- **Context assembly**: Retrieved chunks formatted with source metadata

### 4. Document Ingestion Pipeline
1. **Scraper**: Fetches pages from known export resource sites
2. **Parser**: Extracts clean text from HTML/PDF
3. **Chunker**: Splits into ~500 token chunks with overlap
4. **Embedder**: Generates embeddings via Sentence Transformers
5. **Indexer**: Stores chunks + embeddings in ChromaDB

### 5. Data Sources (v1)
- [douanes.gouv.fr](https://www.douanes.gouv.fr) — Customs procedures
- [Business France guides](https://www.businessfrance.fr) — Country market guides
- [CCI export resources](https://www.cci.fr) — Chamber of Commerce export guides
- [Enterprise Europe Network](https://een.ec.europa.eu) — EU export support

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| LLM | Claude (Anthropic) | Best French language support, long context, reliable |
| Embeddings | Local Sentence Transformers | Free, fast, good enough for French text |
| Vector DB | ChromaDB | Simple, no infra needed, Python-native |
| DB | SQLite | Zero config, sufficient for v1 |
| Frontend | Vanilla JS | No build step, fast to iterate, embed anywhere |

## Future Considerations (v2+)
- **Streaming responses** via SSE/WebSocket
- **Multi-tenant** support for different regions/institutions
- **Admin dashboard** for document management
- **Postgres** migration for production scale
- **Authentication** for institutional deployments
- **Multilingual** support (EN, DE, ES for trade partners)
- **Export procedure wizard** — guided step-by-step flows

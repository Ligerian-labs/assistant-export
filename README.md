# 🌍 Assistant Export

**AI-powered export assistant for French SMEs (PMEs)**

An open-source chatbot that helps French businesses navigate international export procedures — documents, customs, country-specific regulations, and more.

> Inspired by the Région Pays de la Loire's "Mon assistant export" initiative. Built by [Ligerian Labs](https://ligerianlabs.fr).

## ✨ Features (v1)

- 💬 **Conversational AI** — Ask questions in natural French about export formalities
- 📚 **RAG-powered answers** — Responses grounded in official documentation (douanes, Business France, CCI)
- 🔗 **Sourced responses** — Every answer cites its sources
- 🗂️ **Document ingestion** — Pipeline to ingest and index public export guides
- 💾 **Conversation history** — Persistent chat sessions

## 🏗️ Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full system design.

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Chat UI    │────▶│  FastAPI      │────▶│  Claude API │
│  (HTML/JS)  │◀────│  Backend      │◀────│  (Anthropic)│
└─────────────┘     └──────┬───────┘     └─────────────┘
                           │
                    ┌──────▼───────┐
                    │  ChromaDB    │
                    │  (Vector DB) │
                    └──────────────┘
```

## 🛠️ Stack

| Component | Technology |
|-----------|-----------|
| Backend | Python 3.12 + FastAPI |
| LLM | Claude (Anthropic API) |
| Vector DB | ChromaDB |
| Embeddings | Sentence Transformers (all-MiniLM-L6-v2) |
| Frontend | Vanilla HTML/CSS/JS |
| Database | SQLite (conversation history) |
| Document ingestion | Python scripts + BeautifulSoup |

## 🚀 Getting Started

### Prerequisites

- Python 3.12+
- An [Anthropic API key](https://console.anthropic.com/)

### Installation

```bash
git clone https://github.com/Ligerian-labs/assistant-export.git
cd assistant-export

# Create virtual environment
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure
cp .env.example .env
# Edit .env with your ANTHROPIC_API_KEY

# Ingest sample documents
python -m app.ingest

# Run the server
uvicorn app.main:app --reload
```

Open http://localhost:8000 in your browser.

## 📁 Project Structure

```
assistant-export/
├── app/
│   ├── main.py              # FastAPI entrypoint
│   ├── api/
│   │   └── chat.py          # Chat API routes
│   ├── core/
│   │   ├── config.py        # Settings
│   │   ├── llm.py           # Claude client
│   │   └── rag.py           # RAG retrieval logic
│   ├── db/
│   │   └── models.py        # SQLite models
│   ├── ingest/
│   │   ├── __init__.py
│   │   ├── scraper.py       # Web scraper for public docs
│   │   └── loader.py        # Document chunking & embedding
│   └── __init__.py
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── data/
│   └── sources/             # Raw documents for ingestion
├── tests/
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── ARCHITECTURE.md
└── requirements.txt
```

## 🤝 Contributing

Contributions welcome! Please open an issue first to discuss what you'd like to change.

## 📄 License

[MIT](./LICENSE)

---

Built with ❤️ by [Ligerian Labs](https://ligerianlabs.fr) in Pays de la Loire, France.

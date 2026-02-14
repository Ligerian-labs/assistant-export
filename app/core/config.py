"""Application settings."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    chroma_persist_dir: str = "./chroma_data"
    sqlite_db_path: str = "./chat_history.db"
    embedding_model: str = "all-MiniLM-L6-v2"
    llm_model: str = "claude-sonnet-4-20250514"
    rag_top_k: int = 5

    class Config:
        env_file = ".env"


settings = Settings()

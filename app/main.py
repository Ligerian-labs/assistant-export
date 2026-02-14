"""Assistant Export — FastAPI entrypoint."""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.api.chat import router as chat_router
from app.core.config import settings

app = FastAPI(
    title="Assistant Export",
    description="AI-powered export assistant for French SMEs",
    version="0.1.0",
)

app.include_router(chat_router, prefix="/api")
app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")

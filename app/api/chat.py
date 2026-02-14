"""Chat API routes."""

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None


class Source(BaseModel):
    title: str
    url: str | None = None
    snippet: str


class ChatResponse(BaseModel):
    reply: str
    sources: list[Source]
    session_id: str


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Handle a chat message — retrieve docs via RAG, generate response via Claude."""
    # TODO: implement RAG retrieval + LLM generation
    return ChatResponse(
        reply="🚧 Assistant Export est en cours de développement. Revenez bientôt !",
        sources=[],
        session_id=request.session_id or "new-session",
    )

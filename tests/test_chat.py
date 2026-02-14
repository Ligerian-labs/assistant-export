"""Basic tests for chat API."""

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_chat_endpoint():
    response = client.post("/api/chat", json={"message": "Bonjour"})
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data
    assert "sources" in data
    assert "session_id" in data

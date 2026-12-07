import os
from typing import Optional

import httpx
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="M3ALEM AI Router", version="0.1.0")

OPENROUTER_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "")
NVIDIA_KEY = os.getenv("NVIDIA_API_KEY", "")
NVIDIA_MODEL = os.getenv("NVIDIA_MODEL", "")
ANTHROPIC_KEY = os.getenv("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "")

class ChatRequest(BaseModel):
    message: str
    task: Optional[str] = "general"
    provider: Optional[str] = "auto"

class ChatResponse(BaseModel):
    provider: str
    model: str
    answer: str

def choose_provider(task: str) -> str:
    # Task-aware routing with free-first fallbacks.
    task = (task or "general").lower()
    preferences = {
        "code": ["openrouter", "nvidia", "ollama", "anthropic"],
        "reasoning": ["nvidia", "openrouter", "ollama", "anthropic"],
        "writing": ["openrouter", "anthropic", "ollama", "nvidia"],
        "research": ["openrouter", "nvidia", "ollama", "anthropic"],
        "general": ["openrouter", "ollama", "nvidia", "anthropic"],
    }
    available = {
        "ollama": bool(OLLAMA_MODEL),
        "openrouter": bool(OPENROUTER_KEY and OPENROUTER_MODEL),
        "nvidia": bool(NVIDIA_KEY and NVIDIA_MODEL),
        "anthropic": bool(ANTHROPIC_KEY and ANTHROPIC_MODEL),
    }
    for candidate in preferences.get(task, preferences["general"]):
        if available[candidate]:
            return candidate
    raise HTTPException(
        status_code=503,
        detail="No model configured. Add a local Ollama model or a provider API key and model ID."
    )

async def openai_compatible(url: str, key: str, model: str, message: str) -> str:
    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    payload = {"model": model, "messages": [{"role": "user", "content": message}]}
    async with httpx.AsyncClient(timeout=90) as client:
        response = await client.post(url, headers=headers, json=payload)
    if response.is_error:
        raise HTTPException(status_code=502, detail=f"Model provider error: {response.status_code}")
    data = response.json()
    return data["choices"][0]["message"]["content"]

@app.get("/health")
def health():
    return {"status": "ok", "service": "M3ALEM AI Router"}

@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    provider = req.provider if req.provider != "auto" else choose_provider(req.task or "general")
    if provider == "ollama":
        if not OLLAMA_MODEL:
            raise HTTPException(status_code=400, detail="OLLAMA_MODEL is not configured")
        answer = await openai_compatible(
            f"{OLLAMA_URL.rstrip('/')}/v1/chat/completions", "ollama", OLLAMA_MODEL, req.message
        )
        return ChatResponse(provider="ollama", model=OLLAMA_MODEL, answer=answer)
    if provider == "openrouter":
        if not OPENROUTER_KEY or not OPENROUTER_MODEL:
            raise HTTPException(status_code=400, detail="OpenRouter is not configured")
        answer = await openai_compatible(
            "https://openrouter.ai/api/v1/chat/completions",
            OPENROUTER_KEY, OPENROUTER_MODEL, req.message
        )
        return ChatResponse(provider="openrouter", model=OPENROUTER_MODEL, answer=answer)
    if provider == "nvidia":
        if not NVIDIA_KEY or not NVIDIA_MODEL:
            raise HTTPException(status_code=400, detail="NVIDIA is not configured")
        answer = await openai_compatible(
            "https://integrate.api.nvidia.com/v1/chat/completions",
            NVIDIA_KEY, NVIDIA_MODEL, req.message
        )
        return ChatResponse(provider="nvidia", model=NVIDIA_MODEL, answer=answer)
    if provider == "anthropic":
        if not ANTHROPIC_KEY or not ANTHROPIC_MODEL:
            raise HTTPException(status_code=400, detail="Anthropic is not configured")
        headers = {
            "x-api-key": ANTHROPIC_KEY,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }
        payload = {
            "model": ANTHROPIC_MODEL,
            "max_tokens": 1200,
            "messages": [{"role": "user", "content": req.message}],
        }
        async with httpx.AsyncClient(timeout=90) as client:
            response = await client.post("https://api.anthropic.com/v1/messages", headers=headers, json=payload)
        if response.is_error:
            raise HTTPException(status_code=502, detail=f"Anthropic error: {response.status_code}")
        data = response.json()
        answer = "".join(block.get("text", "") for block in data.get("content", []))
        return ChatResponse(provider="anthropic", model=ANTHROPIC_MODEL, answer=answer)
    raise HTTPException(status_code=400, detail="Unknown provider")

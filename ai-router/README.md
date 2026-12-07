# M3ALEM AI Router — prototype

A small API gateway that can route a chat request to a local Ollama server, an OpenRouter model, NVIDIA NIM, or the Anthropic API.

## Important cost notes

- The router code is free and open source.
- Provider usage is not automatically free. Free model availability, rate limits, and trial credits can change.
- Claude's consumer Free plan is separate from the Claude API; Anthropic states that the API has no free tier and requires prepaid credits or an eligible plan's API credits.
- Nemotron 3 Ultra is a datacenter-scale 550B model. It cannot run on a Samsung S24. Use a hosted inference provider or a suitable GPU server.
- Do not put API keys in GitHub, frontend JavaScript, screenshots, or chat messages.

## Run locally

1. Install Python 3.11+.
2. Copy `.env.example` to `.env` and fill only the provider settings you actually have.
3. Install dependencies: `pip install -r requirements.txt`.
4. Run: `uvicorn app:app --host 127.0.0.1 --port 8000`.
5. Check `http://127.0.0.1:8000/health`.

## Example request

```bash
curl -X POST http://127.0.0.1:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Explain what an AI router does","task":"general","provider":"auto"}'
```

## Current routing behavior

Auto mode selects the first configured provider in this order: local Ollama, OpenRouter, NVIDIA, Anthropic. You can explicitly set `provider` to `ollama`, `openrouter`, `nvidia`, or `anthropic`.

This is an initial prototype, not yet a production autonomous agent. It does not execute shell commands, access accounts, or perform external actions. Add authentication, rate limiting, logging controls, and approval gates before public deployment.

# DPK Assistant

Customer-support AI assistant grounded strictly in a structured Markdown knowledge base (`knowledge-base.md`), supporting **English**, **Hindi**, and **Hinglish** replies.

---

## Overview

DPK Assistant answers visitor questions using only the verified facts inside [`knowledge-base.md`](knowledge-base.md). If a question falls outside the knowledge base, the assistant honestly states it does not know and directs the visitor to `contact@aiwithdpk.com`.

## Features

- **Knowledge-base grounding:** Prevents off-script hallucinations by restricting answers to `knowledge-base.md`
- **Multilingual replies:** Responds naturally in English, Hindi, or Hinglish based on the visitor's message
- **Modern full-stack TypeScript UI:** Built with React 19, Vite, Tailwind CSS, and TanStack Router/Start
- **Configurable LLM backend:** Calls `grok-4` via `https://api.x.ai/v1/chat/completions` (see `server.js` / `server/`)

## Technology Stack

- **Frontend:** TypeScript, React 19, Vite, Tailwind CSS, Radix UI, TanStack Router
- **Backend / Data:** Node.js, Better Auth, Kysely, PGlite / PostgreSQL
- **AI Integration:** xAI Grok API (`XAI_API_KEY` / `GROK_API_KEY`)

## How It Works

1. The client sends a user query to the server endpoint.
2. The server pairs the query with [`knowledge-base.md`](knowledge-base.md) context and calls the LLM API.
3. Responses are returned in the user's language (English, Hindi, or Hinglish) with fallback escalation when a topic isn't covered.

## Setup & Usage

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` and configure your environment secrets (`XAI_API_KEY` or `GROK_API_KEY`). Never commit API keys.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Update `knowledge-base.md` whenever knowledge base facts change.

## Project Status

- **Status:** Active development

## Contributing & License

- **Contributions:** Pull requests and issue reports are welcome.
- **License:** No open-source license file is currently specified in the repository.

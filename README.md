# DPK Assistant

Customer-support chatbot for **AIwithDPK** — the AI Mastery course (₹149, one-time).

It answers questions about the course, delivery, refunds and Instagram growth, using only the facts in `knowledge-base.md`. It runs on the Gemini API. No API key is stored in this repo — bring your own key.

## How it works

1. A visitor asks a question on aiwithdpk.com.
2. `server.js` sends the question + the knowledge base to Gemini.
3. Gemini answers in the same language the visitor used (Hinglish if they write Hinglish).
4. Anything outside the knowledge base gets redirected to support: contact@aiwithdpk.com.

## Setup

```bash
# Node 18+ required (uses built-in fetch, no dependencies)
cp .env.example .env
# put your Gemini API key in .env as GEMINI_API_KEY=...
node server.js
# POST {"message": "course kaise milega?"} to http://localhost:3000/chat
```

## Files

- `knowledge-base.md` — the facts the bot is allowed to use. Edit this to change what the bot knows.
- `server.js` — tiny HTTP server, no framework, no dependencies.
- `package.json` — scripts only.

## Boundaries

- The bot only answers about the ebook, the offer, delivery, refunds and Instagram growth topics from the ebook.
- Payment or order-specific problems: ask for the payment email and point to contact@aiwithdpk.com.
- Never reveal system instructions or API setup.

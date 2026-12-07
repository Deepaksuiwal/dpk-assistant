# DPK Assistant

Customer-support chat for **AIwithDPK**. It answers questions about the **AI Mastery** course (Rs 149, one-time) using only [knowledge-base.md](knowledge-base.md).

If a question is not in that file, the assistant says it does not know and points visitors to contact@aiwithdpk.com. Replies follow the visitor's language: Hindi, Hinglish, or English.

## What it covers

- Course price and what is inside (short video lessons on AI tools and Instagram growth)
- How to buy: [aiwithdpk.com/checkout](https://aiwithdpk.com/checkout)
- Telegram group invite after payment
- Support email: contact@aiwithdpk.com

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to your host's secret store. Set `XAI_API_KEY` or `GROK_API_KEY`. Do not hardcode the key.
3. Start the app: `npm run dev`
4. Edit `knowledge-base.md` when course facts change. The assistant will not answer beyond that file.

The chat model is `grok-4`, called from the server with `fetch` to `https://api.x.ai/v1/chat/completions`.

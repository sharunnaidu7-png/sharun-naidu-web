# Sharun Portfolio AI Chatbot — Cloudflare Worker

This is the cloud backend for the chat widget embedded in the existing Netlify portfolio.

## Architecture

- Existing static website remains hosted on Netlify.
- This Worker handles `POST /api/chat`.
- Cloudflare Workers AI runs `@cf/zai-org/glm-4.7-flash`.
- No API key is placed in browser JavaScript.
- Chat history stays in the visitor's browser session and is sent with each request; this Worker does not save conversations.

## Free-tier note

Cloudflare currently documents a Workers AI free allocation of 10,000 Neurons per day shared across models. Usage stops when the free allowance is exhausted on the Workers Free plan. Check current pricing and model eligibility before launch:
https://developers.cloudflare.com/workers-ai/platform/pricing/

## Deploy from a cloud development environment

1. Create/sign in to a Cloudflare account.
2. Open this repository in GitHub Codespaces (or another cloud development environment) and install dependencies:
   ```bash
   cd worker
   npm install --save-dev wrangler
   npx wrangler login
   ```
3. Deploy:
   ```bash
   npx wrangler deploy
   ```
4. Copy the generated `https://sharun-portfolio-chatbot.<account-subdomain>.workers.dev` URL.
5. In the portfolio's `script.js`, replace `https://YOUR-WORKER-URL.workers.dev` in `CHATBOT_API_URL` with the actual Worker URL.
6. Commit and push the updated website file to the feature branch, then test the deployed preview before merging to `main`.

The Worker uses the native Workers AI binding in `wrangler.jsonc`; no model API token is needed in the browser or in a secret file.

## Endpoints

- `GET /health` — health check.
- `POST /api/chat` — accepts `{ "messages": [{ "role": "user" | "assistant", "content": "..." }] }`.

Only the production portfolio origin is allowed by CORS. This is a browser-origin restriction, not authentication; it does not prevent determined non-browser abuse. Add Cloudflare rate limiting / Turnstile before promoting the chatbot for high-traffic use.

## Privacy and limitations

- No visitor conversation database or analytics is added.
- The frontend keeps chat messages in memory only; refreshing the page clears them.
- Messages are sent to Cloudflare Workers AI to generate replies.
- The API validates message roles, lengths, request size and conversation length. It also applies an approximate per-IP limit of 10 requests per 60 seconds using Cloudflare's Rate Limiting binding; this is a basic abuse control, not a strict global quota.
- The assistant is instructed not to invent prices, client work or results.
- The BrightSmile Dental item is explicitly identified as a fictional portfolio concept.

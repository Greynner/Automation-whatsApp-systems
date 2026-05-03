# Automation WhatsApp Systems

WhatsApp automation testing MVP built with **TypeScript + Bun**.

## Stack

- Bun
- TypeScript
- Bun test
- Biome
- Zod
- WhatsApp Cloud API

## Project structure

```txt
src/
├── clients/   # External clients, e.g. WhatsApp Cloud API
├── config/    # Validated environment variables
├── fixtures/  # Reusable test data
├── flows/     # Testable business actions and scenarios
├── scripts/   # Real integration and E2E runners
├── server/    # Local webhook server and handlers
├── tests/     # Bun tests
├── types/     # Schemas and types
└── utils/     # Helpers
```

## Setup

```bash
bun install
cp .env.example .env
bun test
```

Fill `.env` with your Meta WhatsApp Cloud API values:

```env
WHATSAPP_API_BASE_URL=https://graph.facebook.com
WHATSAPP_API_VERSION=v25.0
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-access-token
WHATSAPP_WEBHOOK_VERIFY_TOKEN=your-webhook-verify-token
WHATSAPP_WEBHOOK_PORT=3000
TEST_RECIPIENT_PHONE=15551234567
```

## Scripts

```bash
bun test
bun run test:regression
bun run test:integration
bun run test:e2e:auto-reply
bun run type-check
bun run check
bun run check:fix
bun run dev:webhook
bun run send:real
```

## MVP scope

This MVP focuses on API testing because it is faster and more stable than automating WhatsApp Web.

It includes:

- Base WhatsApp Cloud API client
- Flow for sending text messages
- Flow for sending the real `hello_world` template
- Flow for validating Meta webhook verification
- Unit tests with mocked `fetch`
- Local webhook server for Meta verification and incoming events
- Basic conversational auto-reply rules: greeting, help, pricing, demo, and fallback
- Asynchronous system tests with message status tracking
- Regression suite with `bun run test:regression`
- Automated auto-reply E2E runner with `bun run test:e2e:auto-reply`

## Local webhook

```bash
bun run dev:webhook
```

Endpoints:

```txt
GET  /health
GET  /webhook   # Meta webhook verification
POST /webhook   # Incoming WhatsApp events
```

To connect the local webhook with Meta, expose it with ngrok or cloudflared and use:

```txt
https://your-public-url/webhook
```

## Automated test flows

### Regression suite

Runs local/mock-based tests for payloads, webhooks, auto-reply rules, and async status tracking:

```bash
bun run test:regression
```

### Real template send

Sends the WhatsApp `hello_world` template to `TEST_RECIPIENT_PHONE`:

```bash
bun run test:integration
```

### Auto-reply E2E

Simulates an inbound WhatsApp webhook with `hola`, triggers the auto-reply flow, and sends the reply through the real WhatsApp Cloud API:

```bash
bun run test:e2e:auto-reply
```

## Future improvements

Playwright + Page Object Model can be added later if WhatsApp Web UI testing becomes necessary.

# AGENTS

## Fast start (verified commands)
- Install and baseline check: `bun install && bun run check && bun run type-check && bun run test`.
- Lint/format uses Biome only: `bun run check` (or auto-fix with `bun run check:fix`).
- Type checking command is `bun run type-check` (not `typecheck`).

## Test targeting
- Run all tests: `bun test`.
- Run the local regression suite only: `bun run test:regression` (executes `src/tests/**`).
- Run a single test file: `bun test src/tests/webhook-handler.test.ts`.
- Watch mode: `bun run test:watch`.

## Live-network scripts (not mock tests)
- `bun run test:integration` aliases `bun run send:real` and sends a real WhatsApp `hello_world` template message.
- `bun run test:e2e:auto-reply` also uses real WhatsApp API credentials; it simulates inbound webhook payload locally, then sends a real outbound auto-reply.
- Both require `.env` with valid `WHATSAPP_*` values and `TEST_RECIPIENT_PHONE`; avoid running in CI/sandboxes without explicit intent.

## Runtime and env quirks
- Source of truth for env validation/defaults is `src/config/env.ts` (Zod-validated at runtime).
- `WHATSAPP_API_VERSION` default is `v22.0` in code and `.env.example`; README examples may differ.
- Webhook verification token is optional in schema, but `GET /webhook` returns 500 if `WHATSAPP_WEBHOOK_VERIFY_TOKEN` is missing.

## Architecture map (high-signal only)
- Public exports/entry surface: `src/index.ts`.
- HTTP entrypoint: `src/server/webhook-server.ts` using `Bun.serve`; request routing is in `src/server/webhook-handler.ts`.
- Core domain split:
  - `src/clients/whatsapp-client.ts`: typed WhatsApp Cloud API client.
  - `src/flows/*.flow.ts`: business flows (send text/template, auto-reply decisions, webhook verification/extraction, status tracking).
  - `src/tests/*.test.ts`: Bun tests with mocked fetch for local determinism.

## Working conventions to preserve
- TypeScript is strict; keep path alias imports via `@/*` (configured in `tsconfig.json`).
- Formatting uses tabs (Biome config); run `bun run check:fix` after edits.
- Keep secrets out of git: `.env*` is ignored except `.env.example`; transient local process artifacts go in `.tmp/`.

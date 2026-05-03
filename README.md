# Automation WhatsApp Systems

MVP de automation testing para WhatsApp usando **TypeScript + Bun**.

## Stack

- Bun
- TypeScript
- Bun test
- Biome
- Zod
- WhatsApp Cloud API ready

## Estructura

```txt
src/
├── clients/   # Clientes externos, ej. WhatsApp Cloud API
├── config/    # Variables de entorno validadas
├── fixtures/  # Datos reutilizables de tests
├── flows/     # Casos/acciones de negocio testeables
├── tests/     # Tests Bun
├── types/     # Schemas y tipos
└── utils/     # Helpers
```

## Setup

```bash
bun install
cp .env.example .env
bun test
```

## Scripts

```bash
bun test
bun run type-check
bun run check
bun run check:fix
bun run dev:webhook
bun run send:real
```

## MVP scope

El MVP está orientado a API testing porque es más rápido y estable que automatizar WhatsApp Web.

Incluye:

- Cliente base para WhatsApp Cloud API
- Flow para enviar mensajes de texto
- Flow para enviar plantilla `hello_world` real
- Flow para verificar webhook de Meta
- Tests unitarios con `fetch` mockeado
- Webhook server local para verificación y eventos de Meta

## Webhook local

```bash
bun run dev:webhook
```

Endpoints:

```txt
GET  /health
GET  /webhook   # verificación de Meta
POST /webhook   # eventos entrantes de WhatsApp
```

Para conectarlo con Meta en local puedes exponerlo con ngrok/cloudflared y usar:

```txt
https://tu-url-publica/webhook
```

Más adelante se puede agregar Playwright + POM si necesitamos probar WhatsApp Web.

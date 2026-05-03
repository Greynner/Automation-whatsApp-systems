import { loadEnv } from "@/config/env";
import { handleWebhookRequest } from "@/server/webhook-handler";

const env = loadEnv();
const port = env.WHATSAPP_WEBHOOK_PORT;

const server = Bun.serve({
	fetch: (request) =>
		handleWebhookRequest(request, { verifyToken: env.WHATSAPP_WEBHOOK_VERIFY_TOKEN }),
	port,
});

console.info(`WhatsApp webhook server listening on http://localhost:${server.port}`);
console.info(`Health check: http://localhost:${server.port}/health`);
console.info(`Webhook URL: http://localhost:${server.port}/webhook`);

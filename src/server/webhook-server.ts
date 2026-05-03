import { WhatsAppClient } from "@/clients/whatsapp-client";
import { loadEnv } from "@/config/env";
import { handleWebhookRequest } from "@/server/webhook-handler";

const env = loadEnv();
const port = env.WHATSAPP_WEBHOOK_PORT;
const autoReplyClient = new WhatsAppClient({
	accessToken: env.WHATSAPP_ACCESS_TOKEN,
	apiBaseUrl: env.WHATSAPP_API_BASE_URL,
	apiVersion: env.WHATSAPP_API_VERSION,
	phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
});

const server = Bun.serve({
	fetch: (request) =>
		handleWebhookRequest(request, {
			autoReplyClient,
			verifyToken: env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
		}),
	port,
});

console.info(`WhatsApp webhook server listening on http://localhost:${server.port}`);
console.info(`Health check: http://localhost:${server.port}/health`);
console.info(`Webhook URL: http://localhost:${server.port}/webhook`);

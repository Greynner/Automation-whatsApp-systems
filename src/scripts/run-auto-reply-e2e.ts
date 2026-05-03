import { WhatsAppClient } from "@/clients/whatsapp-client";
import { loadEnv } from "@/config/env";
import { handleWebhookRequest } from "@/server/webhook-handler";

const env = loadEnv();

if (!env.TEST_RECIPIENT_PHONE) {
	throw new Error("TEST_RECIPIENT_PHONE is required to run the auto-reply E2E test");
}

const client = new WhatsAppClient({
	accessToken: env.WHATSAPP_ACCESS_TOKEN,
	apiBaseUrl: env.WHATSAPP_API_BASE_URL,
	apiVersion: env.WHATSAPP_API_VERSION,
	phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
});

const simulatedInboundWebhook = {
	entry: [
		{
			changes: [
				{
					field: "messages",
					value: {
						messages: [
							{
								from: env.TEST_RECIPIENT_PHONE,
								id: `wamid.simulated-${Date.now()}`,
								text: { body: "hola" },
								timestamp: `${Math.floor(Date.now() / 1000)}`,
								type: "text",
							},
						],
						metadata: {
							phone_number_id: env.WHATSAPP_PHONE_NUMBER_ID,
						},
					},
				},
			],
			id: "simulated-whatsapp-business-account",
		},
	],
	object: "whatsapp_business_account",
};

const response = await handleWebhookRequest(
	new Request("http://localhost:3000/webhook", {
		body: JSON.stringify(simulatedInboundWebhook),
		headers: { "Content-Type": "application/json" },
		method: "POST",
	}),
	{ autoReplyClient: client },
);

const result = await response.json();

if (!response.ok) {
	throw new Error(
		`Auto-reply E2E failed with status ${response.status}: ${JSON.stringify(result)}`,
	);
}

if (result.autoRepliesSent !== 1 || result.incomingTextMessages !== 1) {
	throw new Error(`Auto-reply E2E unexpected result: ${JSON.stringify(result)}`);
}

console.info("Auto-reply E2E passed", result);

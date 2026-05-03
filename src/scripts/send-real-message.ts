import { WhatsAppClient } from "@/clients/whatsapp-client";
import { loadEnv } from "@/config/env";
import { sendTemplateMessageFlow } from "@/flows/send-template-message.flow";

const env = loadEnv();

if (!env.TEST_RECIPIENT_PHONE) {
	throw new Error("TEST_RECIPIENT_PHONE is required to send a real WhatsApp message");
}

const client = new WhatsAppClient({
	accessToken: env.WHATSAPP_ACCESS_TOKEN,
	apiBaseUrl: env.WHATSAPP_API_BASE_URL,
	apiVersion: env.WHATSAPP_API_VERSION,
	phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
});

const result = await sendTemplateMessageFlow(client, {
	languageCode: "en_US",
	templateName: "hello_world",
	to: env.TEST_RECIPIENT_PHONE,
});

console.info("WhatsApp real message sent", result);

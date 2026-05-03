import type { IncomingWhatsAppTextMessage } from "@/flows/auto-reply.flow";
import { type WhatsAppWebhookPayload, whatsappWebhookPayloadSchema } from "@/types/whatsapp";

const isRecord = (value: unknown): value is Record<string, unknown> => {
	return typeof value === "object" && value !== null;
};

export const extractIncomingTextMessages = (
	payload: WhatsAppWebhookPayload | unknown,
): IncomingWhatsAppTextMessage[] => {
	const parsedPayload = whatsappWebhookPayloadSchema.parse(payload);
	const messages: IncomingWhatsAppTextMessage[] = [];

	for (const entry of parsedPayload.entry) {
		for (const change of entry.changes) {
			for (const rawMessage of change.value.messages ?? []) {
				if (!isRecord(rawMessage)) continue;
				if (rawMessage.type !== "text") continue;
				if (typeof rawMessage.from !== "string") continue;
				if (typeof rawMessage.id !== "string") continue;
				if (!isRecord(rawMessage.text)) continue;
				if (typeof rawMessage.text.body !== "string") continue;

				const incomingMessage: IncomingWhatsAppTextMessage = {
					from: rawMessage.from,
					id: rawMessage.id,
					text: rawMessage.text.body,
				};

				if (typeof rawMessage.timestamp === "string") {
					incomingMessage.timestamp = rawMessage.timestamp;
				}

				messages.push(incomingMessage);
			}
		}
	}

	return messages;
};

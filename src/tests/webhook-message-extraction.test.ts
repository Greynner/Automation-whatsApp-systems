import { describe, expect, test } from "bun:test";
import { extractIncomingTextMessages } from "@/flows/webhook-message-extraction.flow";

const inboundTextWebhookPayload = {
	entry: [
		{
			changes: [
				{
					field: "messages",
					value: {
						messages: [
							{
								from: "56949080552",
								id: "wamid.inbound-text",
								text: { body: "hola" },
								timestamp: "1710000000",
								type: "text",
							},
							{
								from: "56949080552",
								id: "wamid.inbound-image",
								type: "image",
							},
						],
						metadata: {
							display_phone_number: "15551234567",
							phone_number_id: "998508316690469",
						},
					},
				},
			],
			id: "whatsapp-business-account-id",
		},
	],
	object: "whatsapp_business_account",
};

describe("extractIncomingTextMessages", () => {
	test("extracts only inbound text messages from WhatsApp webhooks", () => {
		const messages = extractIncomingTextMessages(inboundTextWebhookPayload);

		expect(messages).toEqual([
			{
				from: "56949080552",
				id: "wamid.inbound-text",
				text: "hola",
				timestamp: "1710000000",
			},
		]);
	});
});

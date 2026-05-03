import { describe, expect, test } from "bun:test";
import { type Fetcher, WhatsAppClient } from "@/clients/whatsapp-client";
import { sendTemplateMessageFlow } from "@/flows/send-template-message.flow";

const successResponse = {
	contacts: [{ input: "56949080552", wa_id: "56949080552" }],
	messages: [{ id: "wamid.template-test-message-id" }],
	messaging_product: "whatsapp",
};

describe("sendTemplateMessageFlow", () => {
	test("sends a template message through WhatsApp Cloud API", async () => {
		const requests: Request[] = [];
		const fetcher: Fetcher = async (input, init) => {
			const request = new Request(input, init);
			requests.push(request);

			return Response.json(successResponse);
		};

		const client = new WhatsAppClient({
			accessToken: "test-token",
			apiBaseUrl: "https://graph.facebook.com",
			apiVersion: "v25.0",
			fetcher,
			phoneNumberId: "998508316690469",
		});

		const result = await sendTemplateMessageFlow(client, {
			languageCode: "en_US",
			templateName: "hello_world",
			to: "56949080552",
		});

		expect(result.messages[0]?.id).toBe("wamid.template-test-message-id");
		expect(requests).toHaveLength(1);
		expect(await requests[0]?.json()).toEqual({
			messaging_product: "whatsapp",
			template: {
				language: {
					code: "en_US",
				},
				name: "hello_world",
			},
			to: "56949080552",
			type: "template",
		});
	});
});

import { describe, expect, test } from "bun:test";
import { type Fetcher, WhatsAppClient } from "@/clients/whatsapp-client";
import { sendTextMessageFlow } from "@/flows/send-text-message.flow";

const successResponse = {
	contacts: [{ input: "15551234567", wa_id: "15551234567" }],
	messages: [{ id: "wamid.test-message-id" }],
	messaging_product: "whatsapp",
};

describe("sendTextMessageFlow", () => {
	test("sends a text message through WhatsApp Cloud API", async () => {
		const requests: Request[] = [];
		const fetcher: Fetcher = async (input, init) => {
			const request = new Request(input, init);
			requests.push(request);

			return Response.json(successResponse);
		};

		const client = new WhatsAppClient({
			accessToken: "test-token",
			apiBaseUrl: "https://graph.facebook.com",
			apiVersion: "v22.0",
			fetcher,
			phoneNumberId: "123456789",
		});

		const result = await sendTextMessageFlow(client, {
			message: "Hello from automation test",
			to: "15551234567",
		});

		expect(result.messages[0]?.id).toBe("wamid.test-message-id");
		expect(requests).toHaveLength(1);
		expect(requests[0]?.url).toBe("https://graph.facebook.com/v22.0/123456789/messages");
		expect(requests[0]?.method).toBe("POST");
		expect(requests[0]?.headers.get("Authorization")).toBe("Bearer test-token");
		expect(await requests[0]?.json()).toEqual({
			messaging_product: "whatsapp",
			text: {
				body: "Hello from automation test",
			},
			to: "15551234567",
			type: "text",
		});
	});
});

import { describe, expect, test } from "bun:test";
import { type Fetcher, WhatsAppClient } from "@/clients/whatsapp-client";
import { handleWebhookRequest } from "@/server/webhook-handler";

const webhookPayload = {
	entry: [
		{
			changes: [
				{
					field: "messages",
					value: {
						messages: [],
						metadata: {
							display_phone_number: "15551234567",
							phone_number_id: "123456789",
						},
					},
				},
			],
			id: "whatsapp-business-account-id",
		},
	],
	object: "whatsapp_business_account",
};

describe("handleWebhookRequest", () => {
	test("responds to health checks", async () => {
		const response = await handleWebhookRequest(new Request("http://localhost:3000/health"));

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true });
	});

	test("verifies Meta webhook challenge", async () => {
		const response = await handleWebhookRequest(
			new Request(
				"http://localhost:3000/webhook?hub.mode=subscribe&hub.verify_token=test-token&hub.challenge=challenge-code",
			),
			{ verifyToken: "test-token" },
		);

		expect(response.status).toBe(200);
		expect(await response.text()).toBe("challenge-code");
	});

	test("rejects invalid Meta webhook token", async () => {
		const response = await handleWebhookRequest(
			new Request(
				"http://localhost:3000/webhook?hub.mode=subscribe&hub.verify_token=wrong-token&hub.challenge=challenge-code",
			),
			{ verifyToken: "test-token" },
		);

		expect(response.status).toBe(403);
	});

	test("accepts WhatsApp webhook events", async () => {
		const response = await handleWebhookRequest(
			new Request("http://localhost:3000/webhook", {
				body: JSON.stringify(webhookPayload),
				headers: { "Content-Type": "application/json" },
				method: "POST",
			}),
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({
			autoRepliesSent: 0,
			incomingTextMessages: 0,
			received: true,
		});
	});

	test("auto-replies to inbound text webhook events when a client is configured", async () => {
		const requests: Request[] = [];
		const fetcher: Fetcher = async (input, init) => {
			const request = new Request(input, init);
			requests.push(request);

			return Response.json({
				contacts: [{ input: "56949080552", wa_id: "56949080552" }],
				messages: [{ id: "wamid.auto-reply-id" }],
				messaging_product: "whatsapp",
			});
		};
		const client = new WhatsAppClient({
			accessToken: "test-token",
			apiBaseUrl: "https://graph.facebook.com",
			apiVersion: "v25.0",
			fetcher,
			phoneNumberId: "998508316690469",
		});
		const payload = {
			...webhookPayload,
			entry: [
				{
					...webhookPayload.entry[0],
					changes: [
						{
							field: "messages",
							value: {
								messages: [
									{
										from: "56949080552",
										id: "wamid.inbound-hola",
										text: { body: "hola" },
										type: "text",
									},
								],
							},
						},
					],
				},
			],
		};

		const response = await handleWebhookRequest(
			new Request("http://localhost:3000/webhook", {
				body: JSON.stringify(payload),
				headers: { "Content-Type": "application/json" },
				method: "POST",
			}),
			{ autoReplyClient: client },
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({
			autoRepliesSent: 1,
			incomingTextMessages: 1,
			received: true,
		});
		expect(requests).toHaveLength(1);
	});
});

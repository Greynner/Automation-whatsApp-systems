import { describe, expect, test } from "bun:test";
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
		expect(await response.json()).toEqual({ received: true });
	});
});

import { describe, expect, test } from "bun:test";
import { type Fetcher, WhatsAppClient } from "@/clients/whatsapp-client";
import { decideAutoReply, sendAutoReplyFlow } from "@/flows/auto-reply.flow";

describe("decideAutoReply", () => {
	test("replies to greetings", () => {
		const decision = decideAutoReply({
			from: "56949080552",
			id: "wamid.inbound-1",
			text: "hola",
		});

		expect(decision.ruleName).toBe("greeting");
		expect(decision.reply).toContain("Hola");
	});

	test("replies to pricing questions", () => {
		const decision = decideAutoReply({
			from: "56949080552",
			id: "wamid.inbound-2",
			text: "quiero saber precios",
		});

		expect(decision.ruleName).toBe("pricing");
		expect(decision.reply).toContain("planes");
	});

	test("falls back for unknown messages", () => {
		const decision = decideAutoReply({
			from: "56949080552",
			id: "wamid.inbound-3",
			text: "mensaje raro",
		});

		expect(decision.ruleName).toBe("fallback");
		expect(decision.reply).toContain("ayuda");
	});
});

describe("sendAutoReplyFlow", () => {
	test("sends the selected reply to the inbound sender", async () => {
		const requests: Request[] = [];
		const fetcher: Fetcher = async (input, init) => {
			const request = new Request(input, init);
			requests.push(request);

			return Response.json({
				contacts: [{ input: "56949080552", wa_id: "56949080552" }],
				messages: [{ id: "wamid.reply-id" }],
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

		const decision = await sendAutoReplyFlow(client, {
			from: "56949080552",
			id: "wamid.inbound-4",
			text: "ayuda",
		});

		expect(decision.ruleName).toBe("help");
		expect(requests).toHaveLength(1);
		expect(await requests[0]?.json()).toEqual({
			messaging_product: "whatsapp",
			text: {
				body: "Menú de ayuda: 1) precios 2) demo 3) hablar con soporte.",
			},
			to: "56949080552",
			type: "text",
		});
	});
});

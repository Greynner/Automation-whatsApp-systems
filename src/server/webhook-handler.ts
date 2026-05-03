import type { WhatsAppClient } from "@/clients/whatsapp-client";
import { loadEnv } from "@/config/env";
import { sendAutoReplyFlow } from "@/flows/auto-reply.flow";
import { extractIncomingTextMessages } from "@/flows/webhook-message-extraction.flow";
import { verifyWebhookChallenge } from "@/flows/webhook-verification.flow";
import { whatsappWebhookPayloadSchema } from "@/types/whatsapp";

export type WebhookHandlerOptions = {
	autoReplyClient?: WhatsAppClient | undefined;
	verifyToken?: string | undefined;
};

export const handleWebhookRequest = async (
	request: Request,
	options: WebhookHandlerOptions = {},
): Promise<Response> => {
	const url = new URL(request.url);

	if (url.pathname === "/health" && request.method === "GET") {
		return Response.json({ ok: true });
	}

	if (url.pathname !== "/webhook") {
		return Response.json({ error: "Not found" }, { status: 404 });
	}

	if (request.method === "GET") {
		return handleWebhookVerification(url, options);
	}

	if (request.method === "POST") {
		return handleWebhookEvent(request, options);
	}

	return Response.json({ error: "Method not allowed" }, { status: 405 });
};

const handleWebhookVerification = (url: URL, options: WebhookHandlerOptions): Response => {
	const verifyToken = options.verifyToken ?? loadEnv().WHATSAPP_WEBHOOK_VERIFY_TOKEN;

	if (!verifyToken) {
		return Response.json({ error: "Webhook verify token is not configured" }, { status: 500 });
	}

	const challenge = verifyWebhookChallenge(
		{
			challenge: url.searchParams.get("hub.challenge"),
			mode: url.searchParams.get("hub.mode"),
			token: url.searchParams.get("hub.verify_token"),
		},
		verifyToken,
	);

	if (!challenge) {
		return Response.json({ error: "Invalid webhook verification token" }, { status: 403 });
	}

	return new Response(challenge, {
		headers: { "Content-Type": "text/plain" },
		status: 200,
	});
};

const handleWebhookEvent = async (
	request: Request,
	options: WebhookHandlerOptions,
): Promise<Response> => {
	const body = await request.json();
	const payload = whatsappWebhookPayloadSchema.parse(body);
	const incomingTextMessages = extractIncomingTextMessages(payload);

	console.info("WhatsApp webhook received", {
		entries: payload.entry.length,
		incomingTextMessages: incomingTextMessages.length,
		object: payload.object,
	});

	if (options.autoReplyClient) {
		for (const incomingMessage of incomingTextMessages) {
			await sendAutoReplyFlow(options.autoReplyClient, incomingMessage);
		}
	}

	return Response.json({
		autoRepliesSent: options.autoReplyClient ? incomingTextMessages.length : 0,
		incomingTextMessages: incomingTextMessages.length,
		received: true,
	});
};

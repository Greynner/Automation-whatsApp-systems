import { loadEnv } from "@/config/env";
import { verifyWebhookChallenge } from "@/flows/webhook-verification.flow";
import { whatsappWebhookPayloadSchema } from "@/types/whatsapp";

export type WebhookHandlerOptions = {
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
		return handleWebhookEvent(request);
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

const handleWebhookEvent = async (request: Request): Promise<Response> => {
	const body = await request.json();
	const payload = whatsappWebhookPayloadSchema.parse(body);

	console.info("WhatsApp webhook received", {
		entries: payload.entry.length,
		object: payload.object,
	});

	return Response.json({ received: true });
};

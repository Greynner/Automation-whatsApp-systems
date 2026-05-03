export type WebhookVerificationInput = {
	challenge?: string | null;
	mode?: string | null;
	token?: string | null;
};

export const verifyWebhookChallenge = (
	input: WebhookVerificationInput,
	expectedVerifyToken: string,
): string | null => {
	if (input.mode !== "subscribe") return null;
	if (input.token !== expectedVerifyToken) return null;
	return input.challenge ?? null;
};

import { describe, expect, test } from "bun:test";
import { verifyWebhookChallenge } from "@/flows/webhook-verification.flow";

describe("verifyWebhookChallenge", () => {
	test("returns challenge when Meta verification token is valid", () => {
		const challenge = verifyWebhookChallenge(
			{
				challenge: "challenge-code",
				mode: "subscribe",
				token: "expected-token",
			},
			"expected-token",
		);

		expect(challenge).toBe("challenge-code");
	});

	test("rejects invalid token", () => {
		const challenge = verifyWebhookChallenge(
			{
				challenge: "challenge-code",
				mode: "subscribe",
				token: "wrong-token",
			},
			"expected-token",
		);

		expect(challenge).toBeNull();
	});
});

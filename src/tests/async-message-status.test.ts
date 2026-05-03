import { describe, expect, test } from "bun:test";
import { MessageStatusTracker } from "@/flows/message-status-tracker.flow";

describe("MessageStatusTracker", () => {
	test("waits for asynchronous delivery status", async () => {
		const tracker = new MessageStatusTracker();
		const waitingForDelivered = tracker.waitForStatus({
			intervalMs: 5,
			messageId: "wamid.async-message",
			status: "delivered",
			timeoutMs: 100,
		});

		setTimeout(() => {
			tracker.record({
				messageId: "wamid.async-message",
				status: "delivered",
				timestamp: "1710000001",
			});
		}, 10);

		await expect(waitingForDelivered).resolves.toEqual({
			messageId: "wamid.async-message",
			status: "delivered",
			timestamp: "1710000001",
		});
	});

	test("times out when expected async status never arrives", async () => {
		const tracker = new MessageStatusTracker();

		await expect(
			tracker.waitForStatus({
				intervalMs: 5,
				messageId: "wamid.missing-message",
				status: "delivered",
				timeoutMs: 10,
			}),
		).rejects.toThrow("Timed out waiting for message wamid.missing-message");
	});
});

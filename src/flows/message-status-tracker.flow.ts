export type MessageDeliveryStatus = "sent" | "delivered" | "read" | "failed";

export type MessageStatusEvent = {
	messageId: string;
	status: MessageDeliveryStatus;
	timestamp?: string;
};

export class MessageStatusTracker {
	private readonly statuses = new Map<string, MessageStatusEvent>();

	record(event: MessageStatusEvent): void {
		this.statuses.set(event.messageId, event);
	}

	get(messageId: string): MessageStatusEvent | undefined {
		return this.statuses.get(messageId);
	}

	async waitForStatus(input: {
		intervalMs?: number;
		messageId: string;
		status: MessageDeliveryStatus;
		timeoutMs: number;
	}): Promise<MessageStatusEvent> {
		const startedAt = Date.now();
		const intervalMs = input.intervalMs ?? 25;

		while (Date.now() - startedAt <= input.timeoutMs) {
			const current = this.get(input.messageId);
			if (current?.status === input.status) {
				return current;
			}

			await new Promise((resolve) => setTimeout(resolve, intervalMs));
		}

		throw new Error(
			`Timed out waiting for message ${input.messageId} to reach status ${input.status}`,
		);
	}
}

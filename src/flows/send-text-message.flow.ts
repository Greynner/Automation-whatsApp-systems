import type { WhatsAppClient } from "@/clients/whatsapp-client";

export type SendTextMessageFlowInput = {
	message: string;
	to: string;
};

export const sendTextMessageFlow = async (
	client: WhatsAppClient,
	input: SendTextMessageFlowInput,
) => {
	return client.sendTextMessage({
		body: input.message,
		to: input.to,
	});
};

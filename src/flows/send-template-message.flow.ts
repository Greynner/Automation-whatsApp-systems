import type { WhatsAppClient } from "@/clients/whatsapp-client";

export type SendTemplateMessageFlowInput = {
	languageCode?: string;
	templateName: string;
	to: string;
};

export const sendTemplateMessageFlow = async (
	client: WhatsAppClient,
	input: SendTemplateMessageFlowInput,
) => {
	return client.sendTemplateMessage({
		languageCode: input.languageCode,
		name: input.templateName,
		to: input.to,
	});
};

import {
	type WhatsAppSendMessageResponse,
	type WhatsAppTemplateMessage,
	type WhatsAppTextMessage,
	whatsappSendMessageResponseSchema,
	whatsappTemplateMessageSchema,
	whatsappTextMessageSchema,
} from "@/types/whatsapp";

export type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export type WhatsAppClientOptions = {
	accessToken: string;
	apiBaseUrl: string;
	apiVersion: string;
	fetcher?: Fetcher;
	phoneNumberId: string;
};

export class WhatsAppClient {
	private readonly fetcher: Fetcher;

	constructor(private readonly options: WhatsAppClientOptions) {
		this.fetcher = options.fetcher ?? fetch;
	}

	async sendTemplateMessage(input: {
		languageCode?: string | undefined;
		name: string;
		to: string;
	}): Promise<WhatsAppSendMessageResponse> {
		const payload: WhatsAppTemplateMessage = whatsappTemplateMessageSchema.parse({
			messaging_product: "whatsapp",
			template: {
				language: {
					code: input.languageCode ?? "en_US",
				},
				name: input.name,
			},
			to: input.to,
			type: "template",
		});

		return this.postMessage(payload);
	}

	async sendTextMessage(input: {
		body: string;
		previewUrl?: boolean;
		to: string;
	}): Promise<WhatsAppSendMessageResponse> {
		const payload: WhatsAppTextMessage = whatsappTextMessageSchema.parse({
			messaging_product: "whatsapp",
			text: {
				body: input.body,
				preview_url: input.previewUrl,
			},
			to: input.to,
			type: "text",
		});

		return this.postMessage(payload);
	}

	private async postMessage(
		payload: WhatsAppTemplateMessage | WhatsAppTextMessage,
	): Promise<WhatsAppSendMessageResponse> {
		const response = await this.fetcher(this.messagesUrl(), {
			body: JSON.stringify(payload),
			headers: {
				Authorization: `Bearer ${this.options.accessToken}`,
				"Content-Type": "application/json",
			},
			method: "POST",
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(`WhatsApp API error ${response.status}: ${JSON.stringify(data)}`);
		}

		return whatsappSendMessageResponseSchema.parse(data);
	}

	private messagesUrl(): string {
		const baseUrl = this.options.apiBaseUrl.replace(/\/$/, "");
		return `${baseUrl}/${this.options.apiVersion}/${this.options.phoneNumberId}/messages`;
	}
}

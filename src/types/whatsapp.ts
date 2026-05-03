import { z } from "zod";

export const whatsappTextMessageSchema = z.object({
	messaging_product: z.literal("whatsapp"),
	to: z.string().min(8),
	type: z.literal("text"),
	text: z.object({
		body: z.string().min(1),
		preview_url: z.boolean().optional(),
	}),
});

export type WhatsAppTextMessage = z.infer<typeof whatsappTextMessageSchema>;

export const whatsappTemplateMessageSchema = z.object({
	messaging_product: z.literal("whatsapp"),
	to: z.string().min(8),
	type: z.literal("template"),
	template: z.object({
		name: z.string().min(1),
		language: z.object({
			code: z.string().min(2),
		}),
	}),
});

export type WhatsAppTemplateMessage = z.infer<typeof whatsappTemplateMessageSchema>;

export const whatsappSendMessageResponseSchema = z.object({
	contacts: z.array(
		z.object({
			input: z.string(),
			wa_id: z.string(),
		}),
	),
	messages: z.array(
		z.object({
			id: z.string(),
		}),
	),
	messaging_product: z.literal("whatsapp"),
});

export type WhatsAppSendMessageResponse = z.infer<typeof whatsappSendMessageResponseSchema>;

export const whatsappWebhookPayloadSchema = z.object({
	entry: z.array(
		z.object({
			changes: z.array(
				z.object({
					field: z.string(),
					value: z.object({
						messages: z.array(z.unknown()).optional(),
						metadata: z.record(z.string(), z.unknown()).optional(),
						statuses: z.array(z.unknown()).optional(),
					}),
				}),
			),
			id: z.string(),
		}),
	),
	object: z.string(),
});

export type WhatsAppWebhookPayload = z.infer<typeof whatsappWebhookPayloadSchema>;

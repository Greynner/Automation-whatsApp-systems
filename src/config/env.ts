import { z } from "zod";

const envSchema = z.object({
	TEST_RECIPIENT_PHONE: z.string().min(8).optional(),
	WHATSAPP_ACCESS_TOKEN: z.string().min(1),
	WHATSAPP_API_BASE_URL: z.url().default("https://graph.facebook.com"),
	WHATSAPP_API_VERSION: z.string().default("v22.0"),
	WHATSAPP_PHONE_NUMBER_ID: z.string().min(1),
	WHATSAPP_WEBHOOK_PORT: z.coerce.number().int().positive().default(3000),
	WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string().min(1).optional(),
});

export type Env = z.infer<typeof envSchema>;

export const loadEnv = (source: NodeJS.ProcessEnv = process.env): Env => {
	return envSchema.parse(source);
};

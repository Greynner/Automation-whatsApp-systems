import type { WhatsAppClient } from "@/clients/whatsapp-client";

export type IncomingWhatsAppTextMessage = {
	from: string;
	id: string;
	text: string;
	timestamp?: string;
};

export type AutoReplyRule = {
	match: RegExp;
	reply: string;
};

export type AutoReplyDecision = {
	incoming: IncomingWhatsAppTextMessage;
	reply: string;
	ruleName: string;
};

export const defaultAutoReplyRules: Record<string, AutoReplyRule> = {
	greeting: {
		match: /^(hola|hello|hi|buenas)\b/i,
		reply:
			"Hola ! Soy del equipo de Reclutamiento y Selección de Hunty. Bienvenido/a a nuestra entrevista virtual. Para nosotros es grato contar contigo en nuestro proceso de selección. Si quieres avanzar en esta entrevista, dale clic al botón de Acepto.",
	},
	help: {
		match: /\b(ayuda|help|menu|menú)\b/i,
		reply: "Menú de ayuda: 1) precios 2) demo 3) hablar con soporte.",
	},
	pricing: {
		match: /\b(precio|precios|pricing|costo|costos)\b/i,
		reply: "Nuestros planes dependen del volumen de conversaciones. ¿Quieres una demo?",
	},
	demo: {
		match: /\b(demo|demostracion|demostración)\b/i,
		reply: "Perfecto. Un especialista puede ayudarte a coordinar una demo.",
	},
};

const fallbackReply =
	"Gracias por escribirnos. No entendí tu mensaje; responde 'ayuda' para ver opciones.";

export const decideAutoReply = (
	incoming: IncomingWhatsAppTextMessage,
	rules: Record<string, AutoReplyRule> = defaultAutoReplyRules,
): AutoReplyDecision => {
	const normalizedText = incoming.text.trim();

	for (const [ruleName, rule] of Object.entries(rules)) {
		if (rule.match.test(normalizedText)) {
			return {
				incoming,
				reply: rule.reply,
				ruleName,
			};
		}
	}

	return {
		incoming,
		reply: fallbackReply,
		ruleName: "fallback",
	};
};

export const sendAutoReplyFlow = async (
	client: WhatsAppClient,
	incoming: IncomingWhatsAppTextMessage,
): Promise<AutoReplyDecision> => {
	const decision = decideAutoReply(incoming);

	await client.sendTextMessage({
		body: decision.reply,
		to: incoming.from,
	});

	return decision;
};

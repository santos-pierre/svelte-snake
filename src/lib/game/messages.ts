export type ClientMessage = { type: 'ping'; sentAt: number };
export type ServerMessage = { type: 'pong'; sentAt: number };

export function parseClientMessage(text: string): ClientMessage | null {
	let value: unknown;
	try {
		value = JSON.parse(text);
	} catch {
		return null;
	}

	if (typeof value !== 'object' || value === null) return null;
	if (!('type' in value) || value.type !== 'ping') return null;
	if (!('sentAt' in value) || typeof value.sentAt !== 'number') return null;

	return { type: 'ping', sentAt: value.sentAt };
}

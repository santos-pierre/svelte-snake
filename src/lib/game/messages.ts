import { directions, type Cell, type Direction, type Item, type Match } from './match';

export type ClientMessage =
	{ type: 'ping'; sentAt: number } | { type: 'start' } | { type: 'steer'; direction: Direction };

export type MatchView = {
	snakes: { playerId: string; cells: Cell[]; apples: number }[];
	items: Item[];
	winnerId: string | null;
};

export type ServerMessage = { type: 'pong'; sentAt: number } | { type: 'match'; match: MatchView };

export function viewOf({ snakes, items, winnerId }: Match): MatchView {
	return {
		snakes: snakes.map(({ playerId, cells, apples }) => ({ playerId, cells, apples })),
		items,
		winnerId
	};
}

export function parseClientMessage(text: string): ClientMessage | null {
	let value: unknown;
	try {
		value = JSON.parse(text);
	} catch {
		return null;
	}
	if (typeof value !== 'object' || value === null) return null;

	const message = value as Record<string, unknown>;
	switch (message.type) {
		case 'ping':
			return typeof message.sentAt === 'number' ? { type: 'ping', sentAt: message.sentAt } : null;
		case 'start':
			return { type: 'start' };
		case 'steer': {
			const direction = directions.find((d) => d === message.direction);
			return direction ? { type: 'steer', direction } : null;
		}
		default:
			return null;
	}
}

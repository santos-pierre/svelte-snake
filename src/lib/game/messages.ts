import {
	directions,
	isAway,
	pointsOf,
	TICKS_PER_SECOND,
	type Cell,
	type Direction,
	type Item,
	type Match,
	type Snake
} from './match';

export type ClientMessage =
	{ type: 'ping'; sentAt: number } | { type: 'start' } | { type: 'steer'; direction: Direction };

export type SnakeState = 'playing' | 'crashed' | 'away' | 'forfeited';

export type MatchView = {
	/** Whole seconds before the snakes move. */
	countdown: number;
	snakes: {
		playerId: string;
		name: string;
		state: SnakeState;
		cells: Cell[];
		apples: number;
		points: number;
	}[];
	items: Item[];
	winnerId: string | null;
	isCancelled: boolean;
};

export type RoomView = {
	code: string;
	leaderId: string;
	isPlaying: boolean;
	members: { id: string; name: string; isConnected: boolean }[];
};

export type ServerMessage =
	| { type: 'pong'; sentAt: number }
	| { type: 'match'; match: MatchView }
	| { type: 'room'; room: RoomView };

/** Reasons to close a WebSocket after which the browser should not try again. */
export const closeCodes = { openedElsewhere: 4001, roomFull: 4003, roomNotFound: 4004 };

export function viewOf(match: Match, names: Map<string, string>): MatchView {
	return {
		countdown: Math.max(0, Math.ceil((match.startTick - match.tick) / TICKS_PER_SECOND)),
		snakes: match.snakes.map((snake) => ({
			playerId: snake.playerId,
			name: names.get(snake.playerId) ?? '',
			state: stateOf(snake),
			cells: snake.cells,
			apples: snake.apples,
			points: pointsOf(match, snake)
		})),
		items: match.items,
		winnerId: match.winnerId,
		isCancelled: match.isCancelled
	};
}

function stateOf(snake: Snake): SnakeState {
	if (snake.hasForfeited) return 'forfeited';
	if (isAway(snake)) return 'away';
	return snake.cells.length > 0 ? 'playing' : 'crashed';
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

import { describe, expect, it } from 'vitest';
import {
	advance,
	createMatch,
	disconnect,
	isOver,
	pointsOf,
	reconnect,
	steer,
	TICKS_PER_SECOND,
	type Cell,
	type Direction,
	type Match,
	type Snake
} from './match';
import { settings } from './settings';

const TICKS_PER_MOVE = 5;
const RESPAWN_TICKS = settings.respawnSeconds * TICKS_PER_SECOND;
const LAST = settings.boardSize - 1;

const random = () => 0.5;
const farApple = { kind: 'apple' as const, cell: { x: LAST, y: LAST } };

function cells(...pairs: [number, number][]): Cell[] {
	return pairs.map(([x, y]) => ({ x, y }));
}

function snake(
	playerId: string,
	direction: Direction,
	body: Cell[],
	overrides: Partial<Snake> = {}
): Snake {
	return {
		playerId,
		cells: body,
		direction,
		turns: [],
		apples: 0,
		ticksPerMove: TICKS_PER_MOVE,
		nextMoveTick: TICKS_PER_MOVE,
		respawnTick: null,
		forfeitTick: null,
		hasForfeited: false,
		...overrides
	};
}

function matchOf(snakes: Snake[], items: Match['items'] = [farApple]): Match {
	return { tick: 0, startTick: 0, snakes, items, winnerId: null, isCancelled: false };
}

function advanceTicks(match: Match, ticks: number) {
	for (let i = 0; i < ticks; i++) match = advance(match, random);
	return match;
}

const move = (match: Match, moves = 1) => advanceTicks(match, moves * TICKS_PER_MOVE);

describe('starting a match', () => {
	it('gives each player a snake of the start length inside the board, on separate cells', () => {
		const match = createMatch(['a', 'b', 'c', 'd'], Math.random);

		const taken = match.snakes.flatMap((s) => s.cells).map(({ x, y }) => `${x},${y}`);
		expect(match.snakes.map((s) => s.cells.length)).toEqual(Array(4).fill(settings.startLength));
		expect(new Set(taken).size).toBe(taken.length);
		for (const { x, y } of match.snakes.flatMap((s) => s.cells)) {
			expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
			expect(Math.max(x, y)).toBeLessThan(settings.boardSize);
		}
	});

	it('puts the right number of apples on free cells', () => {
		const match = createMatch(['a', 'b', 'c'], Math.random);

		const taken = [...match.snakes.flatMap((s) => s.cells), ...match.items.map((i) => i.cell)];
		expect(match.items.map((i) => i.kind)).toEqual(
			Array(3 * settings.applesPerPlayer).fill('apple')
		);
		expect(new Set(taken.map(({ x, y }) => `${x},${y}`)).size).toBe(taken.length);
	});
});

describe('moving', () => {
	it('moves one cell forward every move, and not before', () => {
		const start = matchOf([snake('a', 'right', cells([5, 5], [4, 5], [3, 5]))]);

		expect(advanceTicks(start, TICKS_PER_MOVE - 1).snakes[0].cells).toEqual(start.snakes[0].cells);
		expect(move(start).snakes[0].cells).toEqual(cells([6, 5], [5, 5], [4, 5]));
	});

	it('lets each snake have its own speed', () => {
		const slow = { ticksPerMove: TICKS_PER_MOVE * 2, nextMoveTick: TICKS_PER_MOVE * 2 };
		const match = move(
			matchOf([
				snake('a', 'right', cells([5, 5], [4, 5], [3, 5])),
				snake('b', 'right', cells([5, 9], [4, 9], [3, 9]), slow)
			]),
			4
		);

		expect(match.snakes.map((s) => s.cells[0].x)).toEqual([9, 7]);
	});

	it('keeps the right average speed when moves do not fit whole ticks', () => {
		const uneven = { ticksPerMove: 5.5, nextMoveTick: 5.5 };
		const start = matchOf([snake('a', 'right', cells([5, 5], [4, 5], [3, 5]), uneven)]);

		expect(advanceTicks(start, 55).snakes[0].cells[0]).toEqual({ x: 15, y: 5 });
	});

	it('does not change the match it was given', () => {
		const start = matchOf([snake('a', 'right', cells([5, 5], [4, 5], [3, 5]))]);
		const before = structuredClone(start);

		move(steer(start, 'a', 'up'));

		expect(start).toEqual(before);
	});
});

describe('steering', () => {
	const start = matchOf([snake('a', 'right', cells([5, 5], [4, 5], [3, 5]))]);

	it('turns on the next move', () => {
		expect(move(steer(start, 'a', 'up')).snakes[0].cells[0]).toEqual({ x: 5, y: 4 });
	});

	it('ignores turning straight back', () => {
		expect(move(steer(start, 'a', 'left')).snakes[0].cells[0]).toEqual({ x: 6, y: 5 });
	});

	it('plays two quick turns one after the other', () => {
		const match = move(steer(steer(start, 'a', 'up'), 'a', 'left'), 2);

		expect(match.snakes[0].cells).toEqual(cells([4, 4], [5, 4], [5, 5]));
	});
});

describe('eating apples', () => {
	it('counts the apple, grows by one cell and replaces the apple', () => {
		const match = move(
			matchOf(
				[snake('a', 'right', cells([5, 5], [4, 5], [3, 5]))],
				[{ kind: 'apple', cell: { x: 6, y: 5 } }]
			)
		);

		expect(match.snakes[0].apples).toBe(1);
		expect(match.snakes[0].cells).toEqual(cells([6, 5], [5, 5], [4, 5], [3, 5]));
		expect(match.items).toHaveLength(settings.applesPerPlayer);
		expect(match.items.map((i) => i.cell)).not.toContainEqual({ x: 6, y: 5 });
	});
});

describe('crashing', () => {
	it.each<[Direction, Cell[]]>([
		['up', cells([5, 0], [5, 1], [5, 2])],
		['down', cells([5, LAST], [5, LAST - 1], [5, LAST - 2])],
		['left', cells([0, 5], [1, 5], [2, 5])],
		['right', cells([LAST, 5], [LAST - 1, 5], [LAST - 2, 5])]
	])('crashes into the wall going %s', (direction, body) => {
		const match = move(matchOf([snake('a', direction, body)]));

		expect(match.snakes[0].cells).toEqual([]);
	});

	it('crashes into its own body', () => {
		const body = cells([5, 5], [5, 6], [6, 6], [6, 5], [6, 4], [5, 4]);
		const match = move(matchOf([snake('a', 'right', body)]));

		expect(match.snakes[0].cells).toEqual([]);
	});

	it('can follow its own tail, which moves away', () => {
		const body = cells([5, 5], [5, 6], [6, 6], [6, 5]);
		const match = move(matchOf([snake('a', 'right', body)]));

		expect(match.snakes[0].cells).toHaveLength(4);
	});

	it('crashes only the snake whose head hits another body', () => {
		const match = move(
			matchOf([
				snake('a', 'right', cells([5, 5], [4, 5], [3, 5])),
				snake('b', 'down', cells([6, 6], [6, 5], [6, 4], [6, 3]))
			])
		);

		expect(match.snakes[0].cells).toEqual([]);
		expect(match.snakes[1].cells).toHaveLength(4);
	});

	it.each([
		['on the same cell', 7],
		['by swapping cells', 6]
	])('crashes both snakes when heads meet %s', (_, otherHead) => {
		const match = move(
			matchOf([
				snake('a', 'right', cells([5, 5], [4, 5], [3, 5])),
				snake('b', 'left', cells([otherHead, 5], [otherHead + 1, 5], [otherHead + 2, 5]))
			])
		);

		expect(match.snakes.map((s) => s.cells)).toEqual([[], []]);
	});

	it('crashes both when a head hits the head of a snake that is not moving yet', () => {
		const waiting = { nextMoveTick: 100 };
		const match = move(
			matchOf([
				snake('a', 'right', cells([5, 5], [4, 5], [3, 5])),
				snake('b', 'left', cells([6, 5], [7, 5], [8, 5]), waiting)
			])
		);

		expect(match.snakes.map((s) => s.cells)).toEqual([[], []]);
	});
});

describe('respawning', () => {
	const crashed = move(
		matchOf([
			snake('a', 'up', cells([5, 0], [5, 1], [5, 2], [5, 3]), { apples: 4 }),
			snake('b', 'right', cells([5, 20], [4, 20], [3, 20]))
		])
	);

	it('comes back after the respawn time with the start length and the same apples', () => {
		const waiting = advanceTicks(crashed, RESPAWN_TICKS - 1);
		const back = advance(waiting, random);

		expect(waiting.snakes[0].cells).toEqual([]);
		expect(back.snakes[0].cells).toHaveLength(settings.startLength);
		expect(back.snakes[0].apples).toBe(4);
	});

	it('comes back away from other heads', () => {
		for (let i = 0; i < 50; i++) {
			const back = advance(advanceTicks(crashed, RESPAWN_TICKS - 1), Math.random);
			const [a, b] = back.snakes.map((s) => s.cells[0]);

			expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBeGreaterThanOrEqual(
				settings.distanceFromHeads
			);
		}
	});

	it('ignores steering while waiting', () => {
		expect(steer(crashed, 'a', 'left').snakes[0].turns).toEqual([]);
	});
});

describe('winning', () => {
	const almost = { apples: settings.applesToWin - 1 };
	const appleAt = (x: number, y: number) => ({ kind: 'apple' as const, cell: { x, y } });

	it('ends the match on the last apple needed', () => {
		const match = move(
			matchOf([snake('a', 'right', cells([5, 5], [4, 5], [3, 5]), almost)], [appleAt(6, 5)])
		);

		expect(match.winnerId).toBe('a');
		expect(move(match)).toEqual(match);
	});

	it('continues after a tie until one player is ahead', () => {
		const tie = move(
			matchOf(
				[
					snake('a', 'right', cells([5, 5], [4, 5], [3, 5]), almost),
					snake('b', 'right', cells([5, 9], [4, 9], [3, 9]), almost)
				],
				[appleAt(6, 5), appleAt(6, 9)]
			)
		);
		expect(tie.winnerId).toBeNull();

		const next = move({ ...tie, items: [appleAt(7, 9)] });
		expect(next.winnerId).toBe('b');
	});
});

describe('the countdown', () => {
	it('keeps every snake still until it ends', () => {
		const start = createMatch(['a', 'b'], random, 3);
		const waiting = advanceTicks(start, 3 * TICKS_PER_SECOND);
		const firstMove = Math.ceil(TICKS_PER_SECOND / settings.movesPerSecond);

		expect(waiting.snakes.map((s) => s.cells)).toEqual(start.snakes.map((s) => s.cells));
		expect(advanceTicks(waiting, firstMove).snakes[0].cells).not.toEqual(start.snakes[0].cells);
	});
});

describe('leaving', () => {
	const FORFEIT_TICKS = settings.reconnectSeconds * TICKS_PER_SECOND;
	const circle = (x: number, y: number) => cells([x, y], [x, y + 1], [x + 1, y + 1], [x + 1, y]);
	const still = { nextMoveTick: Infinity };
	const playing = matchOf([
		snake('a', 'right', circle(5, 5), { ...still, apples: 4 }),
		snake('b', 'right', circle(15, 15), still),
		snake('c', 'right', circle(20, 5), still)
	]);

	it('takes the snake off the board', () => {
		expect(disconnect(playing, 'a').snakes[0].cells).toEqual([]);
	});

	it('brings a player back with their apples after the respawn time', () => {
		const away = advanceTicks(disconnect(playing, 'a'), FORFEIT_TICKS - 1);
		const back = advanceTicks(reconnect(away, 'a'), RESPAWN_TICKS);

		expect(back.snakes[0]).toMatchObject({ apples: 4, hasForfeited: false });
		expect(back.snakes[0].cells).toHaveLength(settings.startLength);
	});

	it('does not respawn a player who crashed and then left', () => {
		const crashed = advance(
			matchOf([
				snake('a', 'up', cells([5, 0], [5, 1], [5, 2]), { nextMoveTick: 1 }),
				playing.snakes[1]
			]),
			random
		);

		expect(advanceTicks(disconnect(crashed, 'a'), RESPAWN_TICKS).snakes[0].cells).toEqual([]);
	});

	it('forfeits after the time to come back, for good', () => {
		const forfeited = advanceTicks(disconnect(playing, 'a'), FORFEIT_TICKS);

		expect(forfeited.snakes[0].hasForfeited).toBe(true);
		expect(forfeited.winnerId).toBeNull();
		expect(reconnect(forfeited, 'a')).toEqual(forfeited);
	});

	it('gives the win to the last player', () => {
		const away = disconnect(disconnect(playing, 'a'), 'b');

		expect(advanceTicks(away, FORFEIT_TICKS).winnerId).toBe('c');
	});

	it('waits for the last player when they are away too', () => {
		const first = advanceTicks(disconnect(disconnect(playing, 'a'), 'b'), 10);
		const lastIsAway = advanceTicks(disconnect(first, 'c'), FORFEIT_TICKS - 10);

		expect(isOver(lastIsAway)).toBe(false);
		expect(advance(reconnect(lastIsAway, 'c'), random).winnerId).toBe('c');
	});

	it('cancels the match when nobody comes back', () => {
		const empty = ['a', 'b', 'c'].reduce(disconnect, playing);
		const match = advanceTicks(empty, FORFEIT_TICKS);

		expect(match).toMatchObject({ winnerId: null, isCancelled: true });
		expect(isOver(match)).toBe(true);
	});

	it('does not let the apples of a forfeited player block a win', () => {
		const match = advance(
			matchOf([
				snake('a', 'right', [], { apples: settings.applesToWin, hasForfeited: true }),
				snake('b', 'right', circle(15, 15), { ...still, apples: settings.applesToWin }),
				snake('c', 'right', circle(20, 5), still)
			]),
			random
		);

		expect(match.winnerId).toBe('b');
	});
});

describe('points', () => {
	it('gives points per apple, per opponent beaten, and none for a forfeit', () => {
		const match = {
			...matchOf([
				snake('a', 'right', [], { apples: 10 }),
				snake('b', 'right', [], { apples: 6 }),
				snake('c', 'right', [], { apples: 3, hasForfeited: true })
			]),
			winnerId: 'a'
		};
		const { pointsPerApple, pointsPerOpponent } = settings;

		expect(match.snakes.map((s) => pointsOf(match, s))).toEqual([
			10 * pointsPerApple + 2 * pointsPerOpponent,
			6 * pointsPerApple,
			0
		]);
	});
});

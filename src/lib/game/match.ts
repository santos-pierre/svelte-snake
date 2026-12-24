import { itemDefinitions, type ItemKind } from './items';
import { settings } from './settings';

export const TICKS_PER_SECOND = 40;

const MAX_WAITING_TURNS = 2;

export type Cell = { x: number; y: number };
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Random = () => number;

export type Snake = {
	playerId: string;
	/** Head first. Empty between a crash and the respawn. */
	cells: Cell[];
	direction: Direction;
	turns: Direction[];
	apples: number;
	ticksPerMove: number;
	nextMoveTick: number;
	respawnTick: number | null;
	/** Set while the player is away. */
	forfeitTick: number | null;
	hasForfeited: boolean;
};

export type Item = { kind: ItemKind; cell: Cell };

export type Match = {
	tick: number;
	/** Snakes do not move before this tick. */
	startTick: number;
	snakes: Snake[];
	items: Item[];
	winnerId: string | null;
	/** Every player has left. */
	isCancelled: boolean;
};

export type Result = {
	playerId: string;
	apples: number;
	points: number;
	hasWon: boolean;
	hasForfeited: boolean;
};

const steps: Record<Direction, Cell> = {
	up: { x: 0, y: -1 },
	down: { x: 0, y: 1 },
	left: { x: -1, y: 0 },
	right: { x: 1, y: 0 }
};

export const directions = Object.keys(steps) as Direction[];

export function createMatch(playerIds: string[], random: Random, countdownSeconds = 0): Match {
	const match: Match = {
		tick: 0,
		startTick: countdownSeconds * TICKS_PER_SECOND,
		snakes: [],
		items: [],
		winnerId: null,
		isCancelled: false
	};
	for (const playerId of playerIds) {
		const snake: Snake = {
			playerId,
			cells: [],
			direction: 'up',
			turns: [],
			apples: 0,
			ticksPerMove: TICKS_PER_SECOND / settings.movesPerSecond,
			nextMoveTick: 0,
			respawnTick: null,
			forfeitTick: null,
			hasForfeited: false
		};
		match.snakes.push(snake);
		placeSnake(match, snake, random);
	}
	addMissingItems(match, random);
	return match;
}

export function steer(match: Match, playerId: string, direction: Direction): Match {
	const next = structuredClone(match);
	const snake = next.snakes.find((s) => s.playerId === playerId);
	if (!snake || snake.cells.length === 0 || snake.turns.length >= MAX_WAITING_TURNS) return match;

	const current = snake.turns.at(-1) ?? snake.direction;
	if (isSameAxis(current, direction)) return match;

	snake.turns.push(direction);
	return next;
}

export function disconnect(match: Match, playerId: string): Match {
	const next = structuredClone(match);
	const snake = next.snakes.find((s) => s.playerId === playerId);
	if (!snake || isOver(match) || isAway(snake) || snake.hasForfeited) return match;

	snake.cells = [];
	snake.turns = [];
	snake.respawnTick = null;
	snake.forfeitTick = match.tick + settings.reconnectSeconds * TICKS_PER_SECOND;
	return next;
}

export function reconnect(match: Match, playerId: string): Match {
	const next = structuredClone(match);
	const snake = next.snakes.find((s) => s.playerId === playerId);
	if (!snake || isOver(match) || !isAway(snake)) return match;

	snake.forfeitTick = null;
	snake.respawnTick = match.tick + settings.respawnSeconds * TICKS_PER_SECOND;
	return next;
}

export const isOver = (match: Match) => match.winnerId !== null || match.isCancelled;
export const isAway = (snake: Snake) => snake.forfeitTick !== null;

export function pointsOf(match: Match, snake: Snake): number {
	if (snake.hasForfeited) return 0;

	const opponents = match.winnerId === snake.playerId ? match.snakes.length - 1 : 0;
	return snake.apples * settings.pointsPerApple + opponents * settings.pointsPerOpponent;
}

export function resultsOf(match: Match): Result[] {
	return match.snakes.map((snake) => ({
		playerId: snake.playerId,
		apples: snake.apples,
		points: pointsOf(match, snake),
		hasWon: match.winnerId === snake.playerId,
		hasForfeited: snake.hasForfeited
	}));
}

export function advance(match: Match, random: Random): Match {
	if (isOver(match)) return match;

	const next = structuredClone(match);
	next.tick += 1;

	const moved = next.snakes.filter((s) => s.cells.length > 0 && s.nextMoveTick <= next.tick);
	for (const snake of moved) moveForward(next, snake);

	const crashed = findCrashed(next, moved);
	for (const snake of moved) if (!crashed.has(snake)) eat(next, snake);
	for (const snake of crashed) crash(next, snake);

	for (const snake of next.snakes) {
		if (snake.forfeitTick !== null && snake.forfeitTick <= next.tick) {
			snake.forfeitTick = null;
			snake.hasForfeited = true;
		}
		if (snake.respawnTick !== null && snake.respawnTick <= next.tick) {
			placeSnake(next, snake, random);
		}
	}
	addMissingItems(next, random);
	next.winnerId = findWinner(next);
	next.isCancelled = next.snakes.every((s) => s.hasForfeited);
	return next;
}

function moveForward(match: Match, snake: Snake) {
	snake.direction = snake.turns.shift() ?? snake.direction;
	snake.nextMoveTick += snake.ticksPerMove;

	const head = add(snake.cells[0], steps[snake.direction]);
	const grows = match.items.some((i) => isSameCell(i.cell, head) && itemDefinitions[i.kind].grows);
	snake.cells.unshift(head);
	if (!grows) snake.cells.pop();
}

function findCrashed(match: Match, moved: Snake[]) {
	const crashed = new Set<Snake>();
	for (const snake of moved) {
		const head = snake.cells[0];
		if (!isOnBoard(head)) crashed.add(snake);

		for (const other of match.snakes) {
			const hit = other.cells.findIndex((c, i) => isSameCell(c, head) && !(other === snake && !i));
			if (hit === -1) continue;
			crashed.add(snake);
			if (hit === 0) crashed.add(other);
		}
	}
	return crashed;
}

function eat(match: Match, snake: Snake) {
	const index = match.items.findIndex((i) => isSameCell(i.cell, snake.cells[0]));
	if (index === -1) return;

	const [item] = match.items.splice(index, 1);
	itemDefinitions[item.kind].onEaten(snake);
}

function crash(match: Match, snake: Snake) {
	snake.cells = [];
	snake.turns = [];
	snake.respawnTick = match.tick + settings.respawnSeconds * TICKS_PER_SECOND;
}

function findWinner({ snakes }: Match) {
	const remaining = snakes.filter((s) => !s.hasForfeited);
	if (remaining.length === 0) return null;

	const [first, second] = remaining.toSorted((a, b) => b.apples - a.apples);
	if (!second && snakes.length > 1) return isAway(first) ? null : first.playerId;

	const isAhead = first.apples > (second?.apples ?? 0);
	return first.apples >= settings.applesToWin && isAhead ? first.playerId : null;
}

function placeSnake(match: Match, snake: Snake, random: Random) {
	const free = freeCells(match);
	const isFree = ({ x, y }: Cell) => isOnBoard({ x, y }) && free.has(cellNumber({ x, y }));
	const heads = match.snakes.flatMap((s) => s.cells.slice(0, 1));

	const places = [...free.values()].flatMap((head) =>
		directions
			.map((direction) => ({
				direction,
				cells: line(head, direction, -(settings.startLength - 1))
			}))
			.filter(({ direction, cells }) =>
				[...cells, ...line(head, direction, settings.freeCellsAhead)].every(isFree)
			)
	);
	const farPlaces = places.filter(({ cells }) =>
		heads.every((head) => distance(head, cells[0]) >= settings.distanceFromHeads)
	);
	const place = pick(farPlaces.length > 0 ? farPlaces : places, random);
	if (!place) return;

	snake.cells = place.cells;
	snake.direction = place.direction;
	snake.nextMoveTick = Math.max(match.tick, match.startTick) + snake.ticksPerMove;
	snake.respawnTick = null;
}

function addMissingItems(match: Match, random: Random) {
	const apples = match.snakes.length * settings.applesPerPlayer;
	while (match.items.filter((i) => i.kind === 'apple').length < apples) {
		const cell = pick([...freeCells(match).values()], random);
		if (!cell) return;
		match.items.push({ kind: 'apple', cell });
	}
}

function freeCells(match: Match) {
	const free = new Map<number, Cell>();
	for (let y = 0; y < settings.boardSize; y++) {
		for (let x = 0; x < settings.boardSize; x++) free.set(cellNumber({ x, y }), { x, y });
	}
	for (const cell of match.snakes.flatMap((s) => s.cells)) free.delete(cellNumber(cell));
	for (const { cell } of match.items) free.delete(cellNumber(cell));
	return free;
}

/** The cells from `start`, going forward, or backward when `length` is negative. */
function line(start: Cell, direction: Direction, length: number): Cell[] {
	const { x, y } = steps[direction];
	return Array.from({ length: Math.abs(length) + 1 }, (_, i) => ({
		x: start.x + x * i * Math.sign(length),
		y: start.y + y * i * Math.sign(length)
	}));
}

const cellNumber = ({ x, y }: Cell) => y * settings.boardSize + x;
const add = (a: Cell, b: Cell) => ({ x: a.x + b.x, y: a.y + b.y });
const distance = (a: Cell, b: Cell) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const isSameCell = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const isSameAxis = (a: Direction, b: Direction) => (steps[a].x === 0) === (steps[b].x === 0);
const isOnBoard = ({ x, y }: Cell) =>
	x >= 0 && y >= 0 && x < settings.boardSize && y < settings.boardSize;

function pick<T>(options: T[], random: Random): T | undefined {
	return options[Math.floor(random() * options.length)];
}

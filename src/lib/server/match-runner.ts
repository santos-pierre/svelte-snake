import {
	advance,
	createMatch,
	disconnect,
	isOver,
	reconnect,
	steer,
	TICKS_PER_SECOND,
	type Direction,
	type Match
} from '#lib/game/match.ts';

const TICK_MS = 1000 / TICKS_PER_SECOND;
const MAX_DELAY_MS = 250;

export type MatchRunner = ReturnType<typeof runMatch>;

export function runMatch(
	playerIds: string[],
	onTick: (match: Match) => void,
	countdownSeconds = 0,
	onOver: (match: Match) => void = () => {}
) {
	let match = createMatch(playerIds, Math.random, countdownSeconds);
	let nextTickAt = performance.now() + TICK_MS;

	const timer = setInterval(() => {
		const now = performance.now();
		// After a long freeze, continue from now instead of replaying the lost time.
		if (now - nextTickAt > MAX_DELAY_MS) nextTickAt = now;

		for (; nextTickAt <= now && !isOver(match); nextTickAt += TICK_MS) {
			match = advance(match, Math.random);
			onTick(match);
		}
		if (isOver(match)) {
			clearInterval(timer);
			onOver(match);
		}
	}, TICK_MS);

	onTick(match);

	return {
		steer(playerId: string, direction: Direction) {
			match = steer(match, playerId, direction);
		},
		disconnect(playerId: string) {
			match = disconnect(match, playerId);
		},
		reconnect(playerId: string) {
			match = reconnect(match, playerId);
		},
		isOver: () => isOver(match),
		stop: () => clearInterval(timer)
	};
}

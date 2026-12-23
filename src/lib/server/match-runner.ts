import {
	advance,
	createMatch,
	steer,
	TICKS_PER_SECOND,
	type Direction,
	type Match
} from '#lib/game/match.ts';

const TICK_MS = 1000 / TICKS_PER_SECOND;
const MAX_DELAY_MS = 250;

export type MatchRunner = ReturnType<typeof runMatch>;

export function runMatch(playerIds: string[], onTick: (match: Match) => void) {
	let match = createMatch(playerIds, Math.random);
	let nextTickAt = performance.now() + TICK_MS;

	const timer = setInterval(() => {
		const now = performance.now();
		// After a long freeze, continue from now instead of replaying the lost time.
		if (now - nextTickAt > MAX_DELAY_MS) nextTickAt = now;

		for (; nextTickAt <= now && !match.winnerId; nextTickAt += TICK_MS) {
			match = advance(match, Math.random);
			onTick(match);
		}
		if (match.winnerId) clearInterval(timer);
	}, TICK_MS);

	onTick(match);

	return {
		steer(playerId: string, direction: Direction) {
			match = steer(match, playerId, direction);
		},
		isFinished: () => match.winnerId !== null,
		stop: () => clearInterval(timer)
	};
}

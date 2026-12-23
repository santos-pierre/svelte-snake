import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TICKS_PER_SECOND, type Match } from '#lib/game/match.ts';
import { runMatch } from './match-runner';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('keeps the exact speed over time', () => {
	const seen: Match[] = [];
	const runner = runMatch(['a'], (match) => seen.push(match));

	vi.advanceTimersByTime(3000);
	runner.stop();

	expect(seen.at(-1)?.tick).toBe(3 * TICKS_PER_SECOND);
});

it('does nothing after it is stopped', () => {
	const onTick = vi.fn();
	runMatch(['a'], onTick).stop();
	onTick.mockClear();

	vi.advanceTimersByTime(1000);

	expect(onTick).not.toHaveBeenCalled();
});

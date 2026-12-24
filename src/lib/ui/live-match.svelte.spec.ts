import { beforeEach, describe, expect, it } from 'vitest';
import type { MatchView } from '#lib/game/messages.ts';
import { LiveMatch } from './live-match.svelte';

type SnakeView = MatchView['snakes'][number];

const cells = (...xs: number[]) => xs.map((x) => ({ x, y: 5 }));

function view(snake: Partial<SnakeView>, match: Partial<MatchView> = {}): MatchView {
	return {
		countdown: 0,
		snakes: [
			{
				playerId: 'a',
				name: 'A',
				state: 'playing',
				cells: cells(3, 2, 1),
				apples: 0,
				points: 0,
				...snake
			}
		],
		items: [],
		winnerId: null,
		isCancelled: false,
		...match
	};
}

let live: LiveMatch;
beforeEach(() => {
	live = new LiveMatch();
	live.show(view({}));
});

describe('a live match', () => {
	it('shows a popup on the head of a snake that eats', () => {
		expect(live.popups).toEqual([]);

		live.show(view({ cells: cells(4, 3, 2, 1), apples: 1 }));

		expect(live.popups).toMatchObject([{ kind: 'eaten', cell: { x: 4, y: 5 }, player: 0 }]);
	});

	it('moves a meal along the body until it leaves the tail', () => {
		live.show(view({ cells: cells(4, 3, 2, 1), apples: 1 }));
		expect(live.meals).toEqual([[0]]);

		live.show(view({ cells: cells(5, 4, 3, 2), apples: 1 }));
		live.show(view({ cells: cells(5, 4, 3, 2), apples: 1 }));
		expect(live.meals).toEqual([[1]]);

		for (const x of [6, 7, 8]) {
			live.show(view({ cells: cells(x, x - 1, x - 2, x - 3), apples: 1 }));
		}
		expect(live.meals).toEqual([[]]);
	});

	it('shows a crash where the head was', () => {
		live.show(view({ state: 'crashed', cells: [] }));

		expect(live.popups).toMatchObject([{ kind: 'crashed', cell: { x: 3, y: 5 } }]);
	});

	it('shows the start at the end of the countdown', () => {
		live.show(view({}, { countdown: 1 }));
		live.show(view({}));

		expect(live.popups).toMatchObject([{ kind: 'started' }]);
	});

	it('removes a popup, and all of them when another match starts', () => {
		live.show(view({ cells: cells(4, 3, 2, 1), apples: 1 }));
		live.show(view({ cells: cells(5, 4, 3, 2, 1), apples: 2 }));
		live.remove(live.popups[0].id);
		expect(live.popups).toHaveLength(1);

		live.show(view({ apples: 0 }, { countdown: 3 }));
		expect(live.popups).toEqual([]);
		expect(live.meals).toEqual([[]]);
	});
});

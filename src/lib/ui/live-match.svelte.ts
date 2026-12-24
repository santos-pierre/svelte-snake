import type { Cell } from '#lib/game/match.ts';
import type { MatchView } from '#lib/game/messages.ts';

export type Popup = {
	id: number;
	kind: 'started' | 'eaten' | 'crashed';
	cell: Cell;
	player: number;
};

type SnakeView = MatchView['snakes'][number];

/** The match on the screen, and what just happened in it. */
export class LiveMatch {
	view = $state.raw<MatchView | null>(null);
	popups = $state.raw<Popup[]>([]);
	/** For each snake, the cells that hold a swallowed item. */
	meals = $state.raw<number[][]>([]);

	#nextId = 0;

	show(view: MatchView) {
		const before = this.view;
		this.view = view;
		if (!before || isAnotherMatch(before, view)) {
			this.popups = [];
			this.meals = view.snakes.map(() => []);
			return;
		}

		if (before.countdown > 0 && view.countdown === 0) this.#add('started', { x: 0, y: 0 }, 0);

		this.meals = view.snakes.map((snake, player) => {
			const old = before.snakes[player];
			const hasEaten = snake.apples > old.apples;
			if (hasEaten && snake.cells.length > 0) this.#add('eaten', snake.cells[0], player);
			if (old.cells.length > 0 && snake.state === 'crashed') {
				this.#add('crashed', old.cells[0], player);
			}

			if (!hasMoved(old, snake)) return this.meals[player];
			const meals = this.meals[player].map((cell) => cell + 1);
			if (hasEaten) meals.push(0);
			return meals.filter((cell) => cell < snake.cells.length);
		});
	}

	remove(id: number) {
		this.popups = this.popups.filter((popup) => popup.id !== id);
	}

	clear() {
		this.view = null;
	}

	#add(kind: Popup['kind'], cell: Cell, player: number) {
		this.popups = [...this.popups, { id: this.#nextId++, kind, cell, player }];
	}
}

function isAnotherMatch(before: MatchView, after: MatchView) {
	return (
		before.snakes.length !== after.snakes.length ||
		after.countdown > before.countdown ||
		after.snakes.some((snake, i) => {
			const old = before.snakes[i];
			return snake.playerId !== old.playerId || snake.apples < old.apples;
		})
	);
}

function hasMoved(before: SnakeView, after: SnakeView) {
	const [old, head] = [before.cells[0], after.cells[0]];
	return old?.x !== head?.x || old?.y !== head?.y;
}

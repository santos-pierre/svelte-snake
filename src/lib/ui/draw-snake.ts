import type { Cell } from '#lib/game/match.ts';
import type { PixelColor } from './snake-looks';

/** Pixels on each side of a board cell. */
export const CELL_PIXELS = 8;

export type Shape = { fill: string; path: string };

const box = (x: number, y: number, width: number, height: number) =>
	`M${x} ${y}h${width}v${height}h${-width}z`;

/** Draws a snake, head first. `meals` are the cells that hold a swallowed item. */
export function drawSnake(cells: Cell[], meals: number[], color: PixelColor): Shape[] {
	if (cells.length < 2) return [];

	let skin = '';
	let spots = '';
	let shine = '';
	cells.forEach((cell, i) => {
		const x = cell.x * CELL_PIXELS;
		const y = cell.y * CELL_PIXELS;
		skin += box(x + 1, y + 1, 6, 6);
		for (const neighbour of [cells[i - 1], cells[i + 1]]) {
			if (!neighbour) continue;
			if (neighbour.x !== cell.x) skin += box(neighbour.x > cell.x ? x + 7 : x, y + 1, 1, 6);
			else skin += box(x + 1, neighbour.y > cell.y ? y + 7 : y, 6, 1);
		}
		if (i === 0) return;
		if (meals.includes(i)) skin += box(x, y - 1, 8, 10) + box(x - 1, y, 10, 8);
		spots += box(x + 3, y + 3, 2, 2);
		shine += box(x + 3, y + 3, 1, 1);
	});

	const head = drawHead(cells[0], cells[1]);
	return [
		{ fill: color.main, path: skin + head.skin },
		{ fill: color.dark, path: spots },
		{ fill: color.light, path: shine },
		{ fill: '#ffffff', path: head.eyes },
		{ fill: '#1a0f1e', path: head.pupils },
		{ fill: '#ff3b4e', path: head.tongue }
	];
}

function drawHead(head: Cell, neck: Cell) {
	const x = head.x * CELL_PIXELS;
	const y = head.y * CELL_PIXELS;
	const right = head.x - neck.x;
	const down = head.y - neck.y;

	const forward = right + down > 0 ? 4 : 2;
	const eyes = right
		? [box(x + forward, y, 2, 2), box(x + forward, y + 6, 2, 2)]
		: [box(x, y + forward, 2, 2), box(x + 6, y + forward, 2, 2)];
	const look = right + down > 0 ? forward + 1 : forward;
	const pupils = right
		? [box(x + look, y, 1, 1), box(x + look, y + 7, 1, 1)]
		: [box(x, y + look, 1, 1), box(x + 7, y + look, 1, 1)];
	const out = right + down > 0 ? 8 : -2;

	return {
		skin: box(x, y + 1, 8, 6) + box(x + 1, y, 6, 8),
		eyes: eyes.join(''),
		pupils: pupils.join(''),
		tongue: right ? box(x + out, y + 3, 2, 1) : box(x + 3, y + out, 1, 2)
	};
}

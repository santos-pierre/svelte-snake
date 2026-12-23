import { describe, expect, it } from 'vitest';
import { directionOfKey } from './keys';

describe('directionOfKey', () => {
	it.each([
		['ArrowUp', 'up'],
		['KeyW', 'up'],
		['ArrowLeft', 'left'],
		['KeyA', 'left'],
		['ArrowDown', 'down'],
		['KeyS', 'down'],
		['ArrowRight', 'right'],
		['KeyD', 'right'],
		['KeyP', undefined]
	])('reads %s as %s', (code, direction) => {
		expect(directionOfKey(code)).toBe(direction);
	});
});

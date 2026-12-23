import type { Direction } from '#lib/game/match.ts';

// Codes name the physical key, so KeyW and KeyA are Z and Q on an AZERTY keyboard.
const keys: Record<string, Direction> = {
	ArrowUp: 'up',
	KeyW: 'up',
	ArrowLeft: 'left',
	KeyA: 'left',
	ArrowDown: 'down',
	KeyS: 'down',
	ArrowRight: 'right',
	KeyD: 'right'
};

export function directionOfKey(code: string): Direction | undefined {
	return keys[code];
}

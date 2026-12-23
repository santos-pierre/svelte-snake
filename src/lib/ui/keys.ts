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

/** The direction to steer to, or nothing when the key is not for the game. */
export function readDirection(event: KeyboardEvent): Direction | undefined {
	if (event.ctrlKey || event.metaKey || event.altKey) return;

	const direction = directionOfKey(event.code);
	if (direction) event.preventDefault();
	return event.repeat ? undefined : direction;
}

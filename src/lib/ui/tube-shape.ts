const BULGE = 0.625;
const RADIUS = 1.25;
const STEPS = 8;

type Point = [x: string, y: string];

const at = (percent: number, rem: number) => `calc(${percent}% + ${rem.toFixed(4)}rem)`;

/** The top left corner, then the top side, as fractions of the box plus rem. */
const quarter = [
	...Array.from({ length: STEPS }, (_, step) => {
		const angle = (step / STEPS) * (Math.PI / 2);
		const offset = BULGE + RADIUS;
		return {
			along: 0,
			alongRem: offset - RADIUS * Math.cos(angle),
			depth: offset - RADIUS * Math.sin(angle)
		};
	}),
	...Array.from({ length: STEPS * 2 }, (_, step) => {
		const along = step / (STEPS * 2);
		return {
			along,
			alongRem: (BULGE + RADIUS) * (1 - 2 * along),
			depth: BULGE * (2 * along - 1) ** 2
		};
	})
];

const turns: ((along: number, alongRem: number, depth: number) => Point)[] = [
	(along, rem, depth) => [at(along * 100, rem), at(0, depth)],
	(along, rem, depth) => [at(100, -depth), at(along * 100, rem)],
	(along, rem, depth) => [at(100 - along * 100, -rem), at(100, -depth)],
	(along, rem, depth) => [at(0, depth), at(100 - along * 100, -rem)]
];

/** The curved screen of an old television, as a CSS `clip-path`. */
export const tubeShape = `polygon(${turns
	.flatMap((turn) => quarter.map(({ along, alongRem, depth }) => turn(along, alongRem, depth)))
	.map((point) => point.join(' '))
	.join(', ')})`;

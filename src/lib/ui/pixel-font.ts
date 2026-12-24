const letters: Record<string, string[]> = {
	'+': ['......', '..##..', '..##..', '######', '######', '..##..', '..##..', '......'],
	'!': ['##', '##', '##', '##', '##', '..', '##', '##'],
	'0': ['.####.', '######', '##..##', '##..##', '##..##', '##..##', '######', '.####.'],
	'1': ['..##..', '.###..', '####..', '..##..', '..##..', '..##..', '######', '######'],
	'2': ['.####.', '######', '##..##', '...##.', '..##..', '.##...', '######', '######'],
	'3': ['#####.', '######', '....##', '.####.', '.####.', '....##', '######', '#####.'],
	'4': ['##..##', '##..##', '##..##', '######', '######', '....##', '....##', '....##'],
	'5': ['######', '######', '##....', '#####.', '######', '....##', '######', '#####.'],
	'6': ['.####.', '#####.', '##....', '#####.', '######', '##..##', '######', '.####.'],
	'7': ['######', '######', '....##', '...##.', '..##..', '..##..', '..##..', '..##..'],
	'8': ['.####.', '######', '##..##', '.####.', '.####.', '##..##', '######', '.####.'],
	'9': ['.####.', '######', '##..##', '######', '.#####', '....##', '.#####', '.####.'],
	G: ['.#####', '######', '##....', '##.###', '##.###', '##..##', '######', '.#####'],
	O: ['.####.', '######', '##..##', '##..##', '##..##', '##..##', '######', '.####.']
};

/** The letters, with room for their outline. */
export const TEXT_PIXELS = 11;

export type PixelText = {
	width: number;
	outline: string;
	light: string;
	main: string;
	dark: string;
};

/** Draws digits and the few letters above. The text gets darker towards its bottom. */
export function drawText(text: string): PixelText {
	const drawing = { width: 1, outline: '', light: '', main: '', dark: '' };
	for (const letter of text) {
		const rows = letters[letter];
		if (!rows) throw new Error(`No pixel letter for "${letter}"`);

		rows.forEach((row, i) => {
			const shade = i < 2 ? 'light' : i < 6 ? 'main' : 'dark';
			for (const { index, 0: line } of row.matchAll(/#+/g)) {
				const x = drawing.width + index;
				drawing[shade] += `M${x} ${i + 1}h${line.length}v1h${-line.length}z`;
				drawing.outline += `M${x - 1} ${i}h${line.length + 2}v4h${-line.length - 2}z`;
			}
		});
		drawing.width += rows[0].length + 1;
	}
	return drawing;
}

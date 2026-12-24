<script lang="ts">
	import type { SVGAttributes } from 'svelte/elements';
	import { drawText, TEXT_PIXELS } from './pixel-font.ts';
	import type { PixelColor } from './snake-looks.ts';

	type Props = SVGAttributes<SVGSVGElement> & { text: string; colors: PixelColor };

	let { text, colors, ...rest }: Props = $props();

	const drawing = $derived(drawText(text));
</script>

<svg
	width={drawing.width}
	height={TEXT_PIXELS}
	viewBox="0 0 {drawing.width} {TEXT_PIXELS}"
	shape-rendering="crispEdges"
	aria-hidden="true"
	{...rest}
>
	<path fill="#1a0f1e" d={drawing.outline} />
	<path fill={colors.light} d={drawing.light} />
	<path fill={colors.main} d={drawing.main} />
	<path fill={colors.dark} d={drawing.dark} />
</svg>

<script lang="ts">
	import crash from '#lib/assets/pixel/crash.svg';
	import sparkle from '#lib/assets/pixel/sparkle.svg';
	import { settings } from '#lib/game/settings.ts';
	import type { Snippet } from 'svelte';
	import { CELL_PIXELS, drawSnake } from './draw-snake.ts';
	import { itemSprites } from './item-sprites.ts';
	import type { LiveMatch, Popup } from './live-match.svelte.ts';
	import PixelText from './PixelText.svelte';
	import { gold, ice, snakeLooks } from './snake-looks.ts';

	let { live, children }: { live: LiveMatch; children?: Snippet } = $props();

	const SIZE = settings.boardSize * CELL_PIXELS;
	const POINTS_WIDTH = 23;
	const POINTS_ABOVE = 14;

	const middle = ({ cell }: Popup) => ({
		x: (cell.x + 0.5) * CELL_PIXELS,
		y: (cell.y + 0.5) * CELL_PIXELS
	});
	const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
</script>

<div class="board" style:--cells={settings.boardSize}>
	<svg viewBox="0 0 {SIZE} {SIZE}" shape-rendering="crispEdges" role="img" aria-label="Board">
		{#if live.view}
			{#each live.view.items as { kind, cell } (`${cell.x},${cell.y}`)}
				<image
					class={kind}
					href={itemSprites[kind]}
					x={cell.x * CELL_PIXELS}
					y={cell.y * CELL_PIXELS}
					width={CELL_PIXELS}
					height={CELL_PIXELS}
				/>
			{/each}

			{#each live.view.snakes as { playerId, cells }, player (playerId)}
				{#each drawSnake(cells, live.meals[player], snakeLooks[player]) as { fill, path }, i (i)}
					<path {fill} d={path} />
				{/each}
			{/each}

			{#each live.popups as popup (popup.id)}
				{const { x, y } = $derived(middle(popup))}
				{const remove = () => live.remove(popup.id)}
				{#if popup.kind === 'eaten'}
					<image class="flash" href={sparkle} x={x - 6.5} y={y - 6.5} width="13" height="13" />
					<g class="rise" data-testid="popup" onanimationend={remove}>
						<PixelText
							text="+{settings.pointsPerApple}"
							colors={snakeLooks[popup.player]}
							x={clamp(x - POINTS_WIDTH / 2, 0, SIZE - POINTS_WIDTH)}
							y={clamp(y - POINTS_ABOVE, POINTS_ABOVE, SIZE)}
						/>
					</g>
				{:else if popup.kind === 'crashed'}
					<image
						class="flash"
						href={crash}
						x={x - 10}
						y={y - 10}
						width="20"
						height="20"
						onanimationend={remove}
					/>
				{:else}
					<g class="flash long" onanimationend={remove}>
						<PixelText text="GO!" colors={gold} x="35%" y="35%" width="30%" height="30%" />
					</g>
				{/if}
			{/each}

			{#if live.view.countdown > 0}
				<PixelText
					text={String(live.view.countdown)}
					colors={ice}
					x="35%"
					y="35%"
					width="30%"
					height="30%"
				/>
			{/if}
		{/if}
	</svg>
	{@render children?.()}
</div>

<style>
	.board {
		position: relative;
		height: 100%;
		aspect-ratio: 1;
		border: 3px solid var(--cyan);
		background:
			repeating-linear-gradient(90deg, #2a86ad38 0 1px, #0000 1px calc(100% / var(--cells))),
			repeating-linear-gradient(#2a86ad38 0 1px, #0000 1px calc(100% / var(--cells))), #04101cb8;
		box-shadow:
			0 0 26px #3be8ff66,
			inset 0 0 40px #000a;
	}

	@media (width <= 40rem) {
		.board {
			height: auto;
		}
	}

	svg {
		width: 100%;
		height: 100%;
	}

	.rise {
		animation: rise 0.9s steps(9) forwards;
	}

	.flash {
		animation: flash 0.4s steps(4) forwards;
	}

	.long {
		animation-duration: 0.9s;
	}

	@keyframes rise {
		70% {
			opacity: 1;
		}
		to {
			transform: translateY(-14px);
			opacity: 0;
		}
	}

	@keyframes flash {
		50% {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rise {
			animation-name: flash;
		}
	}
</style>

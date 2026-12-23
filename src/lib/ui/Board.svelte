<script lang="ts">
	import type { MatchView } from '#lib/game/messages.ts';
	import { settings } from '#lib/game/settings.ts';

	let { match }: { match: MatchView | null } = $props();

	const colors = ['#33ff66', '#ffcc33', '#33ccff', '#ff66cc'];
</script>

<svg viewBox="0 0 {settings.boardSize} {settings.boardSize}" role="img" aria-label="Board">
	{#if match}
		{#each match.items as item (`${item.cell.x},${item.cell.y}`)}
			<circle class={item.kind} cx={item.cell.x + 0.5} cy={item.cell.y + 0.5} r="0.4" />
		{/each}
		{#each match.snakes as snake, player (snake.playerId)}
			{#each snake.cells as cell, i (i)}
				<rect
					x={cell.x + 0.05}
					y={cell.y + 0.05}
					width="0.9"
					height="0.9"
					fill={colors[player]}
					opacity={i === 0 ? 1 : 0.7}
				/>
			{/each}
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: min(100%, 75vh);
		background: #000;
		border: 2px solid #33ff66;
	}

	.apple {
		fill: #ff3333;
	}
</style>

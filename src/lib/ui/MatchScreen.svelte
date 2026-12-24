<script lang="ts">
	import crown from '#lib/assets/pixel/crown.svg';
	import { settings } from '#lib/game/settings.ts';
	import type { Snippet } from 'svelte';
	import Board from './Board.svelte';
	import type { LiveMatch } from './live-match.svelte.ts';
	import PixelText from './PixelText.svelte';
	import PlayerCard from './PlayerCard.svelte';
	import { gold, snakeLooks } from './snake-looks.ts';

	type Props = { live: LiveMatch; playerId: string; status: string; children?: Snippet };

	let { live, playerId, status, children }: Props = $props();

	const snakes = $derived(live.view?.snakes ?? []);
	const winner = $derived(snakes.findIndex((snake) => snake.playerId === live.view?.winnerId));
	const result = $derived.by(() => {
		if (live.view?.isCancelled) return 'Everyone left: match cancelled';
		if (winner === -1) return '';
		return snakes[winner].playerId === playerId ? 'You win!' : `${snakes[winner].name} wins!`;
	});
</script>

<div class="match">
	<Board {live}>
		{#if result}
			<div class="result">
				{#if winner !== -1}
					<img class="crown" src={crown} alt="" />
					<img class="portrait" src={snakeLooks[winner].portrait} alt="" />
				{/if}
				<h1 data-testid="result">{result}</h1>
				<div class="bonuses">
					{#each snakes.slice(1), i (i)}
						{#if winner !== -1}
							<PixelText text="+{settings.pointsPerOpponent}" colors={gold} />
						{/if}
					{/each}
				</div>
			</div>
		{/if}
	</Board>

	<section>
		<h2>First to {settings.applesToWin} apples</h2>
		<ul data-testid="scores">
			{#each snakes as snake, player (snake.playerId)}
				<PlayerCard {snake} look={snakeLooks[player]} isMe={snake.playerId === playerId} />
			{/each}
		</ul>
		<p role="status">{status}</p>
		{@render children?.()}
	</section>
</div>

<style>
	.match {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 1rem;
		height: 100%;
	}

	section {
		display: grid;
		align-content: start;
		gap: 0.5rem;
		min-width: 0;
		overflow-y: auto;
	}

	h2 {
		font-size: 1.25rem;
	}

	p {
		font-size: 0.9375rem;
	}

	ul {
		display: grid;
		gap: 0.375rem;
	}

	@media (width <= 40rem) {
		.match {
			grid-template-columns: 1fr;
			height: auto;
		}
	}

	.result {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 0.25rem;
		padding: 1rem;
		background: #04101cd0;
		text-align: center;

		h1 {
			color: var(--gold);
			font-size: 3rem;
		}
	}

	.crown {
		width: 5.625rem;
		filter: drop-shadow(0 0 1.125rem var(--gold));
	}

	.portrait {
		width: 13.75rem;
	}

	.bonuses {
		display: flex;
		gap: 0.75rem;

		:global(svg) {
			width: 5.5rem;
			height: auto;
		}
	}
</style>

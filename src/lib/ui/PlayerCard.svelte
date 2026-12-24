<script lang="ts">
	import apple from '#lib/assets/pixel/apple.svg';
	import type { MatchView } from '#lib/game/messages.ts';
	import { settings } from '#lib/game/settings.ts';
	import type { SnakeLook } from './snake-looks.ts';

	type Props = { snake: MatchView['snakes'][number]; look: SnakeLook; isMe: boolean };

	let { snake, look, isMe }: Props = $props();

	const notes = { playing: '', crashed: 'crash', away: 'away', forfeited: 'forfeit' };
	const details = $derived([isMe ? 'you' : '', notes[snake.state]].filter(Boolean).join(', '));
	const apples = $derived(Math.max(settings.applesToWin, snake.apples));
</script>

<li style:--color={look.text}>
	<img class="portrait" src={look.portrait} alt="" />
	<div>
		<p>
			<strong>{snake.name}</strong>
			{#if details}<span>({details})</span>{/if}
		</p>
		{#key snake.points}
			<strong class={['points', snake.points > 0 && 'bump']} aria-label="{snake.points} points">
				{snake.points}
			</strong>
		{/key}
		<div class="apples" role="img" aria-label="{snake.apples} of {settings.applesToWin} apples">
			{#each { length: apples }, i}
				<img class={{ missing: i >= snake.apples }} src={apple} alt="" />
			{/each}
		</div>
	</div>
</li>

<style>
	li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.375rem 0.625rem;
		border: 0.125rem solid var(--color);
		border-radius: 0.625rem;
		background: #04101cb0;
		box-shadow: 0 0 1.125rem rgb(from var(--color) r g b / 0.2);
	}

	.portrait {
		flex: none;
		width: 3.25rem;
		height: 3.25rem;
	}

	li > div {
		flex: 1;
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: baseline;
		gap: 0.25rem 0.5rem;
		min-width: 0;
	}

	p {
		overflow: hidden;
		font-size: 0.8125rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	strong {
		color: var(--color);
		font-size: 1rem;
		font-weight: 800;
	}

	.points {
		font-size: 1.25rem;
		line-height: 1;
		text-shadow: 0 0 0.875rem rgb(from var(--color) r g b / 0.6);
	}

	.bump {
		animation: bump 0.4s steps(6);
	}

	.apples {
		grid-column: 1 / -1;
		display: flex;

		img {
			flex: 0 1 1.375rem;
			min-width: 0;
		}
	}

	.missing {
		filter: grayscale(1) brightness(0.7) opacity(0.4);
	}

	@keyframes bump {
		from {
			transform: scale(1.5);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bump {
			animation: none;
		}
	}
</style>

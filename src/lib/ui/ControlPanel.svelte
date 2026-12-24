<script lang="ts">
	import center from '#lib/assets/pixel/joystick.svg';
	import down from '#lib/assets/pixel/joystick-down.svg';
	import left from '#lib/assets/pixel/joystick-left.svg';
	import right from '#lib/assets/pixel/joystick-right.svg';
	import up from '#lib/assets/pixel/joystick-up.svg';
	import type { Direction } from '#lib/game/match.ts';
	import { directionOfKey } from './keys.ts';
	import RoundButton, { type Action } from './RoundButton.svelte';

	const BUTTONS = 6;

	let { actions }: { actions: Action[] } = $props();

	const joystick: Record<Direction, string> = { up, down, left, right };

	let held = $state<Direction>();

	function onkeydown({ code }: KeyboardEvent) {
		held = directionOfKey(code) ?? held;
	}

	function onkeyup({ code }: KeyboardEvent) {
		if (directionOfKey(code) === held) held = undefined;
	}
</script>

<svelte:window {onkeydown} {onkeyup} onblur={() => (held = undefined)} />

<footer>
	<div class="surface">
		<img class="joystick" src={held ? joystick[held] : center} alt="" />
		<div class="buttons">
			{#each { length: BUTTONS }, i (i)}
				<RoundButton action={actions[i]} />
			{/each}
		</div>
	</div>
	<div class="lip"></div>
</footer>

<style>
	footer {
		--overhang: 1.5rem;

		position: relative;
		z-index: 1;
		margin-inline: calc(-1 * var(--overhang));
	}

	.surface {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.4375rem calc(var(--overhang) + 1.75rem) 0.5625rem;

		filter: drop-shadow(-0.1875rem 0 0 var(--outline)) drop-shadow(0.1875rem 0 0 var(--outline));

		/* Wider at the bottom, so the panel comes towards the player.
		   At the top, the orange side continues the side of the cabinet. */
		&::before,
		&::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: -1;
			clip-path: polygon(
				calc(var(--overhang) + var(--side)) 0,
				calc(100% - var(--overhang) - var(--side)) 0,
				calc(100% - var(--side)) 100%,
				var(--side) 100%
			);
		}

		&::before {
			--side: 0rem;

			background: var(--trim);
		}

		&::after {
			--side: 0.375rem;

			background:
				linear-gradient(#0b102088, #0b102000 1.25rem),
				radial-gradient(#4a609a 1px, #0000 1.5px) 0 0 / 0.75rem 0.75rem,
				linear-gradient(#26345c, #3b4f82);
		}
	}

	.lip {
		height: 0.875rem;
		border-radius: 0 0 0.375rem 0.375rem;
		background: linear-gradient(
			#ff9a5a 0 0.1875rem,
			var(--trim) 0.1875rem 0.625rem,
			#a82a00 0.625rem
		);
		box-shadow: 0 0 0 0.1875rem var(--outline);
	}

	.joystick {
		width: 5.5rem;
	}

	.buttons {
		--button-size: 2.75rem;

		display: grid;
		/* As high with one row of names as with two, so the panel never moves. */
		grid-auto-rows: 1fr;
		grid-template-columns: repeat(3, 5.75rem);
		gap: 0.125rem 0.25rem;
	}

	@media (width <= 40rem) {
		footer {
			--overhang: 0rem;
		}

		.surface {
			padding: 1rem 0.75rem;
		}

		.joystick {
			width: 3.75rem;
		}

		.buttons {
			flex: 1;
			grid-template-columns: repeat(3, 1fr);
			row-gap: 0.5rem;
		}
	}
</style>

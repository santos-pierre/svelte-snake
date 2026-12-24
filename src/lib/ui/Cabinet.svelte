<script lang="ts">
	import room from '#lib/assets/pixel/arcade-room.svg';
	import logo from '#lib/assets/pixel/logo.svg';
	import portrait from '#lib/assets/pixel/portrait-green.svg';
	import signArcade from '#lib/assets/pixel/sign-arcade.svg';
	import signInsertCoin from '#lib/assets/pixel/sign-insert-coin.svg';
	import title from '#lib/assets/pixel/title.svg';
	import type { Snippet } from 'svelte';
	import CoinDoor from './CoinDoor.svelte';
	import ControlPanel from './ControlPanel.svelte';
	import type { Action } from './RoundButton.svelte';
	import { tubeShape } from './tube-shape.ts';

	type Props = {
		/** What the television shows. */
		children: Snippet;
		/** The round buttons, six at most. */
		actions: Action[];
	};

	let { children, actions }: Props = $props();

	const REFLECTION =
		'M.03.008Q.5-.008.97.008.988.01.992.04 1.008.5.992.96.988.99.97.992.5 1.008.03.992.012.99.008.96-.008.5.008.04.012.01.03.008Z';
</script>

<svg class="shape" aria-hidden="true">
	<linearGradient id="reflection" x2="1" y2="1">
		<stop offset="0" stop-color="#fff" />
		<stop offset=".22" stop-color="#ff72b8" stop-opacity=".5" />
		<stop offset=".45" stop-color="#3be8ff" stop-opacity="0" />
		<stop offset=".8" stop-color="#3be8ff" stop-opacity="0" />
		<stop offset="1" stop-color="#3be8ff" stop-opacity=".6" />
	</linearGradient>
</svg>

<div class="room" style:background-image="url({room})" style:--tube={tubeShape}>
	<img class="sign left" src={signInsertCoin} alt="" />
	<img class="sign right" src={signArcade} alt="" />

	<div class="machine">
		<div class="cabinet">
			<header>
				<img class="logo" src={logo} alt="" />
				<img class="title" src={title} alt="Svelte Snake" />
				<img class="portrait" src={portrait} alt="" />
			</header>

			<main>
				<div class="rim">
					<div class="screen">
						<div class="content">{@render children()}</div>
						<div class="glass" aria-hidden="true">
							<div class="lines"></div>
							<div class="light"></div>
							<div class="curve"></div>
							<svg viewBox="0 0 1 1" preserveAspectRatio="none">
								<path d={REFLECTION} />
							</svg>
						</div>
					</div>
				</div>
			</main>
		</div>

		<ControlPanel {actions} />

		<div class="base">
			<div class="details">
				<img class="logo" src={logo} alt="" />
				<CoinDoor />
				<img class="portrait" src={portrait} alt="" />
			</div>
		</div>
	</div>
</div>

<style>
	.shape {
		position: absolute;
		width: 0;
		height: 0;
	}

	.room {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: end;
		min-height: 100dvh;
		padding: 0.5rem 2.25rem 0.75rem;
		overflow: hidden;
		background: #3a1c60 center top / cover no-repeat;
		image-rendering: pixelated;
		-webkit-user-select: none;
		user-select: none;

		/* Images can be dragged even when they cannot be selected. */
		:global(img) {
			pointer-events: none;
		}
	}

	/* The same size on every page: only the television changes. */
	.machine {
		display: flex;
		flex-direction: column;
		width: 50rem;
		height: 55rem;
	}

	.cabinet {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		position: relative;
		overflow: hidden;
		border: 0.375rem solid var(--trim);
		border-top-color: #ff7a3d;
		border-bottom: 0;
		border-radius: 0.75rem 0.75rem 0 0;
		background: #16213a;
		box-shadow:
			0 0 0 0.1875rem var(--outline),
			0 0 5rem #ff5a1f55;
	}

	.base {
		height: 9rem;
		margin-inline: 0.75rem;
		border: solid var(--trim);
		border-width: 0 0.375rem;
		background:
			linear-gradient(#05070fcc, #05070f00 2.5rem),
			linear-gradient(#0000 calc(100% - 0.75rem), var(--outline) 0),
			linear-gradient(
				115deg,
				#0000 4rem,
				var(--trim) 4rem 5rem,
				#ff8a1c 5rem 5.75rem,
				var(--gold) 5.75rem 6.25rem,
				#0000 6.25rem
			),
			linear-gradient(
				-115deg,
				#0000 4rem,
				var(--trim) 4rem 5rem,
				#ff8a1c 5rem 5.75rem,
				var(--gold) 5.75rem 6.25rem,
				#0000 6.25rem
			),
			#1a2442;
		box-shadow:
			0 0 0 0.1875rem var(--outline),
			0 0.625rem 0 0.1875rem #0b102066;
	}

	.details {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 5rem;
		height: 100%;
		padding-block: 0.5rem 0.75rem;

		.logo {
			width: 3.5rem;
		}

		.portrait {
			align-self: center;
		}
	}

	.sign {
		position: absolute;
		top: 1.5rem;
		filter: drop-shadow(0 0 1rem #ffab24aa);

		&.left {
			left: 6%;
			width: 9.25rem;
		}

		&.right {
			right: 6%;
			width: 9.75rem;
		}
	}

	header {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 1.25rem;
		height: 4.5rem;
		overflow: hidden;
		border-bottom: 0.25rem solid var(--outline);
		background: linear-gradient(
			#f23a00 0 24%,
			#ff5a1f 24% 46%,
			#ff7a1c 46% 66%,
			#ff9a24 66% 84%,
			#ffc33a 84%
		);
		box-shadow: 0 0 3.75rem rgb(255 122 28 / 0.55);
	}

	.logo {
		width: 3rem;
	}

	.title {
		width: 22.75rem;
		min-width: 0;
	}

	.portrait {
		align-self: flex-start;
		width: 5.5rem;
	}

	main {
		flex: 1;
		display: grid;
		min-height: 0;
		padding: 0.375rem;
		background: linear-gradient(#0a0f1f, #05070f 30%, #111a30);
	}

	.rim,
	.screen {
		clip-path: var(--tube);
	}

	.rim {
		display: grid;
		padding: 0.1875rem;
		background: linear-gradient(150deg, #bfefff, #2f7ea0 14%, #0c2c40 45%, #0a2030 70%, #3f7f98);
	}

	.screen {
		position: relative;
		background:
			repeating-linear-gradient(90deg, #1b5a7a40 0 2px, #0000 2px 2rem),
			repeating-linear-gradient(#1b5a7a40 0 2px, #0000 2px 2rem),
			radial-gradient(ellipse at 50% 40%, #0f4462, #082338 62%, #04101c);
	}

	.content {
		position: absolute;
		inset: 0;
		padding: 1.125rem 1.5rem;
		overflow-y: auto;
		scrollbar-color: var(--line) transparent;
	}

	.glass {
		pointer-events: none;

		&,
		div {
			position: absolute;
			inset: 0;
		}

		.lines {
			background: repeating-linear-gradient(#0000 0 2px, #00000030 2px 4px);
		}

		/* Sizes in rem, so the light looks the same on every screen. */
		.light {
			background:
				radial-gradient(60% 9rem at 50% 100%, #ff7a3d2e, #ff7a3d00),
				linear-gradient(
					115deg,
					#fff0 5rem,
					#ffffff14 5.25rem 11rem,
					#fff0 11.25rem 12.5rem,
					#ffffff0d 12.75rem 15rem,
					#fff0 15.25rem
				);
			mask: linear-gradient(115deg, #000, #0000 24rem), linear-gradient(#0000 60%, #000);
		}

		.curve {
			background: radial-gradient(ellipse 74% 74%, #0000 74%, #00060c88);
		}

		svg {
			position: absolute;
			inset: 0.4375rem;
			width: calc(100% - 0.875rem);
			height: calc(100% - 0.875rem);
			filter: blur(1.5px);
			opacity: 0.55;
		}

		path {
			fill: none;
			stroke: url('#reflection');
			stroke-width: 3px;
			vector-effect: non-scaling-stroke;
		}
	}

	/* Too narrow to show the wall beside the machine. */
	@media (max-aspect-ratio: 3/2) {
		.sign {
			display: none;
		}
	}

	@media (width <= 40rem) {
		.room {
			padding-inline: 0.5rem;
		}

		.machine {
			width: 100%;
			height: auto;
			min-height: calc(100dvh - 1.25rem);
		}

		.content {
			position: static;
			padding: 1.25rem 1rem;
		}

		header .portrait,
		.details > img {
			display: none;
		}

		header {
			height: 3.5rem;
			gap: 0.75rem;
		}

		header .logo {
			width: 1.75rem;
		}

		.title {
			width: 14.25rem;
		}
	}
</style>

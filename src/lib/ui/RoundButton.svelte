<script lang="ts" module>
	export type ButtonColor = 'green' | 'yellow' | 'blue' | 'orange' | 'pink' | 'white';

	export type Action = { label: string; color: ButtonColor } & (
		| { href: string }
		/** The form action to send. */
		| { post: string }
		| { onclick: () => void; isDisabled?: boolean }
	);
</script>

<script lang="ts">
	/** Without an action, the button is only an unlit part of the panel. */
	let { action }: { action?: Action } = $props();

	const id = $props.id();
</script>

{#snippet drawing()}
	<svg viewBox="0 0 26 24" shape-rendering="crispEdges" aria-hidden="true">
		<clipPath id="{id}-hole">
			<path d="M0 0h26v14h-26zM3 14h20v3h-20zM4 17h18v2h-18zM6 19h14v1h-14zM8 20h10v1h-10z" />
		</clipPath>
		<path
			fill="#0b1020"
			d="M9 6h8v1h-8zM6 7h1v1h-1zM19 7h1v1h-1zM4 8h1v1h-1zM8 8h10v13h-10zM21 8h1v1h-1zM3 9h1v1h-1zM6 9h2v11h-2zM18 9h2v11h-2zM22 9h1v1h-1zM2 10h1v1h-1zM5 10h1v9h-1zM20 10h1v9h-1zM23 10h1v1h-1zM1 11h1v2h-1zM4 11h1v8h-1zM21 11h1v8h-1zM24 11h1v2h-1zM3 12h1v5h-1zM22 12h1v5h-1zM0 13h1v4h-1zM25 13h1v4h-1zM1 16h1v3h-1zM24 16h1v3h-1zM2 18h1v2h-1zM23 18h1v2h-1zM3 19h1v2h-1zM22 19h1v2h-1zM4 20h2v2h-2zM20 20h2v2h-2zM6 21h2v2h-2zM18 21h2v2h-2zM8 22h10v1h-10zM9 23h8v1h-8z"
		/>
		<path
			fill="#3d4f7c"
			d="M7 7h12v1h-12zM5 8h3v1h-3zM18 8h3v1h-3zM4 9h2v1h-2zM20 9h2v1h-2zM3 10h2v1h-2zM21 10h2v1h-2zM2 11h2v1h-2zM22 11h2v1h-2zM2 12h1v6h-1zM23 12h1v6h-1zM1 13h1v3h-1zM24 13h1v3h-1zM3 17h1v2h-1zM22 17h1v2h-1zM4 19h2v1h-2zM20 19h2v1h-2zM6 20h2v1h-2zM18 20h2v1h-2zM8 21h10v1h-10z"
		/>
		<g clip-path="url(#{id}-hole)">
			<g class="cap">
				<path
					fill="var(--side)"
					d="M4 11h1v5h-1zM21 11h1v5h-1zM5 12h1v5h-1zM20 12h1v5h-1zM6 13h1v5h-1zM19 13h1v5h-1zM7 14h2v5h-2zM17 14h2v5h-2zM9 15h8v5h-8z"
				/>
				<path
					fill="var(--top)"
					d="M9 3h8v1h-8zM7 4h3v1h-3zM15 4h4v1h-4zM6 5h1v1h-1zM11 5h4v1h-4zM18 5h2v1h-2zM5 6h1v2h-1zM12 6h6v8h-6zM19 6h2v6h-2zM4 7h1v4h-1zM9 7h3v8h-3zM18 7h1v7h-1zM21 7h1v4h-1zM6 8h3v5h-3zM5 9h1v3h-1zM19 12h1v1h-1zM7 13h2v1h-2zM12 14h5v1h-5z"
				/>
				<path
					fill="var(--light)"
					d="M10 4h5v1h-5zM7 5h4v1h-4zM15 5h3v1h-3zM6 6h2v1h-2zM18 6h1v1h-1zM6 7h1v1h-1zM5 8h1v1h-1z"
				/>
				<path fill="var(--shine)" d="M8 6h4v1h-4zM7 7h2v1h-2z" />
			</g>
		</g>
	</svg>
{/snippet}

{#snippet face(label: string)}
	{@render drawing()}
	<span>{label}</span>
{/snippet}

{#if !action}
	<div class="round">{@render drawing()}</div>
{:else if 'href' in action}
	<a class={['round', action.color]} href={action.href}>{@render face(action.label)}</a>
{:else if 'post' in action}
	<form method="POST" action={action.post}>
		<button class={['round', action.color]}>{@render face(action.label)}</button>
	</form>
{:else}
	<button
		type="button"
		class={['round', !action.isDisabled && action.color]}
		disabled={action.isDisabled}
		onclick={action.onclick}
	>
		{@render face(action.label)}
	</button>
{/if}

<style>
	.round {
		--side: #1c2745;
		--top: #33426b;
		--light: #40517f;
		--shine: #5a6d9e;

		display: grid;
		justify-items: center;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: #fff;
		font-size: 0.8125rem;
		font-weight: 700;
		line-height: 1.25;
		text-align: center;
		text-decoration: none;
		white-space: nowrap;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	.green {
		--side: #1f6b2c;
		--top: #5fd13a;
		--light: #a8f05a;
	}

	.yellow {
		--side: #a8690c;
		--top: #ffc93a;
		--light: #fff08a;
	}

	.blue {
		--side: #1a5c9c;
		--top: #4cc4ff;
		--light: #b0ecff;
	}

	.orange {
		--side: #a82a00;
		--top: #ff6a2b;
		--light: #ffb48a;
	}

	.pink {
		--side: #96246a;
		--top: #ff72b8;
		--light: #ffc0de;
	}

	.white {
		--side: #7f8fb0;
		--top: #e6eefc;
		--light: #fff;
	}

	svg {
		width: var(--button-size);
		height: auto;
	}

	.round:disabled {
		color: #a9b6d6;
		cursor: not-allowed;
	}

	.green,
	.yellow,
	.blue,
	.orange,
	.pink,
	.white {
		--shine: #fff;

		cursor: pointer;

		svg {
			filter: drop-shadow(0 0 7px rgb(from var(--top) r g b / 0.55));
		}

		.cap {
			transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5);
		}

		&:hover {
			svg {
				filter: brightness(1.15) drop-shadow(0 0 10px var(--top));
			}

			.cap {
				transform: translateY(-1px);
			}
		}

		&:active .cap {
			transform: translateY(4px);
			transition-duration: 34ms;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.round .cap {
			transition: none;
		}
	}
</style>

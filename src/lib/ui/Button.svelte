<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let { children, ...rest }: HTMLButtonAttributes = $props();
</script>

<!-- Three layers, from https://www.joshwcomeau.com/animation/3d-button/ -->
<button {...rest}>
	<span class="shadow"></span>
	<span class="edge"></span>
	<span class="front">{@render children?.()}</span>
</button>

<style>
	button {
		--front: #5865f2;
		--edge: #2b338f;

		position: relative;
		display: inline-block;
		padding: 0;
		border: none;
		background: transparent;
		color: #fff;
		font-weight: 800;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
		transition: filter 250ms;
	}

	.shadow,
	.edge {
		position: absolute;
		inset: 0;
		border-radius: 0.75rem;
	}

	.shadow {
		background: rgb(0 0 0 / 0.45);
		transform: translateY(0.125rem);
	}

	.edge {
		background: linear-gradient(
			to left,
			color-mix(in srgb, var(--edge), #000 45%),
			var(--edge) 8% 92%,
			color-mix(in srgb, var(--edge), #000 45%)
		);
	}

	.front {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		padding: 0.625rem 1.5rem;
		border-radius: 0.75rem;
		background: var(--front);
		font-size: 1.125rem;
		transform: translateY(-0.25rem);
	}

	.shadow,
	.front {
		will-change: transform;
		transition: transform 600ms cubic-bezier(0.3, 0.7, 0.4, 1);
	}

	button:disabled {
		cursor: not-allowed;
		filter: grayscale(1) brightness(0.75);
	}

	button:not(:disabled) {
		&:hover {
			filter: brightness(110%);

			.front {
				transform: translateY(-0.375rem);
				transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5);
			}

			.shadow {
				transform: translateY(0.25rem);
				transition: transform 250ms cubic-bezier(0.3, 0.7, 0.4, 1.5);
			}
		}

		&:active {
			.front {
				transform: translateY(-0.125rem);
				transition: transform 34ms;
			}

			.shadow {
				transform: translateY(0.0625rem);
				transition: transform 34ms;
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		button .shadow,
		button .front {
			transition: none !important;
		}
	}
</style>

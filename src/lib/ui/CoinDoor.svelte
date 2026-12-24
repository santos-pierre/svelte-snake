<script lang="ts">
	import coin from '#lib/assets/pixel/coin.svg';
	import door from '#lib/assets/pixel/coin-door.svg';
</script>

<div class="door" aria-hidden="true">
	<img src={door} alt="" />
	<div class="flash"></div>
	<div class="coin" style:background-image={`url("${coin}")`}></div>
</div>

<style>
	/* The drawings are shown at twice their size. */
	.door {
		position: relative;
		width: 14.5rem;
		height: 7.75rem;
	}

	img {
		width: 100%;
	}

	.coin {
		position: absolute;
		top: 3rem;
		left: -3rem;
		width: 2.125rem;
		height: 2.125rem;
		background-size: 12.75rem 2.125rem;
		animation:
			spin 0.9s steps(6) infinite,
			insert 7.2s steps(18) infinite;
	}

	.flash {
		position: absolute;
		top: 2.875rem;
		left: 3.125rem;
		width: 2.5rem;
		height: 2.5rem;
		background: #ffd23f;
		mix-blend-mode: overlay;
		box-shadow: 0 0 1.5rem 0.375rem var(--gold);
		opacity: 0;
		animation: flash 7.2s steps(1) infinite;
	}

	@keyframes spin {
		to {
			background-position-x: -12.75rem;
		}
	}

	@keyframes insert {
		0%,
		62% {
			transform: none;
			opacity: 1;
		}
		74% {
			transform: translate(6.3125rem, 0);
			opacity: 1;
		}
		75%,
		99% {
			transform: translate(6.3125rem, 0);
			opacity: 0;
		}
	}

	@keyframes flash {
		75%,
		81% {
			opacity: 1;
		}
		78%,
		84% {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.coin,
		.flash {
			animation: none;
		}
	}
</style>

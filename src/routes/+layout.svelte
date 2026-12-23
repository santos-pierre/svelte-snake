<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<style>
	:global(body) {
		margin: 0;
		background: #000;
		color: #33ff66;
		font-family: monospace;
		font-size: 1.25rem;
	}

	:global(main) {
		display: grid;
		justify-items: center;
		padding: 1rem;
	}

	:global(a) {
		color: inherit;
	}

	:global(button) {
		font: inherit;
	}
</style>

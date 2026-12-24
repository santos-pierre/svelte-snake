<script lang="ts">
	import '@fontsource-variable/jetbrains-mono';
	import '#lib/ui/styles/reset.css';
	import '#lib/ui/styles/global.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<script lang="ts">
	import crown from '#lib/assets/pixel/crown.svg';
	import Cabinet from '#lib/ui/Cabinet.svelte';
	import type { Action } from '#lib/ui/RoundButton.svelte';
	import Scoreboard from '#lib/ui/Scoreboard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const actions = $derived<Action[]>([
		data.playerId
			? { label: 'Home', color: 'orange', href: '/' }
			: { label: 'Log in', color: 'blue', href: '/login' }
	]);
</script>

<svelte:head>
	<title>Scoreboard - Svelte Snake</title>
</svelte:head>

<Cabinet {actions}>
	<div class="page">
		<h1><img src={crown} alt="" /> Scoreboard</h1>
		<Scoreboard rows={data.scoreboard} playerId={data.playerId} />
	</div>
</Cabinet>

<style>
	.page {
		padding: 0.5rem;
	}

	h1 {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 0.75rem;
		color: var(--gold);
	}

	img {
		width: 2.8125rem;
	}
</style>

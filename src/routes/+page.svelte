<script lang="ts">
	import portrait from '#lib/assets/pixel/portrait-green.svg';
	import Cabinet from '#lib/ui/Cabinet.svelte';
	import type { Action } from '#lib/ui/RoundButton.svelte';
	import Scoreboard from '#lib/ui/Scoreboard.svelte';
	import type { PageProps } from './$types';

	const TOP = 5;

	let { data }: PageProps = $props();

	const rank = $derived(data.scoreboard?.findIndex((row) => row.id === data.player.id) ?? -1);
	const mine = $derived(data.scoreboard?.[rank]);

	const actions: Action[] = [
		{ label: 'Create room', color: 'orange', post: '/?/createRoom' },
		{ label: 'Practice', color: 'green', href: '/play' },
		{ label: 'Scoreboard', color: 'yellow', href: '/scoreboard' },
		{ label: 'Log out', color: 'white', post: '/logout' }
	];
</script>

<svelte:head>
	<title>Svelte Snake</title>
</svelte:head>

<Cabinet {actions}>
	<div class="columns">
		<section>
			<h1>Hello <span data-testid="player">{data.player.name}</span></h1>
			<img src={portrait} alt="" />
			{#if mine}
				<p>
					<strong>{mine.points.toLocaleString('en')} points</strong>
					Rank {rank + 1}, {mine.wins}
					{mine.wins === 1 ? 'win' : 'wins'} in {mine.matches}
					{mine.matches === 1 ? 'match' : 'matches'}
				</p>
			{:else}
				<p>Play a match with friends to earn points</p>
			{/if}
		</section>

		<section class="top">
			<h2>Top {TOP}</h2>
			<Scoreboard
				rows={data.scoreboard && data.scoreboard.slice(0, TOP)}
				playerId={data.player.id}
				isShort
			/>
		</section>
	</div>
</Cabinet>

<style>
	.columns {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem 2.75rem;
		padding: 0.75rem;
	}

	section {
		flex: 1 1 16rem;
		display: grid;
		align-content: start;
		gap: 1rem;
		min-width: 0;
	}

	.top {
		flex-grow: 1.4;
	}

	h1 {
		overflow-wrap: anywhere;
	}

	h2 {
		color: var(--gold);
	}

	img {
		width: 13.75rem;
		filter: drop-shadow(0 0 1.25rem #6be04a77);
	}

	strong {
		display: block;
		color: var(--gold);
		font-size: 1.75rem;
		font-weight: 800;
		text-shadow: 0 0 0.875rem #ffd23f99;
	}
</style>

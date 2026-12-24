<script lang="ts">
	import discord from '#lib/assets/discord.svg';
	import apple from '#lib/assets/pixel/apple.svg';
	import bolt from '#lib/assets/pixel/bolt.svg';
	import ghost from '#lib/assets/pixel/ghost.svg';
	import shield from '#lib/assets/pixel/shield.svg';
	import snake from '#lib/assets/pixel/snake-s.svg';
	import { settings } from '#lib/game/settings.ts';
	import Button from '#lib/ui/Button.svelte';
	import Cabinet from '#lib/ui/Cabinet.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const decorations = [
		{ image: apple, width: 48, left: 9, top: 12 },
		{ image: shield, width: 36, left: 13, top: 47 },
		{ image: bolt, width: 36, left: 82, top: 20 },
		{ image: apple, width: 48, left: 74, top: 34 },
		{ image: ghost, width: 36, left: 85, top: 52 }
	];
</script>

<svelte:head>
	<title>Log in - Svelte Snake</title>
</svelte:head>

<Cabinet actions={[{ label: 'Scoreboard', color: 'yellow', href: '/scoreboard' }]}>
	{#each decorations as { image, width, left, top }, i (i)}
		<img
			class="decoration"
			src={image}
			alt=""
			style:width="{width / 16}rem"
			style:left="{left}%"
			style:top="{top}%"
		/>
	{/each}

	<div class="page">
		<img class="snake" src={snake} alt="" />
		<h1>Eat {settings.applesToWin} apples before your friends</h1>
		{#if form?.unavailable}
			<p role="alert">Login is not available right now. Try again in a minute.</p>
		{:else if data.failed}
			<p role="alert">The login did not finish. Try again.</p>
		{:else}
			<p>{settings.minPlayers} to {settings.maxPlayers} players on one board</p>
		{/if}
		<form method="POST">
			<Button><img src={discord} alt="" />Log in with Discord</Button>
		</form>
	</div>
</Cabinet>

<style>
	.page {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		min-height: 100%;
		gap: 0.5rem;
		text-align: center;
	}

	.snake {
		width: 16rem;
		margin-bottom: 0.5rem;
		filter: drop-shadow(0 0 1.375rem #6be04a88);
	}

	.decoration {
		position: absolute;
	}

	h1 {
		font-size: 1.75rem;
	}

	form {
		margin-top: 0.75rem;

		img {
			width: 1.75rem;
		}
	}

	p {
		color: var(--dim);
	}

	[role='alert'] {
		color: var(--gold);
	}

	@media (width <= 40rem) {
		.snake {
			width: 12rem;
		}

		.decoration {
			display: none;
		}
	}
</style>

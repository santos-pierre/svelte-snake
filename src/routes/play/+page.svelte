<script lang="ts">
	import type { MatchView } from '#lib/game/messages.ts';
	import { settings } from '#lib/game/settings.ts';
	import Board from '#lib/ui/Board.svelte';
	import { Connection } from '#lib/ui/connection.svelte.ts';
	import { readDirection } from '#lib/ui/keys.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const connection = new Connection();
	let match = $state.raw<MatchView | null>(null);

	const snake = $derived(match?.snakes[0]);
	const status = $derived.by(() => {
		if (!connection.isOpen) return 'Connecting…';
		if (!match) return 'Press Space to start';
		if (match.winnerId) return 'You win! Press Space to play again';
		if (snake?.state === 'crashed') return `Crash! Back in ${settings.respawnSeconds} seconds`;
		return 'Arrows, WASD or ZQSD to steer';
	});

	$effect(() =>
		connection.open('', (message) => {
			if (message.type === 'match') match = message.match;
		})
	);

	$effect(() => {
		// A solo match ends with its connection.
		if (!connection.isOpen) match = null;
	});

	function onkeydown(event: KeyboardEvent) {
		const direction = readDirection(event);
		if (direction) connection.send({ type: 'steer', direction });

		if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) {
			event.preventDefault();
			connection.send({ type: 'start' });
		}
	}
</script>

<svelte:head>
	<title>Practice - Svelte Snake</title>
</svelte:head>

<svelte:window {onkeydown} />

<main>
	<p><a href="/">Home</a> · <span data-testid="player">{data.player.name}</span></p>
	<p>Apples: <span data-testid="apples">{snake?.apples ?? 0}</span> / {settings.applesToWin}</p>
	<Board {match} />
	<p role="status">{status}</p>
</main>

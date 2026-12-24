<script lang="ts">
	import { settings } from '#lib/game/settings.ts';
	import Cabinet from '#lib/ui/Cabinet.svelte';
	import { Connection } from '#lib/ui/connection.svelte.ts';
	import { readDirection } from '#lib/ui/keys.ts';
	import { LiveMatch } from '#lib/ui/live-match.svelte.ts';
	import MatchScreen from '#lib/ui/MatchScreen.svelte';
	import type { Action } from '#lib/ui/RoundButton.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const connection = new Connection();
	const live = new LiveMatch();

	const isPlaying = $derived(live.view !== null && live.view.winnerId === null);
	const status = $derived.by(() => {
		if (!connection.isOpen) return 'Connecting…';
		if (!live.view) return 'Press Space to start';
		if (!isPlaying) return 'Press Space to play again';
		if (live.view.snakes[0].state === 'crashed')
			return `Back in ${settings.respawnSeconds} seconds`;
		return 'Arrows, WASD or ZQSD to steer';
	});

	$effect(() =>
		connection.open('', (message) => {
			if (message.type === 'match') live.show(message.match);
		})
	);

	$effect(() => {
		// A solo match ends with its connection.
		if (!connection.isOpen) live.clear();
	});

	const start = () => connection.send({ type: 'start' });

	const actions = $derived<Action[]>([
		{
			label: live.view ? 'Play again' : 'Start',
			color: 'green',
			onclick: start,
			isDisabled: !connection.isOpen || isPlaying
		},
		{ label: 'Leave', color: 'pink', href: '/' }
	]);

	function onkeydown(event: KeyboardEvent) {
		const direction = readDirection(event);
		if (direction) connection.send({ type: 'steer', direction });

		if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) {
			event.preventDefault();
			start();
		}
	}
</script>

<svelte:head>
	<title>Practice - Svelte Snake</title>
</svelte:head>

<svelte:window {onkeydown} />

<Cabinet {actions}>
	<MatchScreen {live} playerId={data.player.id} {status} />
</Cabinet>

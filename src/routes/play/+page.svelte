<script lang="ts">
	import type { ClientMessage, MatchView, ServerMessage } from '#lib/game/messages.ts';
	import { settings } from '#lib/game/settings.ts';
	import Board from '#lib/ui/Board.svelte';
	import { directionOfKey } from '#lib/ui/keys.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let socket: WebSocket | undefined;
	let connection = $state<'connecting' | 'open' | 'closed'>('connecting');
	let match = $state.raw<MatchView | null>(null);

	const snake = $derived(match?.snakes[0]);
	const status = $derived.by(() => {
		if (connection === 'connecting') return 'Connecting…';
		if (connection === 'closed') return 'Disconnected. Reload the page to play.';
		if (!match) return 'Press Space to start';
		if (match.winnerId) return 'You win! Press Space to play again';
		if (snake?.cells.length === 0) return `Crash! Back in ${settings.respawnSeconds} seconds`;
		return 'Arrows, WASD or ZQSD to steer';
	});

	$effect(() => {
		const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
		socket = new WebSocket(`${protocol}//${location.host}/ws`);
		socket.onopen = () => (connection = 'open');
		socket.onclose = () => (connection = 'closed');
		socket.onmessage = (event) => {
			const message: ServerMessage = JSON.parse(event.data);
			if (message.type === 'match') match = message.match;
		};
		return () => socket?.close();
	});

	function send(message: ClientMessage) {
		if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;

		const direction = directionOfKey(event.code);
		if (!direction && event.code !== 'Space') return;

		event.preventDefault();
		if (event.repeat) return;
		send(direction ? { type: 'steer', direction } : { type: 'start' });
	}
</script>

<svelte:head>
	<title>Play - Svelte Snake</title>
</svelte:head>

<svelte:window {onkeydown} />

<main>
	<form method="POST" action="/logout">
		<span data-testid="player">{data.player.name}</span>
		<button>Log out</button>
	</form>
	<p>Apples: <span data-testid="apples">{snake?.apples ?? 0}</span> / {settings.applesToWin}</p>
	<Board {match} />
	<p role="status">{status}</p>
</main>

<style>
	:global(body) {
		margin: 0;
		background: #000;
	}

	main {
		display: grid;
		justify-items: center;
		padding: 1rem;
		color: #33ff66;
		font-family: monospace;
		font-size: 1.25rem;
	}
</style>

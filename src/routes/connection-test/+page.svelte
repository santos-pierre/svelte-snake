<script lang="ts">
	import type { ServerMessage } from '#lib/game/messages.ts';

	const PING_EVERY_MS = 5000;

	let status = $state('connecting');
	let connectedSeconds = $state(0);
	let pongs = $state(0);
	let delayMs = $state<number>();
	let closeReason = $state('');

	$effect(() => {
		const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
		const socket = new WebSocket(`${protocol}//${location.host}/ws`);
		let openedAt = 0;
		let pingTimer: ReturnType<typeof setInterval>;
		let clockTimer: ReturnType<typeof setInterval>;

		const ping = () => socket.send(JSON.stringify({ type: 'ping', sentAt: performance.now() }));

		socket.onopen = () => {
			status = 'connected';
			openedAt = performance.now();
			ping();
			pingTimer = setInterval(ping, PING_EVERY_MS);
			clockTimer = setInterval(() => {
				connectedSeconds = Math.floor((performance.now() - openedAt) / 1000);
			}, 1000);
		};

		socket.onmessage = (event) => {
			const message: ServerMessage = JSON.parse(event.data);
			if (message.type !== 'pong') return;
			pongs += 1;
			delayMs = Math.round(performance.now() - message.sentAt);
		};

		socket.onclose = (event) => {
			status = 'disconnected';
			closeReason = `${event.code} ${event.reason}`;
			clearInterval(pingTimer);
			clearInterval(clockTimer);
		};

		return () => socket.close();
	});
</script>

<svelte:head>
	<title>Connection test</title>
</svelte:head>

<h1>Connection test</h1>
<dl>
	<dt>Status</dt>
	<dd data-testid="status">{status}</dd>
	<dt>Connected for</dt>
	<dd>{Math.floor(connectedSeconds / 60)} min {connectedSeconds % 60} s</dd>
	<dt>Replies received</dt>
	<dd data-testid="pongs">{pongs}</dd>
	<dt>Delay</dt>
	<dd>{delayMs === undefined ? 'waiting' : `${delayMs} ms`}</dd>
	{#if closeReason}
		<dt>Close reason</dt>
		<dd>{closeReason}</dd>
	{/if}
</dl>

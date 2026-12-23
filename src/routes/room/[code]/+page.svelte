<script lang="ts">
	import type { MatchView, RoomView } from '#lib/game/messages.ts';
	import { settings } from '#lib/game/settings.ts';
	import Board from '#lib/ui/Board.svelte';
	import { snakeColors } from '#lib/ui/colors.ts';
	import { Connection } from '#lib/ui/connection.svelte.ts';
	import { readDirection } from '#lib/ui/keys.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const connection = new Connection();
	let room = $state.raw<RoomView | null>(null);
	let match = $state.raw<MatchView | null>(null);
	let isCopied = $state(false);

	const me = $derived(match?.snakes.find((snake) => snake.playerId === data.player.id));
	const isLeader = $derived(room?.leaderId === data.player.id);
	const connected = $derived(room?.members.filter((member) => member.isConnected).length ?? 0);
	const missing = $derived(Math.max(0, settings.minPlayers - connected));

	const status = $derived.by(() => {
		if (connection.refusal) return connection.refusal;
		if (!connection.isOpen || !room) return 'Connecting…';
		if (room.isPlaying && match) {
			if (match.countdown > 0) return `Starts in ${match.countdown}`;
			if (!me || me.state === 'forfeited') return 'You will play the next match';
			if (me.state !== 'playing') return `Back in ${settings.respawnSeconds} seconds`;
			return 'Arrows, WASD or ZQSD to steer';
		}
		if (missing > 0) return `Waiting for ${missing} more ${missing > 1 ? 'players' : 'player'}`;
		return isLeader ? 'Everyone is here? Start the match' : 'Waiting for the leader to start';
	});

	const result = $derived.by(() => {
		if (room?.isPlaying || !match) return '';
		if (match.isCancelled) return 'Everyone left: match cancelled';
		if (match.winnerId === data.player.id) return 'You win!';
		const winner = match.snakes.find((snake) => snake.playerId === match?.winnerId);
		return winner ? `${winner.name} wins!` : '';
	});

	$effect(() =>
		connection.open(`?room=${data.code}`, (message) => {
			if (message.type === 'room') room = message.room;
			if (message.type === 'match') match = message.match;
		})
	);

	function onkeydown(event: KeyboardEvent) {
		const direction = readDirection(event);
		if (direction) connection.send({ type: 'steer', direction });
	}

	async function copyLink() {
		await navigator.clipboard.writeText(location.href);
		isCopied = true;
	}
</script>

<svelte:head>
	<title>Room {data.code} - Svelte Snake</title>
</svelte:head>

<svelte:window {onkeydown} />

<main>
	<p>
		<a href="/">Home</a> · Room <span data-testid="code">{data.code}</span>
		<button onclick={copyLink}>{isCopied ? 'Copied' : 'Copy the link'}</button>
	</p>

	<div class="columns">
		<Board {match} />

		<section>
			{#if result}
				<h1 data-testid="result">{result}</h1>
			{/if}
			<p role="status">{status}</p>
			{#if isLeader && room && !room.isPlaying}
				<button disabled={missing > 0} onclick={() => connection.send({ type: 'start' })}>
					{match ? 'Play again' : 'Start'}
				</button>
			{/if}

			{#if match}
				<table data-testid="scores">
					<thead>
						<tr><th>Player</th><th>Apples</th><th>Points</th></tr>
					</thead>
					<tbody>
						{#each match.snakes as snake, player (snake.playerId)}
							<tr style:color={snakeColors[player]}>
								<td>
									{snake.name}
									{snake === me ? '(you)' : ''}
									{snake.state === 'forfeited' ? '(forfeit)' : ''}
								</td>
								<td>{snake.apples} / {settings.applesToWin}</td>
								<td>{snake.points}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}

			{#if room && !connection.refusal}
				<h2>In the room</h2>
				<ul data-testid="members">
					{#each room.members as member (member.id)}
						<li>
							{member.name}
							{member.id === room.leaderId ? '(leader)' : ''}
							{member.isConnected ? '' : '(away)'}
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>
</main>

<style>
	.columns {
		display: grid;
		grid-template-columns: 75vh minmax(18rem, 1fr);
		gap: 2rem;
		width: min(100%, 75vh + 32rem);
	}

	@media (max-width: 60rem) {
		.columns {
			grid-template-columns: 1fr;
		}
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	th,
	td {
		padding: 0 1rem 0 0;
		text-align: left;
	}
</style>

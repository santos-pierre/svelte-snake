<script lang="ts">
	import type { RoomView } from '#lib/game/messages.ts';
	import { settings } from '#lib/game/settings.ts';
	import Cabinet from '#lib/ui/Cabinet.svelte';
	import { Connection } from '#lib/ui/connection.svelte.ts';
	import { readDirection } from '#lib/ui/keys.ts';
	import { LiveMatch } from '#lib/ui/live-match.svelte.ts';
	import MatchScreen from '#lib/ui/MatchScreen.svelte';
	import type { Action } from '#lib/ui/RoundButton.svelte';
	import { snakeLooks } from '#lib/ui/snake-looks.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const connection = new Connection();
	const live = new LiveMatch();
	let room = $state.raw<RoomView | null>(null);
	let isCopied = $state(false);

	const me = $derived(live.view?.snakes.find((snake) => snake.playerId === data.player.id));
	const isLeader = $derived(room?.leaderId === data.player.id);
	const connected = $derived(room?.members.filter((member) => member.isConnected).length ?? 0);
	const missing = $derived(Math.max(0, settings.minPlayers - connected));

	const status = $derived.by(() => {
		if (connection.refusal) return connection.refusal;
		if (!connection.isOpen || !room) return 'Connecting…';
		if (room.isPlaying && live.view) {
			if (live.view.countdown > 0) return `Starts in ${live.view.countdown}`;
			if (!me || me.state === 'forfeited') return 'You will play the next match';
			if (me.state !== 'playing') return `Back in ${settings.respawnSeconds} seconds`;
			return 'Arrows, WASD or ZQSD to steer';
		}
		if (missing > 0) return `Waiting for ${missing} more ${missing > 1 ? 'players' : 'player'}`;
		return isLeader ? 'Everyone is here? Start the match' : 'Waiting for the leader to start';
	});

	const actions = $derived.by(() => {
		const leave: Action = { label: 'Leave', color: 'pink', href: '/' };
		if (!room || connection.refusal) return [leave];

		const start: Action = {
			label: live.view ? 'Play again' : 'Start',
			color: 'green',
			onclick: () => connection.send({ type: 'start' }),
			isDisabled: missing > 0 || room.isPlaying
		};
		const copy: Action = {
			label: isCopied ? 'Copied' : 'Copy link',
			color: 'yellow',
			onclick: copyLink
		};
		return isLeader ? [start, copy, leave] : [copy, leave];
	});

	$effect(() =>
		connection.open(`?room=${data.code}`, (message) => {
			if (message.type === 'room') room = message.room;
			if (message.type === 'match') live.show(message.match);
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

	function notesOf({ id, isConnected }: RoomView['members'][number]) {
		const notes = [id === room?.leaderId && 'leader', !isConnected && 'away'];
		return notes.filter(Boolean).join(', ');
	}
</script>

<svelte:head>
	<title>Room {data.code} - Svelte Snake</title>
</svelte:head>

<svelte:window {onkeydown} />

<Cabinet {actions}>
	{#if live.view && !connection.refusal}
		<MatchScreen {live} playerId={data.player.id} {status}>
			<div class="names">
				<p>Room <span data-testid="code">{data.code}</span></p>
				<ul data-testid="members">
					{#each room?.members as member (member.id)}
						{const notes = $derived(notesOf(member))}
						<li>{notes ? `${member.name} (${notes})` : member.name}</li>
					{/each}
				</ul>
			</div>
		</MatchScreen>
	{:else}
		<div class="lobby">
			<h1>Room <span data-testid="code">{data.code}</span></h1>
			{#if room && !connection.refusal}
				<div class="seats">
					<ul data-testid="members">
						{#each room.members as member, seat (member.id)}
							{const look = $derived(snakeLooks[seat])}
							<li class="seat" style:--color={look.text}>
								<img src={look.portrait} alt="" />
								<strong>{member.name}</strong>
								<span>{notesOf(member) || 'ready'}</span>
							</li>
						{/each}
					</ul>
					{#each { length: settings.maxPlayers - room.members.length }, i (i)}
						<div class="seat free">
							<img src={snakeLooks[3].portrait} alt="" />
							<strong>Free seat</strong>
							<span>Send the link</span>
						</div>
					{/each}
				</div>
			{/if}
			<p role="status">{status}</p>
		</div>
	{/if}
</Cabinet>

<style>
	.lobby {
		display: grid;
		align-content: center;
		gap: 1.5rem;
		min-height: 100%;
	}

	[role='status'] {
		font-size: 1.25rem;
		text-align: center;
	}

	.seats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 1rem;

		ul {
			display: contents;
		}
	}

	.seat {
		display: grid;
		align-content: start;
		justify-items: center;
		gap: 0.375rem;
		padding: 1.25rem 0.75rem;
		border: 0.1875rem solid var(--color, #4a8ba6);
		border-radius: 0.75rem;
		background: #04101cb0;
		box-shadow: 0 0 1.625rem rgb(from var(--color) r g b / 0.25);
		color: var(--dim);
		text-align: center;
		overflow-wrap: anywhere;

		img {
			width: 8.25rem;
		}

		strong {
			color: var(--color, var(--dim));
			font-size: 1.375rem;
			font-weight: 800;
		}
	}

	.free {
		border-style: dashed;
		background: none;

		img {
			filter: grayscale(1) brightness(0.7) opacity(0.4);
		}
	}

	.names {
		font-size: 0.8125rem;
		color: var(--dim);

		li {
			display: inline;

			&:not(:last-child)::after {
				content: ', ';
			}
		}
	}
</style>

<script lang="ts">
	import type { ScoreboardRow } from '#lib/server/scores.ts';

	type Props = { rows: ScoreboardRow[] | null; playerId?: string; isShort?: boolean };

	let { rows, playerId, isShort = false }: Props = $props();
</script>

{#if !rows}
	<p role="alert">The scoreboard is not available right now. Try again in a minute.</p>
{:else if rows.length === 0}
	<p>No match has been played yet. Create a room and invite your friends.</p>
{:else}
	<table data-testid="scoreboard">
		<thead>
			<tr>
				<th scope="col">Rank</th>
				<th scope="col">Player</th>
				<th scope="col">Points</th>
				{#if !isShort}
					<th scope="col" class="extra">Wins</th>
					<th scope="col" class="extra">Matches</th>
				{/if}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, i (row.id)}
				<tr class={{ me: row.id === playerId }}>
					<td>{i + 1}</td>
					<th scope="row">{row.name} {row.id === playerId ? '(you)' : ''}</th>
					<td class="points">{row.points.toLocaleString('en')}</td>
					{#if !isShort}
						<td class="extra">{row.wins}</td>
						<td class="extra">{row.matches}</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>
{/if}

<style>
	table {
		width: 100%;
		border-spacing: 0;
	}

	th,
	td {
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid rgb(from var(--line) r g b / 0.5);
		text-align: right;
		font-weight: 400;
	}

	th:nth-child(-n + 2),
	td:first-child {
		text-align: left;
	}

	thead th {
		border-bottom: 2px solid var(--cyan);
		color: var(--dim);
		font-size: 1rem;
	}

	tbody {
		font-size: 1.125rem;

		th {
			font-weight: 700;
			overflow-wrap: anywhere;
		}

		tr:last-child > * {
			border-bottom: 0;
		}

		tr:nth-child(1) {
			color: var(--gold);
		}

		tr:nth-child(2) {
			color: #d6e4ff;
		}

		tr:nth-child(3) {
			color: #ffb07a;
		}
	}

	.points {
		font-weight: 700;
	}

	.me {
		background: #1f7a4a66;
	}

	@media (max-width: 40rem) {
		.extra {
			display: none;
		}

		th,
		td {
			padding-inline: 0.375rem;
		}
	}
</style>

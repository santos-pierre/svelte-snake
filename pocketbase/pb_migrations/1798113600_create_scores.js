migrate(
	(app) => {
		const matches = new Collection({
			type: 'base',
			name: 'matches',
			fields: [{ type: 'date', name: 'finishedAt', required: true }]
		});
		app.save(matches);

		const players = app.findCollectionByNameOrId('players');
		const results = new Collection({
			type: 'base',
			name: 'results',
			fields: [
				{
					type: 'relation',
					name: 'match',
					collectionId: matches.id,
					required: true,
					maxSelect: 1,
					cascadeDelete: true
				},
				{
					type: 'relation',
					name: 'player',
					collectionId: players.id,
					required: true,
					maxSelect: 1,
					cascadeDelete: true
				},
				{ type: 'number', name: 'apples', min: 0, onlyInt: true },
				{ type: 'number', name: 'points', min: 0, onlyInt: true },
				{ type: 'bool', name: 'hasWon' },
				{ type: 'bool', name: 'hasForfeited' }
			],
			indexes: [
				'CREATE UNIQUE INDEX idx_results_match_player ON results (match, player)',
				'CREATE INDEX idx_results_player ON results (player)'
			]
		});
		app.save(results);

		const scoreboard = new Collection({
			type: 'view',
			name: 'scoreboard',
			listRule: '',
			viewQuery: `
				SELECT players.id, players.name,
					CAST(SUM(results.points) AS INT) AS points,
					CAST(SUM(results.hasWon) AS INT) AS wins,
					COUNT(results.id) AS matches
				FROM results
				JOIN players ON players.id = results.player
				GROUP BY players.id
			`
		});
		app.save(scoreboard);
	},
	(app) => {
		for (const name of ['scoreboard', 'results', 'matches']) {
			app.delete(app.findCollectionByNameOrId(name));
		}
	}
);

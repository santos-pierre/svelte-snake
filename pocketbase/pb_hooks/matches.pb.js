// The only way to save a match: everything is saved together, or nothing is.
routerAdd('POST', '/api/matches', (e) => {
	const secret = $os.getenv('GAME_SECRET');
	if (!secret || !$security.equal(e.request.header.get('X-Game-Secret'), secret)) {
		throw new UnauthorizedError('Wrong game secret.');
	}

	const { id, finishedAt, results } = e.requestInfo().body;

	e.app.runInTransaction((app) => {
		// The game repeats a request when the first answer got lost.
		if (app.findRecordsByIds('matches', [id]).length > 0) return;

		const match = new Record(app.findCollectionByNameOrId('matches'));
		match.set('id', id);
		match.set('finishedAt', finishedAt);
		app.save(match);

		for (const { playerId, apples, points, hasWon, hasForfeited } of results) {
			const result = new Record(app.findCollectionByNameOrId('results'));
			result.load({ match: id, player: playerId, apples, points, hasWon, hasForfeited });
			app.save(result);
		}
	});
	return e.noContent(204);
});

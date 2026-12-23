// On Tenkai the dashboard is not reachable, so Discord is configured from variables.
// Without them, the values typed in the dashboard are kept.
onBootstrap((e) => {
	e.next();

	const clientId = $os.getenv('DISCORD_CLIENT_ID');
	const clientSecret = $os.getenv('DISCORD_CLIENT_SECRET');

	if (clientId && clientSecret && e.app.hasTable('players')) {
		const players = e.app.findCollectionByNameOrId('players');
		players.oauth2.providers = [{ name: 'discord', clientId, clientSecret }];
		e.app.save(players);
	}
});

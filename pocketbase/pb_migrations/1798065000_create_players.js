migrate(
	(app) => {
		// The default collection lets anyone sign up with a password.
		app.delete(app.findCollectionByNameOrId('users'));

		const players = new Collection({
			type: 'auth',
			name: 'players',
			listRule: null,
			viewRule: null,
			createRule: "@request.context = 'oauth2'",
			updateRule: null,
			deleteRule: null,
			fields: [
				{ type: 'email', name: 'email', system: true, required: false },
				{ type: 'text', name: 'name', required: true, max: 100 },
				{ type: 'url', name: 'avatarUrl' }
			],
			passwordAuth: { enabled: false },
			oauth2: { enabled: true, mappedFields: { name: 'name', avatarURL: 'avatarUrl' } }
		});
		app.save(players);
	},
	(app) => {
		app.delete(app.findCollectionByNameOrId('players'));
	}
);

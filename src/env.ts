import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	GAME_SECRET: {
		description:
			'Proves to PocketBase that a match comes from the game. The same value on both sides.',
		schema: (value) => value || 'local-only'
	},
	POCKETBASE_URL: {
		description: 'Where the server reaches PocketBase. Defaults to the local container.',
		schema: (value) => value || 'http://127.0.0.1:8090'
	}
});

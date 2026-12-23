import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	POCKETBASE_URL: {
		description: 'Where the server reaches PocketBase. Defaults to the local container.',
		schema: (value) => value || 'http://127.0.0.1:8090'
	}
});

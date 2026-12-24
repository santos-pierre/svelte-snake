import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { GAME_SECRET, POCKETBASE_URL } from '$app/env/private';
import { createAccounts } from '#lib/server/accounts.ts';
import { createGameServer } from '#lib/server/game-server.ts';
import { createScores } from '#lib/server/scores.ts';
import { sessionCookie } from '#lib/server/session-cookie.ts';

const accounts = createAccounts(POCKETBASE_URL);
const scores = createScores(POCKETBASE_URL, GAME_SECRET);

export const init: ServerInit = () => {
	// The HTTP server lives outside SvelteKit: server.js in production, Vite in development.
	globalThis.gameServer?.close();
	globalThis.gameServer = createGameServer({
		authenticate: async (token) => (await accounts.refresh(token))?.player ?? null,
		saveMatch: (results) => void scores.save(results)
	});
};

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.accounts = accounts;
	event.locals.gameServer = globalThis.gameServer!;
	event.locals.scores = scores;
	event.locals.player = null;

	const token = sessionCookie.get(event.cookies);
	if (token) {
		try {
			const session = await accounts.refresh(token);
			if (session) {
				event.locals.player = session.player;
				sessionCookie.set(event.cookies, session.token);
			} else {
				sessionCookie.delete(event.cookies);
			}
		} catch (error) {
			console.error('Could not check a login:', error);
		}
	}
	return resolve(event);
};

import type { ServerInit } from '@sveltejs/kit/hooks';
import { createGameServer } from '#lib/server/game-server.ts';

export const init: ServerInit = () => {
	// The HTTP server lives outside SvelteKit: server.js in production, Vite in development.
	globalThis.gameServer?.close();
	globalThis.gameServer = createGameServer();
};

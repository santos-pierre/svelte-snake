import { redirect } from '@sveltejs/kit';
import { loadScoreboard } from '#lib/server/load-scoreboard.ts';
import { requirePlayer } from '#lib/server/require-player.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	player: requirePlayer(event),
	scoreboard: await loadScoreboard(event.locals)
});

export const actions: Actions = {
	createRoom: (event) => {
		const code = event.locals.gameServer.rooms.create(requirePlayer(event));
		redirect(303, `/room/${code}`);
	}
};

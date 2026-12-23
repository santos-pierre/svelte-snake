import { redirect } from '@sveltejs/kit';
import { requirePlayer } from '#lib/server/require-player.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => ({ player: requirePlayer(event) });

export const actions: Actions = {
	createRoom: (event) => {
		const code = event.locals.gameServer.rooms.create(requirePlayer(event));
		redirect(303, `/room/${code}`);
	}
};

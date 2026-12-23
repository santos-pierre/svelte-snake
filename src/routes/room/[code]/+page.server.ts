import { requirePlayer } from '#lib/server/require-player.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => ({
	player: requirePlayer(event),
	code: event.params.code.toUpperCase()
});

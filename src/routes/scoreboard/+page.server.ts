import { loadScoreboard } from '#lib/server/load-scoreboard.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
	playerId: locals.player?.id,
	scoreboard: await loadScoreboard(locals)
});

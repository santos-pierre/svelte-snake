import { requirePlayer } from '#lib/server/require-player.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => void requirePlayer(event);

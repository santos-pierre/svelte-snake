import { randomInt } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import PocketBase, { ClientResponseError } from 'pocketbase';
import type { Result } from '#lib/game/match.ts';

const FIRST_RETRY_MS = 1000;
const LONGEST_RETRY_MS = 60_000;
const SCOREBOARD_LENGTH = 100;

// The format of PocketBase record ids.
const ID_LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const ID_LENGTH = 15;

export type ScoreboardRow = {
	id: string;
	name: string;
	points: number;
	wins: number;
	matches: number;
};
export type Scores = ReturnType<typeof createScores>;

export function createScores(pocketbaseUrl: string, secret: string, firstRetryMs = FIRST_RETRY_MS) {
	return {
		/** Tries until PocketBase answers. The id stops a repeated request from counting twice. */
		async save(results: Result[]) {
			const match = { id: randomId(), finishedAt: new Date().toISOString(), results };

			for (let delay = firstRetryMs; ; delay = Math.min(delay * 2, LONGEST_RETRY_MS)) {
				try {
					await new PocketBase(pocketbaseUrl).send('/api/matches', {
						method: 'POST',
						headers: { 'X-Game-Secret': secret },
						body: match
					});
					return;
				} catch (error) {
					const status = error instanceof ClientResponseError ? error.status : 0;
					if (status === 400) return console.error(`Match ${match.id} is invalid:`, error);
					console.error(`Match ${match.id} is not saved yet (status ${status}). Trying again.`);
				}
				await wait(delay, undefined, { ref: false });
			}
		},

		/** The best players, first one on top. */
		async scoreboard(): Promise<ScoreboardRow[]> {
			const { items } = await new PocketBase(pocketbaseUrl)
				.collection('scoreboard')
				.getList<ScoreboardRow>(1, SCOREBOARD_LENGTH, {
					sort: '-points,-wins,name',
					fields: 'id,name,points,wins,matches',
					skipTotal: true
				});
			return items;
		}
	};
}

function randomId() {
	return Array.from({ length: ID_LENGTH }, () => ID_LETTERS[randomInt(ID_LETTERS.length)]).join('');
}

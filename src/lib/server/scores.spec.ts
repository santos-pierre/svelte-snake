import { once } from 'node:events';
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createScores } from './scores';

const results = [
	{ playerId: 'a', apples: 10, points: 200, hasWon: true, hasForfeited: false },
	{ playerId: 'b', apples: 4, points: 40, hasWon: false, hasForfeited: false }
];

let pocketbase: Server;
let answers: number[];
let requests: { url?: string; headers: IncomingHttpHeaders; body: { id: string } }[];
let scores: ReturnType<typeof createScores>;

beforeEach(async () => {
	answers = [];
	requests = [];
	pocketbase = createServer(async (request, response) => {
		const body = JSON.parse((await request.toArray()).join(''));
		requests.push({ url: request.url, headers: request.headers, body });
		response.writeHead(answers.shift() ?? 204).end();
	});
	pocketbase.listen(0, '127.0.0.1');
	await once(pocketbase, 'listening');
	const { port } = pocketbase.address() as AddressInfo;
	scores = createScores(`http://127.0.0.1:${port}`, 'test-secret', 1);
	vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
	pocketbase.close();
	vi.restoreAllMocks();
});

describe('saving a match', () => {
	it('sends the results with the secret', async () => {
		await scores.save(results);

		expect(requests).toMatchObject([
			{ url: '/api/matches', headers: { 'x-game-secret': 'test-secret' }, body: { results } }
		]);
		expect(requests[0].body.id).toMatch(/^[a-z0-9]{15}$/);
	});

	it('tries again with the same match until PocketBase answers', async () => {
		answers = [503, 401, 204];

		await scores.save(results);

		expect(requests).toHaveLength(3);
		expect(new Set(requests.map(({ body }) => body.id)).size).toBe(1);
	});

	it('gives up when PocketBase says the match is invalid', async () => {
		answers = [400];

		await scores.save(results);

		expect(requests).toHaveLength(1);
		expect(console.error).toHaveBeenCalled();
	});
});

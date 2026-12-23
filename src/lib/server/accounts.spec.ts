import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { once } from 'node:events';
import { json } from 'node:stream/consumers';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAccounts } from './accounts';

type Reply = { status: number; body: unknown };

let pocketbase: Server;
let accounts: ReturnType<typeof createAccounts>;
let requests: { path?: string; token?: string; body: unknown }[];
let reply: Reply;

const record = { id: 'p1', name: 'Kap', avatarUrl: 'https://cdn.example/kap.png' };
const player = { id: 'p1', name: 'Kap', avatarUrl: 'https://cdn.example/kap.png' };

beforeEach(async () => {
	requests = [];
	pocketbase = createServer(async (request: IncomingMessage, response) => {
		const body = request.method === 'POST' ? await json(request).catch(() => null) : null;
		requests.push({ path: request.url, token: request.headers.authorization, body });
		response.writeHead(reply.status, { 'Content-Type': 'application/json' });
		response.end(JSON.stringify(reply.body));
	});
	pocketbase.listen(0, '127.0.0.1');
	await once(pocketbase, 'listening');
	accounts = createAccounts(`http://127.0.0.1:${(pocketbase.address() as AddressInfo).port}`);
});

afterEach(() => void pocketbase.close());

describe('startLogin', () => {
	it('returns the Discord address with our callback, and what to remember', async () => {
		const discord = {
			name: 'discord',
			state: 'state-1',
			codeVerifier: 'verifier-1',
			authURL: 'https://discord.com/authorize?state=state-1&redirect_uri='
		};
		reply = { status: 200, body: { oauth2: { enabled: true, providers: [discord] } } };

		const login = await accounts.startLogin('http://localhost:5173/login/callback');

		expect(login).toEqual({
			url: 'https://discord.com/authorize?state=state-1&redirect_uri=http%3A%2F%2Flocalhost%3A5173%2Flogin%2Fcallback',
			state: 'state-1',
			codeVerifier: 'verifier-1'
		});
	});

	it('explains when Discord is not configured in PocketBase', async () => {
		reply = { status: 200, body: { oauth2: { enabled: true, providers: [] } } };

		await expect(accounts.startLogin('http://localhost')).rejects.toThrow(
			'Discord is not configured in PocketBase'
		);
	});
});

describe('finishLogin', () => {
	it('exchanges the code for a token and a player', async () => {
		reply = { status: 200, body: { token: 'token-1', record } };

		const session = await accounts.finishLogin({
			code: 'code-1',
			codeVerifier: 'verifier-1',
			redirectUrl: 'http://localhost:5173/login/callback'
		});

		expect(session).toEqual({ token: 'token-1', player });
		expect(requests[0].path).toMatch(/players\/auth-with-oauth2/);
		expect(requests[0].body).toMatchObject({
			provider: 'discord',
			code: 'code-1',
			codeVerifier: 'verifier-1',
			redirectURL: 'http://localhost:5173/login/callback'
		});
	});
});

describe('refresh', () => {
	it('returns a new token and the player for a valid token', async () => {
		reply = { status: 200, body: { token: 'token-2', record } };

		expect(await accounts.refresh('token-1')).toEqual({ token: 'token-2', player });
		expect(requests[0].token).toBe('token-1');
	});

	it.each([401, 403, 404])('returns nothing when PocketBase answers %i', async (status) => {
		reply = { status, body: {} };

		expect(await accounts.refresh('old')).toBeNull();
	});

	it('fails when PocketBase has a problem, so the login is not forgotten', async () => {
		reply = { status: 500, body: {} };

		await expect(accounts.refresh('token-1')).rejects.toThrow();
	});
});

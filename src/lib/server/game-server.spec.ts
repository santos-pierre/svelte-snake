import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { once } from 'node:events';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { closeCodes } from '#lib/game/messages.ts';
import { settings } from '#lib/game/settings.ts';
import { createGameServer, type GameServer } from './game-server';

const HEARTBEAT_MS = 50;

let http: Server;
let gameServer: GameServer;
let host: string;

beforeEach(async () => {
	gameServer = createGameServer({
		authenticate: async (token) => {
			if (token === 'broken') throw new Error('PocketBase is down');
			return token.startsWith('valid') ? { id: token, name: 'Kap', avatarUrl: '' } : null;
		},
		saveMatch: () => {},
		heartbeatMs: HEARTBEAT_MS
	});
	http = createServer();
	http.on('upgrade', (request, socket, head) => {
		if (!gameServer.handleUpgrade(request, socket, head)) socket.destroy();
	});
	http.listen(0, '127.0.0.1');
	await once(http, 'listening');
	host = `127.0.0.1:${(http.address() as AddressInfo).port}`;
});

afterEach(() => {
	gameServer.close();
	http.close();
});

function connect(
	path = '/ws',
	origin = `http://${host}`,
	cookie = 'other=1; session=valid',
	options = {}
) {
	return new WebSocket(`ws://${host}${path}`, { origin, headers: { cookie }, ...options });
}

describe('game server', () => {
	it('answers a ping with a pong carrying the same time', async () => {
		const socket = connect();
		await once(socket, 'open');

		socket.send(JSON.stringify({ type: 'ping', sentAt: 42 }));
		const [data] = await once(socket, 'message');

		expect(JSON.parse(data.toString())).toEqual({ type: 'pong', sentAt: 42 });
	});

	it.each([
		'not json',
		'{"type":"unknown"}',
		'{"type":"ping","sentAt":"42"}',
		'null',
		'{"type":"steer","direction":"north"}'
	])('closes the connection on the invalid message %s', async (message) => {
		const socket = connect();
		await once(socket, 'open');

		socket.send(message);
		const [code] = await once(socket, 'close');

		expect(code).toBe(1008);
	});

	it('refuses a connection from another site', async () => {
		const socket = connect('/ws', 'https://other.example');

		const [error] = await once(socket, 'error');

		expect(error.message).toContain('403');
	});

	it.each([
		['without a login', '', '401'],
		['with an expired login', 'session=expired', '401'],
		['when logins cannot be checked', 'session=broken', '503']
	])('refuses a connection %s', async (_, cookie, status) => {
		const socket = connect('/ws', undefined, cookie);

		const [error] = await once(socket, 'error');

		expect(error.message).toContain(status);
	});

	it('leaves other paths alone', async () => {
		const socket = connect('/other');

		const [error] = await once(socket, 'error');

		expect(error.message).toContain('socket hang up');
	});

	it('runs a solo match that the player can steer', async () => {
		const socket = connect();
		await once(socket, 'open');
		const nextMatch = async () => JSON.parse((await once(socket, 'message'))[0].toString()).match;

		socket.send(JSON.stringify({ type: 'start' }));
		const first = await nextMatch();
		const second = await nextMatch();

		expect(first.snakes.map((s: { playerId: string }) => s.playerId)).toEqual(['valid']);
		expect(first.items).toHaveLength(settings.applesPerPlayer);
		expect(second.snakes[0].cells[1]).toEqual(first.snakes[0].cells[0]);

		const [head, neck] = second.snakes[0].cells;
		const turn = head.x === neck.x ? (head.x > 0 ? 'left' : 'right') : head.y > 0 ? 'up' : 'down';
		socket.send(JSON.stringify({ type: 'steer', direction: turn }));
		const turned = (await nextMatch()).snakes[0].cells;

		expect(turned[0].x === turned[1].x).toBe(head.y === neck.y);
	});

	it('lets two players meet in a room', async () => {
		const code = gameServer.rooms.create({ id: 'valid', name: 'Kap', avatarUrl: '' });
		const first = connect(`/ws?room=${code}`);
		await once(first, 'message');
		const second = connect(`/ws?room=${code}`, undefined, 'session=valid2');

		const { room } = JSON.parse((await once(second, 'message'))[0].toString());

		expect(room.members.map((m: { id: string }) => m.id)).toEqual(['valid', 'valid2']);
	});

	it('explains when a room does not exist', async () => {
		const [code, reason] = await once(connect('/ws?room=NOPE'), 'close');

		expect(code).toBe(closeCodes.roomNotFound);
		expect(reason.toString()).toContain('no longer exists');
	});

	it('drops a connection that stopped answering', async () => {
		const socket = connect('/ws', undefined, undefined, { autoPong: false });

		const [code] = await once(socket, 'close');

		expect(code).toBe(1006);
	});

	it('tells players when the server stops', async () => {
		const socket = connect();
		await once(socket, 'open');

		gameServer.close();
		const [code] = await once(socket, 'close');

		expect(code).toBe(1001);
	});
});

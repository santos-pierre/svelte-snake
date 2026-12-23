import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { once } from 'node:events';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { createGameServer, type GameServer } from './game-server';

let http: Server;
let gameServer: GameServer;
let host: string;

beforeEach(async () => {
	gameServer = createGameServer();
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

function connect(path = '/ws', origin = `http://${host}`) {
	return new WebSocket(`ws://${host}${path}`, { origin });
}

describe('game server', () => {
	it('answers a ping with a pong carrying the same time', async () => {
		const socket = connect();
		await once(socket, 'open');

		socket.send(JSON.stringify({ type: 'ping', sentAt: 42 }));
		const [data] = await once(socket, 'message');

		expect(JSON.parse(data.toString())).toEqual({ type: 'pong', sentAt: 42 });
	});

	it.each(['not json', '{"type":"unknown"}', '{"type":"ping","sentAt":"42"}', 'null'])(
		'closes the connection on the invalid message %s',
		async (message) => {
			const socket = connect();
			await once(socket, 'open');

			socket.send(message);
			const [code] = await once(socket, 'close');

			expect(code).toBe(1008);
		}
	);

	it('refuses a connection from another site', async () => {
		const socket = connect('/ws', 'https://other.example');

		const [error] = await once(socket, 'error');

		expect(error.message).toContain('403');
	});

	it('leaves other paths alone', async () => {
		const socket = connect('/other');

		const [error] = await once(socket, 'error');

		expect(error.message).toContain('socket hang up');
	});

	it('tells players when the server stops', async () => {
		const socket = connect();
		await once(socket, 'open');

		gameServer.close();
		const [code] = await once(socket, 'close');

		expect(code).toBe(1001);
	});
});

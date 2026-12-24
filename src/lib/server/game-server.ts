import { STATUS_CODES, type IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocketServer, type WebSocket } from 'ws';
import type { Direction, Result } from '#lib/game/match.ts';
import { closeCodes, parseClientMessage, viewOf, type ServerMessage } from '#lib/game/messages.ts';
import type { Player } from './accounts';
import { runMatch, type MatchRunner } from './match-runner';
import { createRooms, type Rooms } from './rooms';
import { sessionCookie } from './session-cookie';

const SOCKET_PATH = '/ws';
const MAX_MESSAGE_BYTES = 1024;
const CLOSE_GOING_AWAY = 1001;
const CLOSE_INVALID_MESSAGE = 1008;
const HEARTBEAT_MS = 5000;

export type GameServer = ReturnType<typeof createGameServer>;

/** What one connection can do, alone or in a room. */
type Seat = {
	start: () => void;
	steer: (direction: Direction) => void;
	leave: () => void;
};

type Options = {
	authenticate: (token: string) => Promise<Player | null>;
	saveMatch: (results: Result[]) => void;
	heartbeatMs?: number;
};

export function createGameServer({ authenticate, saveMatch, heartbeatMs = HEARTBEAT_MS }: Options) {
	const rooms = createRooms(saveMatch);
	const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES });

	sockets.on('connection', (socket: WebSocket, player: Player, roomCode: string | null) => {
		socket.on('error', (error) => console.error('WebSocket error:', error.message));

		const seat =
			roomCode === null ? playAlone(socket, player) : enter(rooms, roomCode, socket, player);
		if (!seat) return;

		answering.add(socket);
		socket.on('pong', () => answering.add(socket));
		socket.on('close', seat.leave);
		socket.on('message', (data) => {
			const message = parseClientMessage(data.toString());
			switch (message?.type) {
				case 'ping':
					return send(socket, { type: 'pong', sentAt: message.sentAt });
				case 'start':
					return seat.start();
				case 'steer':
					return seat.steer(message.direction);
				default:
					socket.close(CLOSE_INVALID_MESSAGE, 'Invalid message');
			}
		});
	});

	// A lost network does not close the connection by itself.
	const answering = new WeakSet<WebSocket>();
	const heartbeat = setInterval(() => {
		for (const socket of sockets.clients) {
			if (!answering.delete(socket)) socket.terminate();
			else socket.ping();
		}
	}, heartbeatMs);

	async function connect(request: IncomingMessage, socket: Duplex, head: Buffer) {
		socket.on('error', ignoreError);
		if (!isSameOrigin(request)) return refuse(socket, 403);

		try {
			const token = sessionCookie.fromHeader(request.headers.cookie);
			const player = token ? await authenticate(token) : null;
			if (!player) return refuse(socket, 401);

			socket.off('error', ignoreError);
			sockets.handleUpgrade(request, socket, head, (client) => {
				const { searchParams } = new URL(request.url ?? '', 'http://localhost');
				sockets.emit('connection', client, player, searchParams.get('room'));
			});
		} catch (error) {
			console.error('Could not check a login:', error);
			refuse(socket, 503);
		}
	}

	return {
		rooms,

		/** Returns false when the request is not for the game server. */
		handleUpgrade(request: IncomingMessage, socket: Duplex, head: Buffer): boolean {
			if (request.url?.split('?')[0] !== SOCKET_PATH) return false;

			void connect(request, socket, head);
			return true;
		},

		close() {
			clearInterval(heartbeat);
			rooms.close();
			for (const client of sockets.clients) client.close(CLOSE_GOING_AWAY, 'Server stopping');
			sockets.close();
		}
	};
}

function playAlone(socket: WebSocket, player: Player): Seat {
	const names = new Map([[player.id, player.name]]);
	let runner: MatchRunner | undefined;
	let lastSent = '';

	return {
		start() {
			if (runner && !runner.isOver()) return;
			runner = runMatch([player.id], (match) => {
				const message: ServerMessage = { type: 'match', match: viewOf(match, names) };
				const text = JSON.stringify(message);
				if (text !== lastSent) socket.send(text);
				lastSent = text;
			});
		},
		steer: (direction) => runner?.steer(player.id, direction),
		leave: () => runner?.stop()
	};
}

function enter(rooms: Rooms, code: string, socket: WebSocket, player: Player): Seat | undefined {
	const room = rooms.get(code);
	if (!room) return void socket.close(closeCodes.roomNotFound, 'This room no longer exists');
	if (!room.join(player, socket))
		return void socket.close(closeCodes.roomFull, 'This room is full');

	return {
		start: () => room.start(player.id),
		steer: (direction) => room.steer(player.id, direction),
		leave: () => room.leave(player.id, socket)
	};
}

function refuse(socket: Duplex, status: number) {
	socket.end(`HTTP/1.1 ${status} ${STATUS_CODES[status]}\r\nConnection: close\r\n\r\n`);
}

// A browser that leaves during the login check needs no answer.
function ignoreError() {}

function send(socket: WebSocket, message: ServerMessage) {
	socket.send(JSON.stringify(message));
}

function isSameOrigin({ headers }: IncomingMessage) {
	return URL.parse(headers.origin ?? '')?.host === headers.host;
}

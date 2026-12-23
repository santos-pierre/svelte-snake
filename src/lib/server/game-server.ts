import { STATUS_CODES, type IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocketServer, type WebSocket } from 'ws';
import { parseClientMessage, viewOf, type ServerMessage } from '#lib/game/messages.ts';
import type { Player } from './accounts';
import { runMatch, type MatchRunner } from './match-runner';
import { sessionCookie } from './session-cookie';

const SOCKET_PATH = '/ws';
const MAX_MESSAGE_BYTES = 1024;
const CLOSE_GOING_AWAY = 1001;
const CLOSE_INVALID_MESSAGE = 1008;

export type GameServer = ReturnType<typeof createGameServer>;

export function createGameServer(authenticate: (token: string) => Promise<Player | null>) {
	const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES });

	sockets.on('connection', (socket: WebSocket, player: Player) => {
		let runner: MatchRunner | undefined;

		socket.on('error', (error) => console.error('WebSocket error:', error.message));
		socket.on('close', () => runner?.stop());
		socket.on('message', (data) => {
			const message = parseClientMessage(data.toString());
			switch (message?.type) {
				case 'ping':
					send(socket, { type: 'pong', sentAt: message.sentAt });
					break;
				case 'start':
					if (!runner || runner.isFinished()) runner = runSoloMatch(socket, player);
					break;
				case 'steer':
					runner?.steer(player.id, message.direction);
					break;
				default:
					socket.close(CLOSE_INVALID_MESSAGE, 'Invalid message');
			}
		});
	});

	async function connect(request: IncomingMessage, socket: Duplex, head: Buffer) {
		socket.on('error', ignoreError);
		if (!isSameOrigin(request)) return refuse(socket, 403);

		try {
			const token = sessionCookie.fromHeader(request.headers.cookie);
			const player = token ? await authenticate(token) : null;
			if (!player) return refuse(socket, 401);

			socket.off('error', ignoreError);
			sockets.handleUpgrade(request, socket, head, (client) => {
				sockets.emit('connection', client, player);
			});
		} catch (error) {
			console.error('Could not check a login:', error);
			refuse(socket, 503);
		}
	}

	return {
		/** Returns false when the request is not for the game server. */
		handleUpgrade(request: IncomingMessage, socket: Duplex, head: Buffer): boolean {
			if (request.url?.split('?')[0] !== SOCKET_PATH) return false;

			void connect(request, socket, head);
			return true;
		},

		close() {
			for (const client of sockets.clients) client.close(CLOSE_GOING_AWAY, 'Server stopping');
			sockets.close();
		}
	};
}

function runSoloMatch(socket: WebSocket, player: Player) {
	let lastSent = '';
	return runMatch([player.id], (match) => {
		const text = JSON.stringify({ type: 'match', match: viewOf(match) } satisfies ServerMessage);
		if (text === lastSent) return;
		lastSent = text;
		socket.send(text);
	});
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

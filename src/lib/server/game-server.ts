import type { IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocketServer, type WebSocket } from 'ws';
import { parseClientMessage, type ServerMessage } from '#lib/game/messages.ts';

const SOCKET_PATH = '/ws';
const MAX_MESSAGE_BYTES = 1024;
const CLOSE_GOING_AWAY = 1001;
const CLOSE_INVALID_MESSAGE = 1008;

export type GameServer = ReturnType<typeof createGameServer>;

export function createGameServer() {
	const sockets = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES });

	sockets.on('connection', (socket) => {
		socket.on('error', (error) => console.error('WebSocket error:', error.message));
		socket.on('message', (data) => {
			const message = parseClientMessage(data.toString());
			if (!message) {
				socket.close(CLOSE_INVALID_MESSAGE, 'Invalid message');
				return;
			}
			send(socket, { type: 'pong', sentAt: message.sentAt });
		});
	});

	return {
		/** Returns false when the request is not for the game server. */
		handleUpgrade(request: IncomingMessage, socket: Duplex, head: Buffer): boolean {
			if (request.url?.split('?')[0] !== SOCKET_PATH) return false;

			if (!isSameOrigin(request)) {
				socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
				return true;
			}

			sockets.handleUpgrade(request, socket, head, (client) => {
				sockets.emit('connection', client, request);
			});
			return true;
		},

		close() {
			for (const client of sockets.clients) client.close(CLOSE_GOING_AWAY, 'Server stopping');
			sockets.close();
		}
	};
}

function send(socket: WebSocket, message: ServerMessage) {
	socket.send(JSON.stringify(message));
}

function isSameOrigin({ headers }: IncomingMessage) {
	return URL.parse(headers.origin ?? '')?.host === headers.host;
}

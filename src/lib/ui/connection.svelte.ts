import { closeCodes, type ClientMessage, type ServerMessage } from '#lib/game/messages.ts';

const RETRY_MS = 1000;
const finalCodes: number[] = Object.values(closeCodes);

/** A WebSocket to the game server that comes back by itself. */
export class Connection {
	isOpen = $state(false);
	/** Why the server does not want us back. */
	refusal = $state('');

	#socket: WebSocket | undefined;
	#retry: ReturnType<typeof setTimeout> | undefined;

	/** Returns a function that closes the connection for good. */
	open(query: string, onMessage: (message: ServerMessage) => void) {
		const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
		const socket = new WebSocket(`${protocol}//${location.host}/ws${query}`);
		this.#socket = socket;

		socket.onopen = () => (this.isOpen = true);
		socket.onmessage = (event) => onMessage(JSON.parse(event.data));
		socket.onclose = ({ code, reason }) => {
			this.isOpen = false;
			if (finalCodes.includes(code)) this.refusal = reason;
			else this.#retry = setTimeout(() => this.open(query, onMessage), RETRY_MS);
		};

		return () => {
			clearTimeout(this.#retry);
			if (!this.#socket) return;
			this.#socket.onclose = null;
			this.#socket.close();
		};
	}

	send(message: ClientMessage) {
		if (this.#socket?.readyState === WebSocket.OPEN) this.#socket.send(JSON.stringify(message));
	}
}

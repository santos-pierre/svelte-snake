import { randomInt } from 'node:crypto';
import { resultsOf, type Direction, type Match, type Result } from '#lib/game/match.ts';
import { closeCodes, viewOf, type RoomView, type ServerMessage } from '#lib/game/messages.ts';
import { settings } from '#lib/game/settings.ts';
import type { Player } from './accounts';
import { runMatch, type MatchRunner } from './match-runner';

// Without I, L, O, 0 and 1, which are easy to confuse.
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;

export type Connection = {
	send: (text: string) => void;
	close: (code: number, reason: string) => void;
};
export type Rooms = ReturnType<typeof createRooms>;
export type Room = ReturnType<typeof createRoom>;

type Member = { player: Player; connection: Connection | null; removal?: NodeJS.Timeout };

export function createRooms(saveMatch: (results: Result[]) => void) {
	const rooms = new Map<string, Room>();

	return {
		/** The creator has the usual time to come back to open their own link. */
		create(creator: Player): string {
			let code = randomCode();
			while (rooms.has(code)) code = randomCode();
			rooms.set(
				code,
				createRoom(code, creator, saveMatch, () => rooms.delete(code))
			);
			return code;
		},
		get: (code: string) => rooms.get(code.toUpperCase()),
		close() {
			for (const room of rooms.values()) room.close();
			rooms.clear();
		}
	};
}

function createRoom(
	code: string,
	creator: Player,
	saveMatch: (results: Result[]) => void,
	onEmpty: () => void
) {
	/** In order of arrival: the first one leads. */
	const members: Member[] = [];
	let runner: MatchRunner | undefined;
	let lastMatch = '';

	const find = (playerId: string) => members.find((m) => m.player.id === playerId);
	const isPlaying = () => runner !== undefined && !runner.isOver();

	function broadcast(text: string) {
		for (const { connection } of members) connection?.send(text);
	}

	function broadcastRoom() {
		const room: RoomView = {
			code,
			leaderId: members[0].player.id,
			isPlaying: isPlaying(),
			members: members.map(({ player, connection }) => ({
				id: player.id,
				name: player.name,
				isConnected: connection !== null
			}))
		};
		broadcast(JSON.stringify({ type: 'room', room } satisfies ServerMessage));
	}

	function removeLater(member: Member) {
		member.removal = setTimeout(() => {
			members.splice(members.indexOf(member), 1);
			if (members.length > 0) return broadcastRoom();
			runner?.stop();
			onEmpty();
		}, settings.reconnectSeconds * 1000);
	}

	const first: Member = { player: creator, connection: null };
	members.push(first);
	removeLater(first);

	return {
		/** Returns false when the room is full. */
		join(player: Player, connection: Connection): boolean {
			let member = find(player.id);
			if (!member) {
				if (members.length >= settings.maxPlayers) return false;
				member = { player, connection: null };
				members.push(member);
			}
			clearTimeout(member.removal);
			member.connection?.close(closeCodes.openedElsewhere, 'The game is open in another tab');
			member.connection = connection;

			runner?.reconnect(player.id);
			broadcastRoom();
			if (lastMatch) connection.send(lastMatch);
			return true;
		},

		leave(playerId: string, connection: Connection) {
			const member = find(playerId);
			if (!member || member.connection !== connection) return;

			member.connection = null;
			runner?.disconnect(playerId);
			removeLater(member);
			broadcastRoom();
		},

		start(playerId: string) {
			const ready = members.filter((m) => m.connection).map((m) => m.player);
			const isLeader = members[0].player.id === playerId;
			if (!isLeader || isPlaying() || ready.length < settings.minPlayers) return;

			const names = new Map(ready.map(({ id, name }) => [id, name]));
			const onTick = (match: Match) => {
				const message: ServerMessage = { type: 'match', match: viewOf(match, names) };
				const text = JSON.stringify(message);
				if (text === lastMatch) return;
				lastMatch = text;
				broadcast(text);
			};
			const onOver = (match: Match) => {
				if (!match.isCancelled) saveMatch(resultsOf(match));
				broadcastRoom();
			};
			runner = runMatch([...names.keys()], onTick, settings.countdownSeconds, onOver);
			broadcastRoom();
		},

		steer(playerId: string, direction: Direction) {
			runner?.steer(playerId, direction);
		},

		close() {
			runner?.stop();
			for (const { removal } of members) clearTimeout(removal);
		}
	};
}

function randomCode() {
	return Array.from(
		{ length: CODE_LENGTH },
		() => CODE_LETTERS[randomInt(CODE_LETTERS.length)]
	).join('');
}

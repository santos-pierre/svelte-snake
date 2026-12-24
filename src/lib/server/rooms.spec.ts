import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeCodes, type MatchView, type RoomView } from '#lib/game/messages.ts';
import { settings } from '#lib/game/settings.ts';
import { createRooms, type Room } from './rooms';

const RECONNECT_MS = settings.reconnectSeconds * 1000;
const player = (id: string) => ({ id, name: `Name ${id}`, avatarUrl: '' });

function connection() {
	const received: { type: string; room?: RoomView; match?: MatchView }[] = [];
	return {
		send: (text: string) => void received.push(JSON.parse(text)),
		close: vi.fn(),
		room: () => received.findLast((message) => message.room)?.room,
		match: () => received.findLast((message) => message.match)?.match
	};
}

const saveMatch = vi.fn();
let rooms: ReturnType<typeof createRooms>;
let code: string;
let room: Room;

function join(id: string) {
	const joined = connection();
	room.join(player(id), joined);
	return joined;
}

beforeEach(() => {
	vi.useFakeTimers();
	saveMatch.mockClear();
	rooms = createRooms(saveMatch);
	code = rooms.create(player('a'));
	room = rooms.get(code)!;
});

afterEach(() => {
	rooms.close();
	vi.useRealTimers();
});

describe('a room', () => {
	it('has a short code and finds it in any case', () => {
		expect(code).toMatch(/^[A-Z0-9]{6}$/);
		expect(rooms.get(code.toLowerCase())).toBe(room);
		expect(rooms.get('NOPE')).toBeUndefined();
	});

	it('shows its members to everyone, with its creator as leader', () => {
		const b = join('b');
		join('a');

		expect(b.room()).toMatchObject({
			code,
			leaderId: 'a',
			isPlaying: false,
			members: [
				{ id: 'a', name: 'Name a', isConnected: true },
				{ id: 'b', name: 'Name b', isConnected: true }
			]
		});
	});

	it('refuses one player too many', () => {
		const ids = ['a', 'b', 'c', 'd', 'e'].slice(0, settings.maxPlayers);
		for (const id of ids) expect(room.join(player(id), connection())).toBe(true);

		expect(room.join(player('late'), connection())).toBe(false);
	});

	it('keeps a place for a while, then gives the lead to the next player', () => {
		const a = join('a');
		const b = join('b');

		room.leave('a', a);
		expect(b.room()?.members[0]).toMatchObject({ id: 'a', isConnected: false });

		vi.advanceTimersByTime(RECONNECT_MS);
		expect(b.room()).toMatchObject({ leaderId: 'b', members: [{ id: 'b' }] });
	});

	it('disappears when everyone has left', () => {
		room.leave('a', join('a'));

		vi.advanceTimersByTime(RECONNECT_MS);

		expect(rooms.get(code)).toBeUndefined();
	});

	it('moves a player to the newest tab, without losing their place', () => {
		const first = join('a');
		const second = join('a');
		room.leave('a', first);

		expect(first.close).toHaveBeenCalledWith(closeCodes.openedElsewhere, expect.any(String));
		expect(second.room()?.members).toMatchObject([{ id: 'a', isConnected: true }]);
	});
});

describe('a match in a room', () => {
	it('starts only for the leader, with enough connected players', () => {
		const a = join('a');
		room.start('a');
		expect(a.match()).toBeUndefined();

		join('b');
		room.start('b');
		expect(a.match()).toBeUndefined();

		room.start('a');
		expect(a.match()?.snakes.map((s) => s.name)).toEqual(['Name a', 'Name b']);
		expect(a.match()?.countdown).toBe(settings.countdownSeconds);
		expect(a.room()?.isPlaying).toBe(true);
	});

	it('ignores a second start', () => {
		const a = join('a');
		join('b');
		room.start('a');
		vi.advanceTimersByTime(1100);
		room.start('a');

		expect(a.match()?.countdown).toBeLessThan(settings.countdownSeconds);
	});

	it('lets a late player watch, then play the next match', () => {
		const a = join('a');
		const b = join('b');
		room.start('a');
		const late = join('c');
		expect(late.match()?.snakes).toHaveLength(2);

		room.leave('b', b);
		vi.advanceTimersByTime(RECONNECT_MS + 100);
		expect(late.match()?.winnerId).toBe('a');
		expect(late.room()).toMatchObject({ isPlaying: false, members: [{ id: 'a' }, { id: 'c' }] });

		room.start('a');
		expect(a.match()?.snakes.map((s) => s.playerId)).toEqual(['a', 'c']);
	});

	it('lets a player come back to their snake', () => {
		const a = join('a');
		const b = join('b');
		room.start('a');
		room.leave('b', b);
		vi.advanceTimersByTime(RECONNECT_MS - 1000);
		expect(a.match()?.snakes[1].state).toBe('away');

		join('b');
		vi.advanceTimersByTime(2000);

		expect(a.match()?.winnerId).toBeNull();
		expect(a.match()?.snakes[1].state).not.toBe('forfeited');
	});

	it('saves the results once, when somebody wins', () => {
		join('a');
		const b = join('b');
		room.start('a');
		room.leave('b', b);
		expect(saveMatch).not.toHaveBeenCalled();

		vi.advanceTimersByTime(RECONNECT_MS + 1000);

		expect(saveMatch).toHaveBeenCalledExactlyOnceWith([
			{
				playerId: 'a',
				apples: expect.any(Number),
				points: expect.any(Number),
				hasWon: true,
				hasForfeited: false
			},
			{ playerId: 'b', apples: 0, points: 0, hasWon: false, hasForfeited: true }
		]);
	});

	it('does not save a match that everyone left', () => {
		const a = join('a');
		const b = join('b');
		room.start('a');
		room.leave('a', a);
		room.leave('b', b);

		vi.advanceTimersByTime(RECONNECT_MS + 1000);

		expect(saveMatch).not.toHaveBeenCalled();
	});
});

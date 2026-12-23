import type { Accounts, Player } from '#lib/server/accounts.ts';
import type { GameServer } from '#lib/server/game-server.ts';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	var gameServer: GameServer | undefined;

	namespace App {
		// interface Error {}
		interface Locals {
			accounts: Accounts;
			gameServer: GameServer;
			player: Player | null;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};

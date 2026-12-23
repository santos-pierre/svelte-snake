import PocketBase, { ClientResponseError, type RecordAuthResponse } from 'pocketbase';

export type Player = { id: string; name: string; avatarUrl: string };
export type Session = { token: string; player: Player };
export type Accounts = ReturnType<typeof createAccounts>;

const REFUSED_STATUSES = [401, 403, 404];

export function createAccounts(pocketbaseUrl: string) {
	// One client per call: a shared one would mix up the logins of different players.
	const players = (token = '') => {
		const pocketbase = new PocketBase(pocketbaseUrl);
		pocketbase.authStore.save(token);
		return pocketbase.collection('players');
	};

	return {
		async startLogin(redirectUrl: string) {
			const { oauth2 } = await players().listAuthMethods();
			const discord = oauth2.providers.find((provider) => provider.name === 'discord');
			if (!discord) throw new Error('Discord is not configured in PocketBase');

			return {
				url: discord.authURL + encodeURIComponent(redirectUrl),
				state: discord.state,
				codeVerifier: discord.codeVerifier
			};
		},

		async finishLogin(login: { code: string; codeVerifier: string; redirectUrl: string }) {
			return sessionOf(
				await players().authWithOAuth2Code(
					'discord',
					login.code,
					login.codeVerifier,
					login.redirectUrl
				)
			);
		},

		/** Returns null when the token is refused, and throws when PocketBase cannot answer. */
		async refresh(token: string): Promise<Session | null> {
			try {
				return sessionOf(await players(token).authRefresh());
			} catch (error) {
				if (error instanceof ClientResponseError && REFUSED_STATUSES.includes(error.status)) {
					return null;
				}
				throw error;
			}
		}
	};
}

function sessionOf({ token, record }: RecordAuthResponse): Session {
	return { token, player: { id: record.id, name: record.name, avatarUrl: record.avatarUrl } };
}

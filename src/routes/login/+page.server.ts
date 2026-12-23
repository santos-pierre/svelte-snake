import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const TEN_MINUTES = 10 * 60;

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.player) redirect(303, nextPage(url));
	return { failed: url.searchParams.has('failed') };
};

/** Only rooms and known pages, so a link cannot send players elsewhere. */
function nextPage(url: URL) {
	const next = url.searchParams.get('next') ?? '/';
	return /^\/(play|connection-test|room\/\w+)?$/.test(next) ? next : '/';
}

export const actions: Actions = {
	default: async ({ cookies, locals, url }) => {
		const login = await locals.accounts
			.startLogin(new URL('/login/callback', url).href)
			.catch((error) => console.error('Could not start a login:', error));
		if (!login) return fail(503, { unavailable: true });

		const { state, codeVerifier } = login;
		cookies.set('login', JSON.stringify({ state, codeVerifier, next: nextPage(url) }), {
			path: '/login',
			maxAge: TEN_MINUTES
		});
		redirect(303, login.url, { external: ['https://discord.com'] });
	}
};

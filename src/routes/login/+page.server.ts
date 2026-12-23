import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const TEN_MINUTES = 10 * 60;

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.player) redirect(303, '/play');
	return { failed: url.searchParams.has('failed') };
};

export const actions: Actions = {
	default: async ({ cookies, locals, url }) => {
		const login = await locals.accounts
			.startLogin(new URL('/login/callback', url).href)
			.catch((error) => console.error('Could not start a login:', error));
		if (!login) return fail(503, { unavailable: true });

		const { state, codeVerifier } = login;
		cookies.set('login', JSON.stringify({ state, codeVerifier }), {
			path: '/login',
			maxAge: TEN_MINUTES
		});
		redirect(303, login.url, { external: ['https://discord.com'] });
	}
};

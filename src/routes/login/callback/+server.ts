import { redirect } from '@sveltejs/kit';
import { sessionCookie } from '#lib/server/session-cookie.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ cookies, locals, url }) => {
	const started = JSON.parse(cookies.get('login') ?? '{}');
	cookies.delete('login', { path: '/login' });

	const code = url.searchParams.get('code');
	const isOurLogin = started.state && started.state === url.searchParams.get('state');
	if (!code || !isOurLogin) redirect(303, '/login?failed');

	const session = await locals.accounts
		.finishLogin({
			code,
			codeVerifier: started.codeVerifier,
			redirectUrl: new URL('/login/callback', url).href
		})
		.catch((error) => console.error('Could not finish a login:', error));
	if (!session) redirect(303, '/login?failed');

	sessionCookie.set(cookies, session.token);
	redirect(303, '/play');
};

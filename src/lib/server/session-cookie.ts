import type { Cookies } from '@sveltejs/kit';

const NAME = 'session';
const FIVE_DAYS = 5 * 24 * 60 * 60;

export const sessionCookie = {
	get: (cookies: Cookies) => cookies.get(NAME),
	// PocketBase tokens last 5 days, and each visit renews them.
	set: (cookies: Cookies, token: string) =>
		cookies.set(NAME, token, { path: '/', maxAge: FIVE_DAYS }),
	delete: (cookies: Cookies) => cookies.delete(NAME, { path: '/' }),

	fromHeader: (header = '') =>
		header
			.split('; ')
			.find((cookie) => cookie.startsWith(`${NAME}=`))
			?.slice(NAME.length + 1)
};

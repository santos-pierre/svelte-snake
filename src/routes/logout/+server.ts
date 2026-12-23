import { redirect } from '@sveltejs/kit';
import { sessionCookie } from '#lib/server/session-cookie.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ cookies }) => {
	sessionCookie.delete(cookies);
	redirect(303, '/login');
};

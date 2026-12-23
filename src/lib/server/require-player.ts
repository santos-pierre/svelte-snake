import { redirect } from '@sveltejs/kit';

/** Sends visitors to the login, and back here afterwards. */
export function requirePlayer({ locals, url }: { locals: App.Locals; url: URL }) {
	if (!locals.player) redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
	return locals.player;
}

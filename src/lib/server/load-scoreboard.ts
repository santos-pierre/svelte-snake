/** Returns null when PocketBase does not answer, so the page can say so. */
export async function loadScoreboard({ scores }: App.Locals) {
	try {
		return await scores.scoreboard();
	} catch (error) {
		console.error('Could not read the scoreboard:', error);
		return null;
	}
}

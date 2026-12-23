# Our own WebSocket server, in the SvelteKit process

Live matches need fast messages in both directions. PocketBase realtime uses SSE, which only goes from
server to browser, and SvelteKit has no WebSocket support. We attach our own WebSocket server to the
Node adapter's HTTP server, so there is one app to deploy and the login cookie works for both.

## Consequences

- Matches live in memory, so the game app runs as a single instance.
- Deploying the game app ends the matches in progress.

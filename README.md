# Svelte Snake

An old-school arcade snake for 2 to 4 friends, played live in the browser. The first player to eat 10
apples wins.

**Status:** the WebSocket connection is being tested on Tenkai, and the game itself is not built yet. See the
[build order](docs/architecture.md#build-order).

## Built with

- [SvelteKit](https://svelte.dev/docs/kit) for the pages
- WebSocket for live matches
- [PocketBase](https://pocketbase.io/docs/) for accounts and scores, with Discord login
- GitHub Actions and [Tenkai](https://tenkai.cloud/) for deployment

## Run it locally

You need Node 22 and pnpm 11.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

The second command downloads the browser used by the component tests. On Arch Linux, that browser also
needs `at-spi2-core`, `libxcomposite`, `libxdamage`, `libxkbcommon` and `alsa-lib`.

To run the production version, use `pnpm build`, then `node server.js`.

## Check your changes

| Command       | What it does              |
| ------------- | ------------------------- |
| `pnpm check`  | Checks the types          |
| `pnpm test`   | Runs every test once      |
| `pnpm lint`   | Checks the formatting     |
| `pnpm format` | Fixes the formatting      |
| `pnpm build`  | Builds the production app |

## Documentation

- [Game rules](docs/game-rules.md): how to play, points and power-ups
- [Architecture](docs/architecture.md): how the parts fit together, and the build order
- [Glossary](docs/glossary.md): the words used in the project
- [Decisions](docs/decisions/): the big choices, and why
- [AGENTS.md](AGENTS.md): rules for coding agents

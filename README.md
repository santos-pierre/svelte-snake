# Svelte Snake

An old-school arcade snake for 2 to 4 friends, played live in the browser. The first player to eat 10
apples wins.

**Status:** you can log in with Discord, play in a room with friends, practise alone and see the public
scoreboard. Power-ups come next. See the
[build order](docs/architecture.md#build-order).

## Built with

- [SvelteKit](https://svelte.dev/docs/kit) for the pages
- WebSocket for live matches
- [PocketBase](https://pocketbase.io/docs/) for accounts and scores, with Discord login
- GitHub Actions and [Tenkai](https://tenkai.cloud/) for deployment

## Run it locally

You need Node 22, pnpm 11 and Podman.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

The second command downloads the browser used by the component tests. On Arch Linux, that browser also
needs `at-spi2-core`, `libxcomposite`, `libxdamage`, `libxkbcommon` and `alsa-lib`.

PocketBase runs in a second terminal:

```bash
pnpm pocketbase
```

### Set up Discord login once

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications)
   with the redirect `http://localhost:5173/login/callback`.
2. The first time PocketBase starts, it prints a link to create your admin account. In that
   link, replace `0.0.0.0:8080` with `localhost:8090`.
3. In the dashboard, open the `players` collection settings, then Options > OAuth2. Add Discord with your
   Client ID and Client Secret.
4. Open <http://localhost:5173/login>.

### Run the production version

```bash
pnpm build
ORIGIN=http://localhost:3000 node server.js
```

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

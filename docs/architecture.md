# Architecture

This is the agreed plan. Steps 1 to 6 of the build order are written. Update this file when the
code differs.

## Overview

```text
Browser ── HTTP + WebSocket ──> Game app (SvelteKit + game server) ── HTTP ──> PocketBase
```

| Part        | Responsible for                                        |
| ----------- | ------------------------------------------------------ |
| Browser     | Drawing the board, sending directions and room actions |
| SvelteKit   | Pages, Discord login, scoreboard                       |
| Game server | Rooms, live matches, WebSocket connections             |
| Game rules  | Moves, crashes, items, points                          |
| PocketBase  | Accounts, matches, results                             |

SvelteKit and the game server run in the same Node process.

## Where code goes

| Path              | Content                                                    |
| ----------------- | ---------------------------------------------------------- |
| `src/lib/game/`   | Game rules and message types. Shared with the browser.     |
| `src/lib/ui/`     | Components and keyboard keys.                              |
| `src/lib/server/` | Game server and PocketBase access. Never sent to browsers. |
| `src/routes/`     | Pages and login endpoints                                  |
| `pocketbase/`     | Dockerfile, `pb_migrations/` and `pb_hooks/`               |

## Game rules

- One function takes the current match state, the players' directions and a source of randomness,
  then returns the next state.
- Time is counted in ticks, 40 per second. A normal snake moves every 5 ticks, which leaves room for
  faster and slower snakes.
- Each snake has its own speed from the start. Speed boost and "slow the others" depend on it.
- An item definition says who it affects, for how long, and what it changes. Crash checks and speed
  read the active effects of a snake.

## WebSocket

- SvelteKit has no built-in WebSocket support, so `src/hooks.server.ts` creates the game server and
  puts it on `globalThis`. Whoever owns the HTTP server passes `/ws` connections to it: `server.js`
  in production, a small plugin in `vite.config.ts` in development.
- Production starts with `node server.js`. `pnpm preview` and `node build` have no WebSocket.
- On connection, the server checks the `Origin` header, then the login cookie. Browsers do not apply
  CORS to WebSockets.
- Every incoming message is validated before use.
- `/ws` is a practice match, and `/ws?room=CODE` joins a room.
- A lost network does not close a WebSocket, so the server pings every 5 seconds and drops connections
  that do not answer. The browser reconnects by itself, except after the codes in `closeCodes`.
- Rooms live in the memory of the game server (`src/lib/server/rooms.ts`). A restart loses them.

## Interface

- `Cabinet.svelte` is the frame of every page. Its `actions` are the round buttons on the control panel, six
  at most. The buttons without an action stay dark. Sizes are in `rem`, and the root font size follows the window
  (`global.css`), so the whole machine grows and shrinks as one.
- `LiveMatch` compares each match message with the one before to find what just happened: an apple eaten, a
  crash, the start. The server sends no message for these.
- The images in `src/lib/assets/pixel/` are SVG files. A new item needs one line in `item-sprites.ts`.
- Vite compiles the CSS with Lightning CSS (`css.transformer`), an option Vite still calls experimental.

## Login

1. The browser asks SvelteKit to log in with Discord.
2. Discord sends the browser back to a SvelteKit page with a code.
3. SvelteKit exchanges that code with PocketBase (`auth-with-oauth2`).
4. SvelteKit stores the PocketBase token in a secure, `HttpOnly` cookie.

`src/hooks.server.ts` checks the cookie on each request and fills `locals.player`. The game server
checks it when a WebSocket opens. A refused token logs the player out, but a PocketBase that does not
answer keeps the cookie.

PocketBase calls this the manual code exchange. To check a token, call `auth-refresh`: PocketBase has
no separate endpoint for it.

## Data

- PocketBase stores players, matches and results. Only the server can write matches and results.
- The game saves a match with one request to `/api/matches`, a route in `pocketbase/pb_hooks/matches.pb.js`.
  It saves everything or nothing, and ignores a match it already has. The request carries `GAME_SECRET`,
  so the game needs no admin account. Without that variable, PocketBase refuses every match.
- `scoreboard` is a view collection: PocketBase adds up the results at each read.
- Every database change is a file in `pocketbase/pb_migrations/`. PocketBase applies new ones when it
  starts, and creates them when you change a collection in the local dashboard.
- On your PC, the Discord Client ID and Secret are typed into the PocketBase dashboard. They stay in its
  database: PocketBase leaves them out of migration files (checked with 0.43.3). On Tenkai,
  `pocketbase/pb_hooks/` reads them from `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET` at startup.
- PocketBase stops briefly during its own deploys and Tenkai's daily backup, so the game tries again until
  a match is saved. A match still waiting is lost if the game restarts too.

## Local setup

`pnpm pocketbase` runs PocketBase in Podman from the same Dockerfile as production, pinned to 0.43.3.
Its data is in the Podman volume `svelte-snake-pocketbase`. The game finds it at `POCKETBASE_URL`,
which defaults to `http://127.0.0.1:8090`.

To run the production build locally, set `ORIGIN=http://localhost:3000`. Without it, SvelteKit assumes
HTTPS and refuses the login form.

## CI and deployment

GitHub Actions, in two stages:

1. **Test**, on every push and every branch. Separate jobs for type check, tests, lint and audit. The
   audit only warns.
2. **Deploy**, on `main` only, after type check, tests and lint pass. Build the images, push them to
   GHCR, then call `TenkaiCloud/deploy-action`, which waits for the result and fails if it fails.

| Tenkai app | Notes                                                                                                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Game       | Web application, one instance only. A deploy ends the matches in progress. Needs `POCKETBASE_URL` and `GAME_SECRET`.                                                                                                                       |
| PocketBase | Worker without a public address, reached by the game at its internal address on port 8080. Keeps `/pb/pb_data`. Needs the same `GAME_SECRET`. Deployed before the game, and only when `pocketbase/` changes, because each deploy stops it. |

Images are built for x86-64, the server's architecture. Secrets live in GitHub Actions secrets and
Tenkai variables.

## Build order

Finish each step, deployed on Tenkai, before the next one.

| Step | Content                  | Done when                                                         |
| ---: | ------------------------ | ----------------------------------------------------------------- |
|    1 | WebSocket test on Tenkai | A deployed page exchanges messages and stays connected 10 minutes |
|    2 | Game rules and solo play | One snake follows every board and crash rule                      |
|    3 | Discord login            | A player logs in, reloads, and is still logged in                 |
|    4 | Rooms and multiplayer    | Four browsers finish a match from a shared link                   |
|    5 | Results and scoreboard   | A finished match changes the public scoreboard                    |
|    6 | Arcade style             | Every page follows the style in the game rules                    |
|    7 | Power-ups                | All four work without special cases in the game loop              |

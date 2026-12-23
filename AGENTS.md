# Svelte Snake

Multiplayer snake for 2 to 4 friends. The first to eat 10 apples wins. It is a project to learn
PocketBase and WebSockets: keep the foundations clean and leave large-scale concerns out.

SvelteKit 3 on Node, a WebSocket game server in the same process, and PocketBase for accounts and
scores. Both are deployed on Tenkai from GitHub.

## Read before you work

- [docs/game-rules.md](docs/game-rules.md): before changing anything a player can see or score.
- [docs/architecture.md](docs/architecture.md): before adding a file, a network message, a
  collection or a CI job. It also holds the build order.
- [docs/glossary.md](docs/glossary.md): before naming a type, a message or a collection.
- [docs/decisions/](docs/decisions/): before replacing a tool or moving a responsibility. Add a
  file when a new choice is hard to reverse.

When a rule is listed under "Open details", ask the owner before building it, then move the answer
into the rules.

## Rules

- **The server decides.** Browsers send only directions and room actions. Moves, crashes, apples
  and points are computed on the server.
- **Game rules are pure TypeScript.** They import nothing from SvelteKit, `ws` or PocketBase. Time
  and randomness come in as arguments, so every test gives the same result.
- **Test first for game rules.** Write the failing test, then the rule.
- **The apple is an item like any other.** New items are new definitions. If one needs a special
  case in the game loop, fix the item design instead.
- **The browser talks only to SvelteKit.** PocketBase is called from server code.
- **Read each generated PocketBase migration before it is committed.** This repo is public, and a
  dashboard change could write a secret into the file.
- **`.env.test` is not ignored by git.** Put only throwaway values in it.

## PocketBase documentation

- Reference: <https://pocketbase.io/docs/>
- Source, releases and changelog: <https://ganigeorgiev.com/pocketbase/pocketbase> (needs a browser
  with JavaScript).
- The GitHub repo `pocketbase/pocketbase` is archived and out of date.
- The version is pinned to 0.43.3. The owner reads the changelog before any upgrade.

## Before you say a change is done

Run `pnpm check`, `pnpm test` and `pnpm lint`, and report any failure with its output.

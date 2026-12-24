# Game rules

This file is the source of truth for how the game plays. Words in **bold** are defined in the
[glossary](glossary.md).

## Match

- A **match** has 2 to 4 **players**.
- A player creates a **room** and shares its link. A room holds 4 players at most.
- The room's **leader** starts the match, with at least 2 connected players. The leader is the player
  who has been in the room the longest, so its creator at first.
- A 3-second countdown runs before the snakes move.
- A player who arrives during a match watches it and plays the next one.
- After a match, everyone stays in the room and the leader can start another.
- Playing requires a Discord login.
- The first player to eat 10 apples wins, and the match ends.
- If players reach 10 on the same move, the match continues until one is ahead.

## Board

- Everyone shares one **board** of 32 × 32 cells.
- Snakes start with 3 cells and grow by one cell per apple.
- Snakes make 8 moves per second. This speed stays constant.
- Steering straight back into your own neck is ignored.
- There are as many apples on the board as players. Any player can eat any apple.
- An eaten apple is replaced at once on a random free cell.

The numbers on this page are starting values. Tune them by playing: change them in
`src/lib/game/settings.ts`, then here.

## Crash

- A snake **crashes** when its head hits a wall, its own body or another snake.
- When two heads meet, both snakes crash.
- A crashed snake **respawns** with 3 cells after 2 seconds, in a random free area away from other
  heads. The player keeps their apple count.

## Leaving

- A disconnected player has 15 seconds to come back, and keeps their apples. Their snake leaves the
  board, then respawns 2 seconds after they return.
- After 15 seconds, they **forfeit**.
- If only one player remains, that player wins, including the points for opponents who forfeited.
- If everyone leaves, the match is cancelled and nothing is saved.
- Opening the game in a second tab moves the player there and closes the first one.

## Points

| Event                         | Points |
| ----------------------------- | -----: |
| Each apple eaten              |     10 |
| Winning, per opponent beaten  |    100 |
| Forfeit, for the entire match |      0 |

Everyone who finishes the match keeps their apple points, including the losers.

Example with 4 players: the winner gets 10 × 10 + 3 × 100 = 400. A loser with 6 apples gets 60.

## Practice

A player can practise alone. It gives no points and is not saved.

## Scoreboard

One public, all-time ranking by total points, with wins and matches played. Every match is saved, so
other rankings can be added later. The page shows the 100 best players.

## Controls

Keyboard only: arrow keys, WASD and ZQSD. The scoreboard must also work on a phone.

## Items

Version 1 has one **item**, the apple. The design must also support these **power-ups**:

| Power-up        | Affects      | Changes                         |
| --------------- | ------------ | ------------------------------- |
| Speed boost     | The eater    | Moves per second                |
| Shield          | The eater    | What happens on a crash         |
| Ghost           | The eater    | What the snake can pass through |
| Slow the others | Other snakes | Moves per second                |

## Style

- The window is an arcade cabinet: the screen shows the game. Under it, the control panel has a
  joystick that follows the player's keys, and six round buttons, lit when they do something. The machine is
  the same on every page: only the screen changes. Behind it is a purple arcade room.
- The screen is curved glass, with light reflections and scanlines that never hide a snake.
- Text is in JetBrains Mono. Pixel letters are only for the title, the countdown and the points.
- One colour per snake, easy to tell apart, everywhere the player appears.
- Eating an apple shows its points above the snake, in the snake's colour.

## Open details

These are not decided. Each has a proposal. Ask the owner before building it.

| Question                                              | Proposal                     |
| ----------------------------------------------------- | ---------------------------- |
| Duration, frequency and exact effect of each power-up | Decide at the power-ups step |

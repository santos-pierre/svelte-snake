# Game rules

This file is the source of truth for how the game plays. Words in **bold** are defined in the
[glossary](glossary.md).

## Match

- A **match** has 2 to 4 **players**.
- A player creates a **room** and shares its link. The match starts from that room.
- Playing requires a Discord login.
- The first player to eat 10 apples wins, and the match ends.

## Board

- Everyone shares one **board** of 32 × 32 cells.
- Snakes make 8 moves per second. This speed stays constant.
- There are as many apples on the board as players. Any player can eat any apple.
- An eaten apple is replaced at once on a random free cell.

Board size and speed are starting values. Tune them by playing.

## Crash

- A snake **crashes** when its head hits a wall, its own body or another snake.
- When two heads meet, both snakes crash.
- A crashed snake **respawns** small after 2 seconds. The player keeps their apple count.

## Leaving

- A disconnected player has 15 seconds to come back, and keeps their apples.
- After 15 seconds, they **forfeit**.
- If only one player remains, that player wins.

## Points

| Event                         | Points |
| ----------------------------- | -----: |
| Each apple eaten              |     10 |
| Winning, per opponent beaten  |    100 |
| Forfeit, for the entire match |      0 |

Everyone who finishes the match keeps their apple points, including the losers.

Example with 4 players: the winner gets 10 × 10 + 3 × 100 = 400. A loser with 6 apples gets 60.

## Scoreboard

One public, all-time ranking by total points, with wins and matches played. Every match is saved, so
other rankings can be added later.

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

- Old-school arcade: black background, green interface, light scanlines.
- Monospaced pixel font everywhere.
- One colour per snake, easy to tell apart.

## Open details

These are not decided. Each has a proposal. Ask the owner before building it.

| Question                                                 | Proposal                                        |
| -------------------------------------------------------- | ----------------------------------------------- |
| Two players eat their 10th apple on the same move        | Keep playing until one is ahead                 |
| Who starts the match                                     | The player who created the room                 |
| Snake length at the start and after a respawn            | 3 cells                                         |
| Where a snake respawns                                   | A random free area, away from other heads       |
| The snake of a disconnected player during the 15 seconds | Removed from the board, then respawns on return |
| Does an opponent who forfeited count as beaten           | Yes                                             |
| Everyone disconnects                                     | The match is cancelled and nothing is saved     |
| A player steers straight back into their own neck        | The input is ignored                            |
| Duration, frequency and exact effect of each power-up    | Decide at the power-ups step                    |

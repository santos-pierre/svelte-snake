# Glossary

The words this project uses in code, documentation and the interface.

## People

**Player**:
A person logged in with Discord who takes part in a match.
_Avoid_: User, client

**Opponent**:
Any other player in the same match.
_Avoid_: Enemy

**Winner**:
The player who eats 10 apples first, or the last one remaining.

## Play

**Room**:
The place where players gather through a shared link before a match.
_Avoid_: Lobby, channel

**Leader**:
The player who can start a match in a room: the one who has been there the longest.
_Avoid_: Host, owner, admin

**Match**:
One game from start to winner, with 2 to 4 players.
_Avoid_: Game, round, session

**Board**:
The grid of cells shared by every snake in a match.
_Avoid_: Map, arena

**Snake**:
The body a player steers. A player keeps the same snake identity after a respawn.

**Move**:
One step of one snake to the next cell.

**Crash**:
A snake's head hitting a wall or a snake.
_Avoid_: Death, kill

**Respawn**:
The return of a crashed snake to the board.

**Forfeit**:
Losing a match by staying disconnected for more than 15 seconds.
_Avoid_: Quit, abandon

## Items

**Item**:
Anything on the board that a snake can eat.
_Avoid_: Pickup, bonus

**Apple**:
The item that counts towards winning.
_Avoid_: Food, fruit

**Power-up**:
An item that gives an effect instead of counting towards winning.

**Effect**:
A temporary change to one or more snakes, caused by a power-up.
_Avoid_: Buff, debuff

## Results

**Points**:
What a player earns from a match.

**Result**:
The saved outcome of one player in one match: apples, points, and whether they won.

**Scoreboard**:
The public ranking of players by total points.
_Avoid_: Leaderboard, ranking

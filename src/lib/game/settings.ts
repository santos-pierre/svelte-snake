export const settings = {
	/** Cells on each side of the board. */
	boardSize: 32,
	movesPerSecond: 8,
	applesToWin: 10,
	applesPerPlayer: 1,
	/** Cells of a snake at the start and after a respawn. */
	startLength: 3,
	respawnSeconds: 2,
	countdownSeconds: 3,
	/** Time to come back after a lost connection, before a forfeit. */
	reconnectSeconds: 15,
	minPlayers: 2,
	maxPlayers: 4,
	pointsPerApple: 10,
	pointsPerOpponent: 100,
	/** Free cells in front of a snake when it appears. */
	freeCellsAhead: 8,
	/** Cells between a snake that appears and the other heads. */
	distanceFromHeads: 8
};

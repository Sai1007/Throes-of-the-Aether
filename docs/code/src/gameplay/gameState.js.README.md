# gameState.js README

Stores square coordinates, starting rows, and obstacles. It decides whether a board square can be occupied.

[Open the source](../../../../src/gameplay/gameState.js) · [Back to Combat and movement](../../../areas/combat-and-movement.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Stores square coordinates, starting rows, and obstacles.

### 003 · `Board dimensions`

Defines the size of the playable grid. Changing it affects gameplay and may require updating layout and camera assumptions.

### 004 · `startPosition`

Look up the default square for the requested player seat.

### 005 · `deploymentRows`

List the two rows on this player's side where the fighter may start.

### 006 · `isInsideGrid`

Check that both coordinates are whole numbers and inside the playable board.

### 007 · `expandObstacles`

Turn each wall or pillar description into a list of blocked board squares.

### 008 · `cells.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 009 · `isObstacle`

Tell the rules whether this square contains a wall or pillar.

### 010 · `cells.some`

Check whether the list meets the condition used here.

### 011 · `isOccupied`

Check whether a fighter already stands on the square, optionally ignoring one fighter.

### 012 · `Object.entries(gameState.players).some`

Check whether the list meets the condition used here.

### 013 · `getPlayerIdAt`

Find which fighter owns the requested square.

### 014 · `Object.entries(gameState.players) .find`

Return the first entry that satisfies this condition.

### 015 · `isTileAvailable`

Accept only a square inside the board that contains neither a blocker nor another fighter.

### 016 · `canDeploy`

Keep only squares that satisfy the board rules.

### 017 · `deployPlayer`

Allow starting placement only before the match begins and before the fighter locks in.

### 018 · `setPlayerPosition`

Change a fighter's coordinates only if the target square is available.

### 019 · `setObstacles`

Validate the layout before using it as this match's set of obstacles.

### 020 · `cells.some`

Check whether the list meets the condition used here.

### 021 · `next.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 022 · `getPlayer`

Look up the board entry for a player seat.

### 023 · `showGameState`

Print a readable copy of the current board for debugging.


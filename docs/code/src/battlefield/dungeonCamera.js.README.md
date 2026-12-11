# dungeonCamera.js README

Keeps the tactical camera framed on the fighter and portions of the board, even near edges.

[Open the source](../../../../src/battlefield/dungeonCamera.js) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Keeps the tactical camera framed on the fighter and portions of the board, even near edges.

### 003 · `framing`

Frame the player's part of the room. Near an edge, keep tiles visible rather than centering the fighter at all costs.

### 004 · `clamp`

Keep a number within the limits used by this calculation.


# blueprintArena.js README

Builds the visible stonework for walls and pillars from an obstacle description. It does not decide which squares block movement.

[Open the source](../../../../../src/battlefield/art/blueprintArena.js) · [Back to Battlefield design](../../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Builds the visible stonework for walls and pillars from an obstacle description.

### 003 · `build`

Turn a wall or pillar entry into visible layers of stone, including chipped edges and details.

### 004 · `put`

Add one stone, ruin, or scenery piece with a size and position.

### 005 · `tier`

Add a centered layer to the top or base of the stone pillar.


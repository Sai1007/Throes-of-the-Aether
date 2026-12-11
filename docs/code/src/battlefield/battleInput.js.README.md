# battleInput.js README

Translates keyboard input into camera-relative directions and tests whether a mouse click would hit a fighter.

[Open the source](../../../../src/battlefield/battleInput.js) · [Back to Combat and movement](../../../areas/combat-and-movement.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Translates keyboard input into camera-relative directions and tests whether a mouse click would hit a fighter.

### 003 · `direction`

Translate a key into a board direction based on the current camera, not the fighter's facing.

### 004 · `step.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 005 · `rayHitsUnit`

Test whether the imaginary line from a mouse click crosses the fighter's clickable space.


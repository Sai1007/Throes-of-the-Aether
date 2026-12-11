# layout.js README

Defines the fixed dungeon obstacle layout and generates connected alternatives for the offline preview.

[Open the source](../../../../src/battlefield/layout.js) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Defines the fixed dungeon obstacle layout and generates connected alternatives for the offline preview.

### 003 · `key`

Turn a pair of board coordinates into a stable label for lookups.

### 004 · `neighbors`

List adjacent squares for checking routes through the layout.

### 005 · `[[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]] .filter`

Keep only entries that pass this condition.

### 006 · `connected`

Check that the open area of the board remains connected when obstacles are placed.

### 007 · `obstacles.flatMap`

Store the calculated value for the next step.

### 008 · `generateLayout`

Build an alternate playable layout for the preview, keeping routes around obstacles.

### 009 · `cells.some`

Check whether the list meets the condition used here.

### 010 · `cells.forEach`

Build or update one entry at a time.

### 011 · `obstacles.some`

Check whether the list meets the condition used here.

### 012 · `[...occupied].filter`

Keep only entries that pass this condition.

### 013 · `referenceLayout`

Return the fixed dungeon battlefield; both connected players get this same layout from the host.


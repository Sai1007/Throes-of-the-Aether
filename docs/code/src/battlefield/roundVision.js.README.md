# roundVision.js README

Computes the client-side sight fade and wall occlusion. It affects what gets drawn, not what the host sends.

[Open the source](../../../../src/battlefield/roundVision.js) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Computes the client-side sight fade and wall occlusion.

### 003 · `length`

Measure straight-line distance in the ground plane.

### 004 · `tile`

Convert a sampled coordinate into the square that contains it.

### 005 · `outside`

Check whether a tile falls beyond the board edges.

### 006 · `cellKey`

Turn a pair of board coordinates into a stable label for lookups.

### 007 · `strength`

Fade sight gradually with distance and use the fighter's facing, not the camera angle.

### 008 · `openRay`

Follow a straight line from the fighter to see if an obstacle blocks sight.

### 009 · `blockers`

Build a lookup of the squares occupied by sight-blocking walls and pillars.

### 010 · `mask`

Make a small visibility image the renderer uses to light or darken the floor.

### 011 · `seesTarget`

Check whether the target is within sight and not hidden behind a blocker.

### 012 · `facingTracker`

Remember which way each fighter faced after its latest move or aimed action.

### 013 · `update`

Record a new fighter facing from recent movement and attack cues.

### 014 · `angle`

Read the fighter's last saved facing angle.


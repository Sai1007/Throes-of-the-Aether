# combatCamera.js README

Controls the optional momentary attack close-up and restores the tactical view.

[Open the source](../../../../src/battlefield/combatCamera.js) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Controls the optional momentary attack close-up and restores the tactical view.

### 003 · `smooth`

Smooth the start and end of a transition instead of changing at a constant rate.

### 004 · `mix`

Blend from the first value toward the second by the given fraction.

### 005 · `create`

Create a controller that can remember and sample a temporary camera shot.

### 006 · `observe`

When a new visible attack arrives, start a temporary closer shot of the fighters.

### 007 · `sample`

Blend into and out of the close-up while keeping the original tactical view to return to.

### 008 · `base.target.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 009 · `cancel`

End the temporary close-up and let the camera return to its normal view.


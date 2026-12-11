# roundVision.test.js README

Checks visibility and obstacles. These tests verify behavior; they are not part of what the player sees.

[Open the source](../../../tests/roundVision.test.js) · [Back to Tests](../../areas/tests.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `targets`

Support the test checks here by handling targets.

### 002 · `Test: the field is clear nearby, fades in every direction and reaches slightly farther forward`

Verify this behavior: the field is clear nearby, fades in every direction and reaches slightly farther forward.

### 003 · `Test: a wall itself is visible; beyond it and across covered corners are blocked`

Verify this behavior: a wall itself is visible; beyond it and across covered corners are blocked.

### 004 · `at`

Place a mesh point relative to a named joint.

### 005 · `Test: facing tracks the last leg of an accepted move; camera angle is not an input`

Verify this behavior: facing tracks the last leg of an accepted move; camera angle is not an input.

### 006 · `Test: the new far edge is sampled on the same tile scale`

Verify this behavior: the new far edge is sampled on the same tile scale.

### 007 · `Test: a two-tile wall breaks sight behind both of its tiles`

Verify this behavior: a two-tile wall breaks sight behind both of its tiles.


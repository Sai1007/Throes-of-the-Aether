# battleInput.test.js README

Checks keyboard and click targeting. These tests verify behavior; they are not part of what the player sees.

[Open the source](../../../tests/battleInput.test.js) · [Back to Tests](../../areas/tests.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Test: WASD and arrows follow the view throughout a full orbit`

Verify this behavior: WASD and arrows follow the view throughout a full orbit.

### 002 · `[-z,x].map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 003 · `[-x,-z].map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 004 · `Test: opponent picking finds body height but misses neighboring cells`

Verify this behavior: opponent picking finds body height but misses neighboring cells.


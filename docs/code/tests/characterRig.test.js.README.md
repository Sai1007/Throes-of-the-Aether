# characterRig.test.js README

Checks fighter joints and animation. These tests verify behavior; they are not part of what the player sees.

[Open the source](../../../tests/characterRig.test.js) · [Back to Tests](../../areas/tests.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `multiply`

Support the test checks here by handling multiply.

### 002 · `translate`

Build a matrix or offset that moves a shape without changing its shape.

### 003 · `rotate`

Build a matrix that rotates a shape around its axes.

### 004 · `position`

Support the test checks here by handling position.

### 005 · `joint`

Support the test checks here by handling joint.

### 006 · `Test: all replaceable art parts attach to stable joints and use positive dimensions`

Verify this behavior: all replaceable art parts attach to stable joints and use positive dimensions.

### 007 · `rig.joints.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 008 · `part.size.every`

Check whether the list meets the condition used here.

### 009 · `Test: rotating a shoulder carries its elbow, wrist and weapon grip but leaves other arm and feet alone`

Verify this behavior: rotating a shoulder carries its elbow, wrist and weapon grip but leaves other arm and feet alone.

### 010 · `Test: walk follows a corner tile instead of cutting diagonally, then queues arm action`

Verify this behavior: walk follows a corner tile instead of cutting diagonally, then queues arm action.

### 011 · `draw`

Support the test checks here by handling draw.

### 012 · `Test: victim reacts after the attack starts; finished and reset snapshots use the correct pose`

Verify this behavior: victim reacts after the attack starts; finished and reset snapshots use the correct pose.

### 013 · `draw`

Support the test checks here by handling draw.

### 014 · `Test: walk eases in and out, turns continuously, and keeps original sight heading`

Verify this behavior: walk eases in and out, turns continuously, and keeps original sight heading.

### 015 · `draw`

Support the test checks here by handling draw.

### 016 · `Test: Air displacement and the sword lunge interpolate without changing the authoritative tile`

Verify this behavior: Air displacement and the sword lunge interpolate without changing the authoritative tile.

### 017 · `Test: fighter has a weighted undersuit, genuine folded cloth and both approved weapons`

Verify this behavior: fighter has a weighted undersuit, genuine folded cloth and both approved weapons.

### 018 · `mesh.vertices.some`

Check whether the list meets the condition used here.

### 019 · `mesh.vertices.filter`

Keep only entries that pass this condition.

### 020 · `mesh.ranges.every`

Check whether the list meets the condition used here.

### 021 · `art.weapons.Sword.some`

Check whether the list meets the condition used here.

### 022 · `art.weapons.Staff.some`

Check whether the list meets the condition used here.

### 023 · `Test: live mesh stays finite through all animations and follows the character, not the camera`

Verify this behavior: live mesh stays finite through all animations and follows the character, not the camera.

### 024 · `out.some`

Check whether the list meets the condition used here.

### 025 · `Test: ready stance breathes gently without lifting the planted fighter root`

Verify this behavior: ready stance breathes gently without lifting the planted fighter root.

### 026 · `Test: ready stance places one foot ahead of the other and lowers the hips near the floor`

Verify this behavior: ready stance places one foot ahead of the other and lowers the hips near the floor.


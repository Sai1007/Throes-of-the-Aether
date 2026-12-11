# battleMotionFx.test.js README

Checks dash and attack effects. These tests verify behavior; they are not part of what the player sees.

[Open the source](../../../tests/battleMotionFx.test.js) · [Back to Tests](../../areas/tests.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `pose`

Support the test checks here by handling pose.

### 002 · `shapes`

Check the expected result or report a test failure.

### 003 · `effect.forEach`

Check the expected result or report a test failure.

### 004 · `x.size.every`

Check whether the list meets the condition used here.

### 005 · `Test: all phases and both weapons emit finite, bounded, distinguishable effects`

Verify this behavior: all phases and both weapons emit finite, bounded, distinguishable effects.

### 006 · `Test: no impact or ranged cast is drawn toward a hidden target`

Verify this behavior: no impact or ranged cast is drawn toward a hidden target.

### 007 · `sourceOnly.every`

Check whether the list meets the condition used here.

### 008 · `Test: normal attacks, arming, and short-lived effects are distinct and expire`

Verify this behavior: normal attacks, arming, and short-lived effects are distinct and expire.

### 009 · `Test: dash never shortcuts a corner or changes sight, and reduced motion has no dust/trail`

Verify this behavior: dash never shortcuts a corner or changes sight, and reduced motion has no dust/trail.

### 010 · `go`

Support the test checks here by handling go.


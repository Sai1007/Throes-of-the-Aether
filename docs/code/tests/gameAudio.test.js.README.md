# gameAudio.test.js README

Checks music and sound cue behavior. These tests verify behavior; they are not part of what the player sees.

[Open the source](../../../tests/gameAudio.test.js) · [Back to Tests](../../areas/tests.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `setup`

Support the test checks here by handling setup.

### 002 · `url`

Build the address of the selected local audio file.

### 003 · `makeAudio`

Create a browser audio player for a file.

### 004 · `play`

Support the test checks here by handling play.

### 005 · `pause`

Support the test checks here by handling pause.

### 006 · `addEventListener`

Support the test checks here by handling add event listener.

### 007 · `read`

Look up a preference stored in this browser.

### 008 · `write`

Save a preference in this browser.

### 009 · `hidden`

Report whether the browser tab is hidden.

### 010 · `hide`

Support the test checks here by handling hide.

### 011 · `Test: music waits for a gesture, swaps tracks once per phase, and pauses in hidden windows`

Verify this behavior: music waits for a gesture, swaps tracks once per phase, and pauses in hidden windows.

### 012 · `Test: mute persists and stops both music and a playing sound effect`

Verify this behavior: mute persists and stops both music and a playing sound effect.

### 013 · `clips.every`

Check whether the list meets the condition used here.

### 014 · `Test: sound respects visibility, consumes muted cues and does not replay polled snapshots`

Verify this behavior: sound respects visibility, consumes muted cues and does not replay polled snapshots.

### 015 · `clips.map`

Convert each input item into the value the surrounding code needs. Applies once per item.


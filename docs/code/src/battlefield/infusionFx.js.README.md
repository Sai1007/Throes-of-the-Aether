# infusionFx.js README

Defines the short-lived shapes and sound selection for elemental effects.

[Open the source](../../../../src/battlefield/infusionFx.js) · [Back to Audio and effects](../../../areas/audio-and-effects.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Defines the short-lived shapes and sound selection for elemental effects.

### 003 · `clamp`

Keep a number within the limits used by this calculation.

### 004 · `color`

Choose the element color during the visible part of the effect.

### 005 · `primitives`

Build the short-lived shapes for the different elemental effects on each animation frame.

### 006 · `add`

Append a drawable piece to the current effect.

### 007 · `slash`

Build the curved trail that follows an elemental sword swing.

### 008 · `audioController`

Turn an elemental animation cue into a matching sound clip.

### 009 · `toggle`

Flip the current on/off preference and refresh playback or the visible control.

### 010 · `cue`

Handle cue for this part of audio and effects.

### 011 · `Promise.resolve(current.play()).catch`

Ignore an optional operation failure so the rest of the game can continue.


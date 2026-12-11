# battleMotionFx.js README

Builds visual dash trails, infusion charge effects, and attack impacts. It never changes game rules.

[Open the source](../../../../src/battlefield/battleMotionFx.js) · [Back to Audio and effects](../../../areas/audio-and-effects.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Builds visual dash trails, infusion charge effects, and attack impacts.

### 003 · `clamp`

Keep a number within the limits used by this calculation.

### 004 · `mix`

Blend from the first value toward the second by the given fraction.

### 005 · `ease`

Smooth the start and end of an effect's movement or fade.

### 006 · `fade`

Reduce the effect's opacity over its intended lifetime.

### 007 · `point`

Group three coordinates into a point for drawing an effect.

### 008 · `emit`

Add a visible effect piece to the frame's draw list.

### 009 · `size.every`

Check whether the list meets the condition used here.

### 010 · `segment`

Center a tapered bar on the segment. X rotation tilts the local Z axis.

### 011 · `a.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 012 · `plane`

Sketch a ring or arc using short connected pieces.

### 013 · `dash`

Draw a short trail and puffs behind a moving fighter. The trail does not change how far the fighter can move.

### 014 · `charge`

Show elemental energy on the fighter while an infusion is armed.

### 015 · `strike`

Create the extra shapes for a weapon swing or elemental impact, without applying damage.

### 016 · `add`

Append a drawable piece to the current effect.

### 017 · `mark`

Draw a circular effect mark near the target.

### 018 · `path`

Find a point along the arc or trail used to draw the effect.

### 019 · `send`

Calculate where a traveling effect should be along its route.

### 020 · `hand.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 021 · `center.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 022 · `center.map`

Convert each input item into the value the surrounding code needs. Applies once per item.


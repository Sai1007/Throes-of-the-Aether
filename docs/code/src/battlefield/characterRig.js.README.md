# characterRig.js README

Stores fighter joints and converts accepted moves, strikes, and other cues into animated poses.

[Open the source](../../../../src/battlefield/characterRig.js) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Stores fighter joints and converts accepted moves, strikes, and other cues into animated poses.

### 003 · `clamp`

Keep a number within the limits used by this calculation.

### 004 · `mix`

Blend from the first value toward the second by the given fraction.

### 005 · `smooth`

Smooth the start and end of a transition instead of changing at a constant rate.

### 006 · `turnToward`

Rotate toward the target angle by the shortest direction.

### 007 · `walkFraction`

Ease only at path endpoints. Intermediate steps keep their speed and stay in their lanes.

### 008 · `blend`

Combine two fighter poses by blending their joint angles.

### 009 · `first.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 010 · `strike`

Ease the wind-up, accelerate into contact, and decelerate into the stance.

### 011 · `pose`

Pick joint angles for the current part of an animation, such as the wind-up or end of a strike.

### 012 · `compose`

Let a limb inherit its parent's movement so a grip and weapon follow the wrist and arm.

### 013 · `heading`

Find the facing angle from one square to another.

### 014 · `timeline`

Keep track of animation progress independently from the exact board positions used by the rules.

### 015 · `ingest`

Start new animations when an accepted action arrives in the latest match update.

### 016 · `sample`

Work out the fighter's position, facing, and pose at this exact frame.


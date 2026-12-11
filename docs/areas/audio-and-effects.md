# Audio and effects README

Music, sound effects, dash trails, and elemental visuals.

[Back to the main README](../../README.md)

## What do you want to change?

- **Change music or a sound effect:** [gameAudio.js README](../code/src/battlefield/gameAudio.js.README.md), `DOC 010`. Files and credits are in `src/battlefield/audio/`. Leave the rules alone if the change is only audible.
- **Change dash trails:** [battleMotionFx.js README](../code/src/battlefield/battleMotionFx.js.README.md), `DOC 013`. This changes the visual trail, not the fighter’s legal route or speed limit.
- **Change how elemental attacks look:** [battleMotionFx.js README](../code/src/battlefield/battleMotionFx.js.README.md), `DOC 015`. For the other elemental primitives use the infusion effects file below.

## All files in this part

- [src/battlefield/battleMotionFx.js](../code/src/battlefield/battleMotionFx.js.README.md) — Builds visual dash trails, infusion charge effects, and attack impacts. It never changes game rules.
- [src/battlefield/gameAudio.js](../code/src/battlefield/gameAudio.js.README.md) — Selects music, plays short cues, and observes the mute preference, browser interaction, and tab visibility.
- [src/battlefield/infusionFx.js](../code/src/battlefield/infusionFx.js.README.md) — Defines the short-lived shapes and sound selection for elemental effects.

# Tests README

Automated checks for the rules, rendering helpers, and local multiplayer.

[Back to the main README](../../README.md)

## What do you want to change?

- **Verify a change to stamina, damage, or turn rules:** [battleRules.test.js README](../code/tests/battleRules.test.js.README.md). Run `node --test tests/battleRules.test.js` from the project folder.
- **Verify host and client match handling:** [lanGameplay.test.js README](../code/tests/lanGameplay.test.js.README.md). Run the full suite with `node --test`, and use two devices for a physical LAN check.

## All files in this part

- [src/battlefield/tests/layout.test.js](../code/src/battlefield/tests/layout.test.js.README.md) — Checks arena connectivity. These tests verify behavior; they are not part of what the player sees.
- [src/character/character.test.js](../code/src/character/character.test.js.README.md) — Checks fighter stat helpers. These tests verify behavior; they are not part of what the player sees.
- [src/gameplay/gameState.test.js](../code/src/gameplay/gameState.test.js.README.md) — Checks board state and occupied tiles. These tests verify behavior; they are not part of what the player sees.
- [tests/battleInput.test.js](../code/tests/battleInput.test.js.README.md) — Checks keyboard and click targeting. These tests verify behavior; they are not part of what the player sees.
- [tests/battleMotionFx.test.js](../code/tests/battleMotionFx.test.js.README.md) — Checks dash and attack effects. These tests verify behavior; they are not part of what the player sees.
- [tests/battleRules.test.js](../code/tests/battleRules.test.js.README.md) — Checks legal actions, stamina, damage and turn order. These tests verify behavior; they are not part of what the player sees.
- [tests/blueprintArena.test.js](../code/tests/blueprintArena.test.js.README.md) — Checks wall and pillar meshes. These tests verify behavior; they are not part of what the player sees.
- [tests/characterRig.test.js](../code/tests/characterRig.test.js.README.md) — Checks fighter joints and animation. These tests verify behavior; they are not part of what the player sees.
- [tests/combatCamera.test.js](../code/tests/combatCamera.test.js.README.md) — Checks attack close-ups. These tests verify behavior; they are not part of what the player sees.
- [tests/deploymentRows.test.js](../code/tests/deploymentRows.test.js.README.md) — Checks starting squares and Ready behavior. These tests verify behavior; they are not part of what the player sees.
- [tests/dungeonCamera.test.js](../code/tests/dungeonCamera.test.js.README.md) — Checks camera framing at arena edges. These tests verify behavior; they are not part of what the player sees.
- [tests/loadout-matrix.test.js](../code/tests/loadout-matrix.test.js.README.md) — Checks all weapon / element pairings. These tests verify behavior; they are not part of what the player sees.
- [tests/gameAudio.test.js](../code/tests/gameAudio.test.js.README.md) — Checks music and sound cue behavior. These tests verify behavior; they are not part of what the player sees.
- [tests/infusionFx.test.js](../code/tests/infusionFx.test.js.README.md) — Checks elemental visuals. These tests verify behavior; they are not part of what the player sees.
- [tests/lanGameplay.test.js](../code/tests/lanGameplay.test.js.README.md) — Checks host and client match behavior. These tests verify behavior; they are not part of what the player sees.
- [tests/roundVision.test.js](../code/tests/roundVision.test.js.README.md) — Checks visibility and obstacles. These tests verify behavior; they are not part of what the player sees.
- [tests/ruinsBackdrop.test.js](../code/tests/ruinsBackdrop.test.js.README.md) — Checks decorative scenery. These tests verify behavior; they are not part of what the player sees.

# Battlefield design README

Tiles, walls, pillars, lighting, camera, fighter meshes, and battle presentation.

[Back to the main README](../../README.md)

## What do you want to change?

- **Change the floor texture or surface lighting:** [grid.js README](../code/src/battlefield/grid.js.README.md), `DOC 004`. For new artwork use `src/battlefield/art/blueprint-stone.png`; keep the atlas layout if you only want a texture replacement.
- **Move a wall or pillar on the actual board:** [layout.js README](../code/src/battlefield/layout.js.README.md), `DOC 013`. This changes which squares are blocked. Recheck movement and sight afterward.
- **Change how a wall or pillar looks:** [blueprintArena.js README](../code/src/battlefield/art/blueprintArena.js.README.md), `DOC 003`. Changes the stone pieces without moving the obstacle on the board.
- **Edit the decorative ruins outside the board:** [ruinsBackdrop.js README](../code/src/battlefield/art/ruinsBackdrop.js.README.md), `DOC 003`. These pieces are scenery; they do not block a move.
- **Change the live fighter:** [fighterMesh.js README](../code/src/battlefield/art/fighterMesh.js.README.md), `DOC 009`. For the menu portrait, use Menus and player setup.
- **Change camera framing:** [dungeonCamera.js README](../code/src/battlefield/dungeonCamera.js.README.md), `DOC 003`. For the automatic attack close-up, use [combatCamera.js README](../code/src/battlefield/combatCamera.js.README.md), `DOC 006`.
- **Change HP and stamina bar styling:** [battle-top-frame.css README](../code/src/battlefield/battle-top-frame.css.README.md), `DOC 009`–`DOC 011`. For bar placement and decoration only. HP and stamina values come from the rules and are displayed by grid.js.

## All files in this part

- [src/battlefield/art/blueprintArena.js](../code/src/battlefield/art/blueprintArena.js.README.md) — Builds the visible stonework for walls and pillars from an obstacle description. It does not decide which squares block movement.
- [src/battlefield/art/characterAppearance.js](../code/src/battlefield/art/characterAppearance.js.README.md) — Lists the armor palette, gear shapes, and offsets that attach to hands and limbs.
- [src/battlefield/art/fighterMesh.js](../code/src/battlefield/art/fighterMesh.js.README.md) — Builds the live fighter armor and cloth mesh and updates its vertices to follow the animated joints.
- [src/battlefield/art/ruinsBackdrop.js](../code/src/battlefield/art/ruinsBackdrop.js.README.md) — Defines the surrounding decorative ruins and background geometry. These shapes do not occupy playable squares.
- [src/battlefield/battle-top-frame.css](../code/src/battlefield/battle-top-frame.css.README.md) — Positions the live HP and stamina bars and the decorative top plaque.
- [src/battlefield/blueprint-hud.css](../code/src/battlefield/blueprint-hud.css.README.md) — Styles the battle screen with the gold frame, arrangement and colors from the design.
- [src/battlefield/characterRig.js](../code/src/battlefield/characterRig.js.README.md) — Stores fighter joints and converts accepted moves, strikes, and other cues into animated poses.
- [src/battlefield/combatCamera.js](../code/src/battlefield/combatCamera.js.README.md) — Controls the optional momentary attack close-up and restores the tactical view.
- [src/battlefield/deployment-options.css](../code/src/battlefield/deployment-options.css.README.md) — Styles the Ready and Change Position controls after a starting square is selected.
- [src/battlefield/dungeonCamera.js](../code/src/battlefield/dungeonCamera.js.README.md) — Keeps the tactical camera framed on the fighter and portions of the board, even near edges.
- [src/battlefield/grid.js](../code/src/battlefield/grid.js.README.md) — Connects the battle page to the rules and draws each WebGL frame. Look here for shaders, camera setup, board click handling, HUD updates, and drawing order.
- [src/battlefield/hud.css](../code/src/battlefield/hud.css.README.md) — Lays out the battle screen: status bars, panels, buttons, deployment prompts, and feedback.
- [src/battlefield/index.html](../code/src/battlefield/index.html.README.md) — Defines the visible battle page: health and stamina bars, turn controls, canvas, deployment prompts, and control panels.
- [src/battlefield/layout.js](../code/src/battlefield/layout.js.README.md) — Defines the fixed dungeon obstacle layout and generates connected alternatives for the offline preview.
- [src/battlefield/roundVision.js](../code/src/battlefield/roundVision.js.README.md) — Computes the client-side sight fade and wall occlusion. It affects what gets drawn, not what the host sends.

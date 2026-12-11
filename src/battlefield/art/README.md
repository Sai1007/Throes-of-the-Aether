# Character design workspace

The game uses articulated armored fighters. See `fighterMesh.js` for the visible armor meshes. Edit `characterAppearance.js` for the costume, proportions within a body part, palette, and weapon shape. The rig stays in `../characterRig.js`. Do not edit the move, attack, or networking code to change the character's look.

## Start here

1. Put your own concept sketches in `concepts/`. Keep final art original or appropriately licensed.
2. Open `../index.html` for an offline look at the current character. Use the mouse wheel to zoom and right-drag to pan. Refresh after making an art change.
3. Each part is `part(joint, offset, size, material, shape)`. Coordinates are relative to the joint, in tile units. +Y is up and +Z is forward; all size values should be positive.
4. Use `facet` for a beveled shape, `point` for a taper, or `box` for a straight-edged piece. Each part may use a defined palette key. `armor` inherits the player's side color in the game.
5. Keep each new part attached to the closest existing joint. A glove goes on a wrist, a forearm plate goes on an elbow, and a weapon goes on a grip. Swap models by replacing the part data; the animations refer to joints, not to individual triangles. Very different proportions may need joint offsets adjusted, but don't rename the joints.

| What's being drawn | Where to attach it |
| --- | --- |
| Main armor/ribcage, belt, helmet | `spine`, `pelvis`, `head` |
| Left/right upper arm and forearm | `shoulderL/R`, `elbowL/R` |
| Gloves, hands and thumbs | `wristL/R` |
| Sword, staff, or future prop | `gripR` (or `gripL` for an off-hand prop) |
| Thigh, shin, and boot | `hipL/R`, `kneeL/R`, `ankleL/R` |

Weapon rest angle is editable via `weaponOrientation`. Keep rigid parts separately attached so a custom sword moves with the wrist, and a custom boot moves with the ankle. A future imported mesh should similarly be split or weighted to these anchors. This build does not add a mesh importer or separate finger bones.

## Check your changes

Follow the quick match in [Quick Start](../../../QUICK_START.txt). Confirm that hands stay attached as the character walks, the weapon follows the striking wrist, and the guard/rest poses don't clip the armor. Test Sword and Staff and rotate the camera to look from both sides. The engine follows the accepted tile path; art must not change collision sizes or server rules.

## Battlefield blueprint rebuild

`blueprint-stone.png` is a new, original generated 4 × 4 material atlas for the floor, cut stone and cliff faces. The blueprint is a visual target, not a layered screenshot used by the game. `blueprintArena.js`, the ravine geometry, and the fighter mesh attachments create the visible 3D scene without changing the collision footprints or the animation rig.

# Battlefield graphics

The game uses a 10 × 10 dungeon arena. The host supplies the
layout in multiplayer so both players use the same tiles and obstacles.

- `grid.js` draws the scene in WebGL. It transforms mesh vertices and
  applies lighting using surface normals. `art/blueprintArena.js` defines
  the stonework scene, and the stone atlas supplies surface textures.
- `characterRig.js` animates parent-child joints. `art/fighterMesh.js`
  attaches the armor, and the weapon follows the grip through the swing.
- The camera supports tactical and perspective views. A combat close-up
  frames a hit and then restores the tactical view. Each player controls
  their own camera independently of the match.
- Mouse picking maps clicks to tiles. The renderer animates the committed
  route but does not decide whether a move is legal or spend stamina.

For a demo, use **P** to switch projection and **R** to recenter. Use the
[project README](../../README.md) to launch a match and the
[fighter art notes](art/README.md) to change the character art.

For exact files and numbered edit points, open the [Battlefield Design README](../../docs/areas/battlefield-design.md).

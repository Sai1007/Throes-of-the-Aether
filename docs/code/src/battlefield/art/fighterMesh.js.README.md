# fighterMesh.js README

Builds the live fighter armor and cloth mesh and updates its vertices to follow the animated joints.

[Open the source](../../../../../src/battlefield/art/fighterMesh.js) · [Back to Battlefield design](../../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Builds the live fighter armor and cloth mesh and updates its vertices to follow the animated joints.

### 003 · `sub`

Subtract one 3D point from another to obtain an offset.

### 004 · `a.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 005 · `cross`

Find a direction perpendicular to two input directions.

### 006 · `unit`

Scale a vector to length one for consistent direction or lighting math.

### 007 · `a.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 008 · `lerp`

Blend from the first value toward the second by the given fraction.

### 009 · `build`

Make armor, cloth, and weapon surfaces from points and triangles fitted around the fighter's joints.

### 010 · `o.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 011 · `Object.keys(materials).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 012 · `v`

Record a mesh point and which joints will move it.

### 013 · `at`

Place a mesh point relative to a named joint.

### 014 · `[x,y,z].map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 015 · `tri`

Add one triangle and calculate the surface direction for lighting.

### 016 · `q`

Draw a four-corner patch as two triangles.

### 017 · `shell`

Join rings of points to create a curved surface such as a helmet or armored plate.

### 018 · `rows.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 019 · `Array.from`

Build or update one entry at a time.

### 020 · `patch`

Draw a small panel with its corners ordered to face outward.

### 021 · `(winding<0?[d,c,b,a]:[a,b,c,d]).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 022 · `front`

Fill a flat visible surface using triangles connected to its first corner.

### 023 · `vertices.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 024 · `pin`

Add a small decorative pin to the armor.

### 025 · `atAngle`

Find one point around the rim of the decorative pin.

### 026 · `band`

Build a curved armor band from rows of sample points.

### 027 · `vtx`

Calculate a point around one row of the curved band.

### 028 · `panel`

Shape one point of the curved armor panel.

### 029 · `drape`

Shape the cape as a folded sheet rather than a flat rectangle.

### 030 · `cv`

Calculate a cape point and retain how far it is from the top for animation.

### 031 · `Object.values(batches).flat().map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 032 · `skin`

Move surface points with the animated joints and add a small amount of cape motion.


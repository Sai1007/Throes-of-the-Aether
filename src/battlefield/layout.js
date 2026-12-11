/*
 * Random obstacle layout, separate from WebGL drawing. A LAN host generates
 * one shared map on launch; rematches use that map until the host restarts.
 * Offline players get a local layout.
 */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function (root, factory) {
  const node=typeof module!=='undefined' && module.exports;
  const state=node?require('../gameplay/gameState.js'):root.GameState;
  const api = factory(state.gameState.gridSize);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BattlefieldLayout = api;
})(typeof window !== 'undefined' ? window : globalThis, /* DOC 002 — Defines the fixed dungeon obstacle layout and generates connected alternatives for the offline preview. */function (SIZE) {
  const key = /* DOC 003 — Turn a pair of board coordinates into a stable label for lookups. */(x, z) => `${x},${z}`;
  const neighbors = /* DOC 004 — List adjacent squares for checking routes through the layout. */(x, z) => [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]
    .filter(/* DOC 005 — Keep only entries that pass this condition. */([nx, nz]) => nx >= 0 && nx < SIZE && nz >= 0 && nz < SIZE);

  // Ensures every non-obstacle tile is connected, so there are no trapped routes.
  // Check that the open area of the board remains connected when obstacles are placed.
  // DOC 006 — Check that the open area of the board remains connected when obstacles are placed.
  function connected(obstacles) {
    const blocked = new Set(obstacles.flatMap(/* DOC 007 — Store the calculated value for the next step. */o => {
      const cells = [];
      for (let i = 0; i < (o.length || 1); i++) {
        cells.push(key(o.x + (o.axis === 'x' ? i : 0), o.z + (o.axis === 'z' ? i : 0)));
      }
      return cells;
    }));
    let start = null;
    for (let z = 0; z < SIZE && !start; z++) {
      for (let x = 0; x < SIZE; x++) {
        if (!blocked.has(key(x, z))) { start = [x, z]; break; }
      }
    }
    if (!start) return false;
    const queue = [start], seen = new Set([key(...start)]);
    for (let i = 0; i < queue.length; i++) {
      const [x, z] = queue[i];
      for (const [nx, nz] of neighbors(x, z)) {
        const k = key(nx, nz);
        if (!blocked.has(k) && !seen.has(k)) { seen.add(k); queue.push([nx, nz]); }
      }
    }
    return seen.size === SIZE * SIZE - blocked.size;
  }

  // Build an alternate playable layout for the preview, keeping routes around obstacles.
  // DOC 008 — Build an alternate playable layout for the preview, keeping routes around obstacles.
  function generateLayout(random = Math.random) {
    // Keep two rows open at each end for deployment.
    // Generate 6–10 occupied tiles, made from 1-tile pillars and 1–2 tile walls.
    for (let attempt = 0; attempt < 250; attempt++) {
      const target = 6 + Math.floor(random() * 5);
      const obstacles = [], occupied = new Set();
      let failed = 0;
      while (occupied.size < target && failed < 200) {
        const type = random() < 0.48 ? 'pillar' : 'wall';
        const remaining = target - occupied.size;
        const length = type === 'wall' && remaining > 1 && random() < 0.65 ? 2 : 1;
        const axis = random() < 0.5 ? 'x' : 'z';
        const x = Math.floor(random() * (axis === 'x' ? SIZE - length + 1 : SIZE));
        const z = 2 + Math.floor(random() * (axis === 'z' ? SIZE - length - 3 : SIZE - 4));
        const cells = [];
        for (let i = 0; i < length; i++) {
          cells.push([x + (axis === 'x' ? i : 0), z + (axis === 'z' ? i : 0)]);
        }
        if (cells.some(/* DOC 009 — Check whether the list meets the condition used here. */([cx, cz]) => cz < 2 || cz >= SIZE - 2 || occupied.has(key(cx, cz)))) {
          failed++; continue;
        }
        cells.forEach(/* DOC 010 — Build or update one entry at a time. */([cx, cz]) => occupied.add(key(cx, cz)));
        obstacles.push({ x, z, type, length, axis });
      }
      // Require a real two-tile wall as a recognizable cover landmark.
      if (occupied.size !== target || !connected(obstacles) ||
          !obstacles.some(/* DOC 011 — Check whether the list meets the condition used here. */o=>o.type==='wall' && o.length===2)) continue;
      // The sides may differ, but neither side should monopolize cover.
      // Compare the two halves along Z, the axis separating the starting rows.
      const left = [...occupied].filter(/* DOC 012 — Keep only entries that pass this condition. */k => Number(k.split(',')[1]) < SIZE/2).length;
      const right = target - left;
      if (Math.abs(left - right) > 3) continue;
      return { size: SIZE, obstacles, obstacleTiles: target, deploymentRows: [0,1,SIZE-2,SIZE-1] };
    }
    // Use a known connected layout if all attempts fail, instead of looping forever.
    const obstacles = [
      {x:2,z:2,type:'pillar',length:1,axis:'x'},
      {x:7,z:7,type:'pillar',length:1,axis:'x'},
      {x:6,z:3,type:'pillar',length:1,axis:'x'},
      {x:3,z:6,type:'pillar',length:1,axis:'x'},
      {x:4,z:4,type:'wall',length:2,axis:'x'},
      {x:5,z:7,type:'pillar',length:1,axis:'x'}
    ];
    return { size: SIZE, obstacles, obstacleTiles: 7, deploymentRows: [0,1,SIZE-2,SIZE-1] };
  }
  // Court composition: two staggered low flanking walls, an open central
  // approach and three columns at the rear and broken near perimeter.
  // Return the fixed dungeon battlefield; both connected players get this same layout from the host.
  // DOC 013 — Return the fixed dungeon battlefield; both connected players get this same layout from the host.
  function referenceLayout() {
    // Positions correspond to the 10×10 dungeon draft, mirrored on Z
    // because this engine uses +Z toward the tactical camera.
    const obstacles=[
      {x:2,z:5,type:'wall',length:2,axis:'z'},
      {x:7,z:3,type:'wall',length:2,axis:'z'},
      {x:1,z:6,type:'pillar',length:1,axis:'x'},
      {x:5,z:2,type:'pillar',length:1,axis:'x'},
      {x:7,z:7,type:'pillar',length:1,axis:'x'}
    ];
    return {size:SIZE,obstacles,obstacleTiles:7,deploymentRows:[0,1,SIZE-2,SIZE-1]};
  }
  return { SIZE, generateLayout, referenceLayout, connected, key };
});

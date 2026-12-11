/* Visual sight for the class prototype. The game server and movement rules
 * stay unchanged. Grid coordinates put integer values at tile centers. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.RoundVision = factory();
})(typeof window !== 'undefined' ? window : globalThis, /* DOC 002 — Computes the client-side sight fade and wall occlusion. */function () {
  'use strict';
  const TUNING = Object.freeze({ clear: 1.15, radius: 5.15, forwardOffset: .62, entityThreshold: .19 });
  const length = /* DOC 003 — Measure straight-line distance in the ground plane. */(x,z) => Math.hypot(x,z);
  const tile = /* DOC 004 — Convert a sampled coordinate into the square that contains it. */value => Math.floor(value+.5);
  const outside = /* DOC 005 — Check whether a tile falls beyond the board edges. */(x,z,n) => x<0 || x>=n || z<0 || z>=n;
  const cellKey = /* DOC 006 — Turn a pair of board coordinates into a stable label for lookups. */(x,z) => x+','+z;

  // Fade sight gradually with distance and use the fighter's facing, not the camera angle.
  // DOC 007 — Fade sight gradually with distance and use the fighter's facing, not the camera angle.
  function strength(eye, yaw, x,z) {
    const d=length(x-eye.x-Math.sin(yaw)*TUNING.forwardOffset,z-eye.z-Math.cos(yaw)*TUNING.forwardOffset);
    const t=Math.max(0,Math.min(1,(d-TUNING.clear)/(TUNING.radius-TUNING.clear)));
    return 1-t*t*(3-2*t);
  }

  // Step through the cells the exact segment crosses. The last cell may
  // contain a wall: the wall itself is visible, but not the tiles beyond it.
  // Follow a straight line from the fighter to see if an obstacle blocks sight.
  // DOC 008 — Follow a straight line from the fighter to see if an obstacle blocks sight.
  function openRay(eye, end, blocked) {
    let x=tile(eye.x), z=tile(eye.z);
    const lastX=tile(end.x),lastZ=tile(end.z),dx=end.x-eye.x,dz=end.z-eye.z;
    const sx=Math.sign(dx),sz=Math.sign(dz);
    const stepX=dx ? Math.abs(1/dx) : Infinity, stepZ=dz ? Math.abs(1/dz) : Infinity;
    let nextX=dx ? (x+sx*.5-eye.x)/dx : Infinity;
    let nextZ=dz ? (z+sz*.5-eye.z)/dz : Infinity;
    while (x!==lastX || z!==lastZ) {
      // Do not advance past the destination on an axis (including exact edge hits).
      const tx=x===lastX?Infinity:nextX, tz=z===lastZ?Infinity:nextZ;
      if (Math.abs(tx-tz)<1e-9) {
        // Two touching corners should not create a sight gap.
        if (blocked.has(cellKey(x+sx,z)) || blocked.has(cellKey(x,z+sz))) return false;
        x+=sx; z+=sz; nextX+=stepX; nextZ+=stepZ;
      } else if (tx<tz) {
        x+=sx; nextX+=stepX;
      } else {
        z+=sz; nextZ+=stepZ;
      }
      if ((x!==lastX || z!==lastZ) && blocked.has(cellKey(x,z))) return false;
    }
    return true;
  }

  // DOC 009 — Build a lookup of the squares occupied by sight-blocking walls and pillars.
  function blockers(obstacles) {
    const set=new Set();
    for (const o of obstacles) for(let i=0;i<(o.length||1);i++) {
      set.add(cellKey(o.x+(o.axis==='x'?i:0),o.z+(o.axis==='z'?i:0)));
    }
    return set;
  }

  // Make a small visibility image the renderer uses to light or darken the floor.
  // DOC 010 — Make a small visibility image the renderer uses to light or darken the floor.
  function mask(eye, blocked, n, resolution) {
    const data=new Uint8Array(resolution*resolution);
    for(let z=0;z<resolution;z++) for(let x=0;x<resolution;x++){
      const sample={x:(x+.5)*n/resolution-.5,z:(z+.5)*n/resolution-.5};
      data[z*resolution+x]=openRay(eye,sample,blocked)?255:0;
    }
    return data;
  }

  // DOC 011 — Check whether the target is within sight and not hidden behind a blocker.
  function seesTarget(eye,yaw,target,blocked,n) {
    return !outside(tile(target.x),tile(target.z),n) &&
      strength(eye,yaw,target.x,target.z)>=TUNING.entityThreshold && openRay(eye,target,blocked);
  }

  // Remember which way each fighter faced after its latest move or aimed action.
  // DOC 012 — Remember which way each fighter faced after its latest move or aimed action.
  function facingTracker() {
    let seen=0;
    let facing={player1:0,player2:Math.PI};
    return {
      // DOC 013 — Record a new fighter facing from recent movement and attack cues.
      update(state){
        if (state?.phase==='deployment') facing={player1:0,player2:Math.PI};
        for(const cue of state?.cues || []){
          if(cue.id<=seen)continue;
          seen=cue.id;
          if(cue.actor!=='player1' && cue.actor!=='player2')continue;
          let from,to;
          if(cue.name==='walk' && cue.path?.length>=2){
            from=cue.path.at(-2); to=cue.path.at(-1);
          }else if(cue.from && cue.toward){ from=cue.from; to=cue.toward; }
          if(from && to && (to.x!==from.x || to.z!==from.z)) facing[cue.actor]=Math.atan2(to.x-from.x,to.z-from.z);
        }
      },
      // DOC 014 — Read the fighter's last saved facing angle.
      angle(id){return facing[id];}
    };
  }
  return { TUNING, strength, openRay, blockers, mask, seesTarget, facingTracker };
});

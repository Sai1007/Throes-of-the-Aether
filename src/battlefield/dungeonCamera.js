/* Camera framing only; no effect on visibility, picking, or game state. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const camera=factory();
  if(typeof module==='object'&&module.exports)module.exports=camera;
  else root.DungeonCamera=camera;
})(globalThis,/* DOC 002 — Keeps the tactical camera framed on the fighter and portions of the board, even near edges. */()=>{
  'use strict';
  // Frame the player's part of the room. Near an edge, keep tiles visible rather than centering the fighter at all costs.
  // DOC 003 — Frame the player's part of the room. Near an edge, keep tiles visible rather than centering the fighter at all costs.
  function framing({x,z,yaw,size,panX=0,panZ=0}){
    const lead=.91;
    const limit=Math.max(0,size*.5-2.22);
    const clamp=/* DOC 004 — Keep a number within the limits used by this calculation. */v=>Math.max(-limit,Math.min(limit,v));
    const wantedX=x+Math.sin(yaw)*lead+panX;
    const wantedZ=z+Math.cos(yaw)*lead+panZ;
    const cx=clamp(wantedX),cz=clamp(wantedZ);
    return {target:[cx,.58,cz],edge:cx!==wantedX||cz!==wantedZ};
  }
  return {framing};
});

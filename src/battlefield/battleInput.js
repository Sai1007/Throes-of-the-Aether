/* Input math only. Neither function can change the board or spend stamina. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const controls=factory();
  if (typeof module==='object'&&module.exports) module.exports=controls;
  else root.BattleInput=controls;
})(globalThis,/* DOC 002 — Translates keyboard input into camera-relative directions and tests whether a mouse click would hit a fighter. */()=>{
  'use strict';
  const keys={w:0,arrowup:0,a:1,arrowleft:1,s:2,arrowdown:2,d:3,arrowright:3};
  // Translate a key into a board direction based on the current camera, not the fighter's facing.
  // DOC 003 — Translate a key into a board direction based on the current camera, not the fighter's facing.
  function direction(key,azimuth){
    if(!Object.hasOwn(keys,key))return null;
    // Snap the camera's ground-plane forward to a single board step.
    // The four keys remain perpendicular, including at diagonal angles.
    const angle=(Number.isFinite(azimuth)?azimuth:Math.PI/2)/(Math.PI/2);
    const quadrant=((Math.floor(angle+.5+1e-10)%4)+4)%4;
    const [x,z]=[[-1,0],[0,-1],[1,0],[0,1]][quadrant];
    const step=[[x,z],[z,-x],[-x,-z],[-z,x]][keys[key]];
    return step.map(/* DOC 004 — Convert each input item into the value the surrounding code needs. Applies once per item. */n=>n||0);
  }
  // Test whether the imaginary line from a mouse click crosses the fighter's clickable space.
  // DOC 005 — Test whether the imaginary line from a mouse click crosses the fighter's clickable space.
  function rayHitsUnit(origin,vector,x,z){
    const bounds=[[x-.38,x+.38],[.105,1.29],[z-.38,z+.38]];
    let near=0,far=Infinity;
    for(let i=0;i<3;i++){
      const [lo,hi]=bounds[i];
      if(Math.abs(vector[i])<1e-9){
        if(origin[i]<lo||origin[i]>hi)return false;
      }else{
        const a=(lo-origin[i])/vector[i],b=(hi-origin[i])/vector[i];
        near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
        if(near>far)return false;
      }
    }
    return true;
  }
  return {direction,rayHitsUnit};
});

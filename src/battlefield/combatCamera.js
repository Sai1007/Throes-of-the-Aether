/* Client-only perspective framing. Nothing here changes the host, sight, or the turn timer. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  if(typeof module!=='undefined'&&module.exports)module.exports=factory();
  else root.CombatCamera=factory();
})(typeof window!=='undefined'?window:globalThis,/* DOC 002 — Controls the optional momentary attack close-up and restores the tactical view. */function(){
  'use strict';
  const smooth=/* DOC 003 — Smooth the start and end of a transition instead of changing at a constant rate. */t=>{const q=Math.max(0,Math.min(1,t));return q*q*(3-2*q);};
  const mix=/* DOC 004 — Blend from the first value toward the second by the given fraction. */(a,b,t)=>a+(b-a)*t;
  // DOC 005 — Create a controller that can remember and sample a temporary camera shot.
  function create(offset){
    let latest=null, shot=null;
    // When a new visible attack arrives, start a temporary closer shot of the fighters.
    // DOC 006 — When a new visible attack arrives, start a temporary closer shot of the fighters.
    function observe(snapshot,time,canShow){
      const cues=snapshot?.cues??[];
      const last=cues.at(-1)?.id??0;
      if(latest===null||!snapshot||snapshot.phase==='deployment'||snapshot.phase==='countdown'){
        latest=last;shot=null;return;
      }
      for(const cue of cues){
        if(cue.id<=latest)continue;
        latest=cue.id;
        // An approved attack supplies two positions. Hidden fighters never trigger a shot.
        if(cue.target&&cue.from&&cue.toward&&canShow(cue)){
          const gap=Math.hypot(cue.from.x-cue.toward.x,cue.from.z-cue.toward.z);
          shot={time, target:[(cue.from.x+cue.toward.x)/2-offset,.47,(cue.from.z+cue.toward.z)/2-offset],
            distance:Math.max(5.8,4.2+gap*1.2)};
        }
      }
    }
    // Blend into and out of the close-up while keeping the original tactical view to return to.
    // DOC 007 — Blend into and out of the close-up while keeping the original tactical view to return to.
    function sample(base,time){
      if(!shot)return base;
      const age=time-shot.time;
      if(age>=1200){shot=null;return base;}
      const weight=age<=220?smooth(age/220):age<740?1:smooth((1200-age)/460);
      return {...base,projection:'perspective',
        target:base.target.map(/* DOC 008 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>mix(v,shot.target[i],weight)),
        elevation:mix(base.elevation,.48,weight),
        distance:mix(base.distance,Math.min(base.distance,shot.distance),weight)};
    }
    // DOC 009 — End the temporary close-up and let the camera return to its normal view.
    function cancel(){shot=null;}
    return {observe,sample,cancel};
  }
  return {create};
});

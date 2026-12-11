/* Original WebGL effect cues. They never apply damage or extend sword range. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports=factory();
  else root.InfusionFX=factory();
})(typeof window!=='undefined'?window:globalThis,/* DOC 002 — Defines the short-lived shapes and sound selection for elemental effects. */function(){
  'use strict';
  const COLORS={
    Fire:[1,.37,.09], Water:[.21,.76,.97], Air:[.79,.91,.86], Earth:[.66,.48,.27]
  };
  const clamp=/* DOC 003 — Keep a number within the limits used by this calculation. */x=>Math.max(0,Math.min(1,x));
  const color=/* DOC 004 — Choose the element color during the visible part of the effect. */(name,time)=>time<.75?COLORS[name]:null;

  // Build the short-lived shapes for the different elemental effects on each animation frame.
  // DOC 005 — Build the short-lived shapes for the different elemental effects on each animation frame.
  function primitives(pose, tileOffset=4.5) {
    const {effect, x, z, yaw}=pose;
    if (!effect || !COLORS[effect.element]) return [];
    const t=clamp(effect.progress), name=effect.element, col=COLORS[name], output=[];
    const add=/* DOC 006 — Append a drawable piece to the current effect. */(wx,y,wz,sx,sy,sz,paint,alpha,mesh='facet',angle=0)=>{
      if(alpha>0&&sx>0&&sy>0&&sz>0) output.push({position:[wx,y,wz],size:[sx,sy,sz],
        color:paint,alpha:clamp(alpha),mesh,rotation:[0,angle,0]});
    };
    const end=effect.target;
    const tx=end?end.x-tileOffset:x+Math.sin(yaw), tz=end?end.z-tileOffset:z+Math.cos(yaw);
    const impact=clamp((t-.47)/.53), impactVisible=t>.47 && t<.98;
    const slash=/* DOC 007 — Build the curved trail that follows an elemental sword swing. */(lanes, width, start, duration, lift, spread)=>{
      const u=clamp((t-start)/duration);
      if(u<=0||u>=1)return;
      const head=-1.28+2.46*Math.min(1,u*1.85);
      const remaining=Math.min(.99,1-u);
      for(let lane=0;lane<lanes;lane++){
        for(let i=0;i<11;i++){
          const trail=i/10, theta=head-trail*1.28;
          if(theta< -1.34) continue;
          const a=yaw+theta, r=.98+lane*spread;
          const y=.76+lift*Math.sin(a-yaw)+lane*.07 + (name==='Water'?.055*Math.sin(12*a+u*7):0);
          const alpha=remaining*(1-trail*.72)*(lane===0?.93:.62);
          add(x+Math.sin(a)*r,y,z+Math.cos(a)*r,.25,width*(1-trail*.4),.08,
            lane===0?col:[.81,.93,.88],alpha,'facet',a);
        }
      }
    };
    if(name==='Fire'){
      slash(2,.18,.20,.64,.21,.13);
      if(impactVisible) for(let i=0;i<12;i++){
        const a=i*2.39996, r=.18+impact*(.45+i%4*.12);
        add(tx+Math.cos(a)*r,.25+impact*(.94+i%3*.12),tz+Math.sin(a)*r,.07,.13,.07,
          i%3===0?[1,.77,.27]:col,(1-impact)*.93,'point',a);
      }
    }else if(name==='Water'){
      // A low double ribbon, then buoyant droplets that settle back down.
      slash(2,.115,.28,.60,.05,.19);
      if(impactVisible) for(let i=0;i<13;i++){
        const a=i*2.39996, r=.10+impact*(.52+i%3*.11);
        const y=.13+(1.42+i%4*.10)*impact*(1-impact);
        add(tx+Math.cos(a)*r,y,tz+Math.sin(a)*r,.061,.123,.061,
          i%4===0?[.71,.95,1]:col,(1-impact)*.86,'facet',a);
      }
    }else if(name==='Air'){
      // A short, strong gust: split the blade wake into thin, tapered pressure
      // lines. The impact has no extra debris or projectile.
      slash(4,.042,.20,.45,.30,.18);
      if(t>.33&&t<.69){
        const puff=(t-.33)/.36;
        for(let i=0;i<5;i++){
          const a=yaw+(i-2)*.28, reach=.66+puff*.57;
          add(x+Math.sin(a)*reach,.46+i*.055,z+Math.cos(a)*reach,.32,.021,.042,
            [.88,.96,.91],(1-puff)*.68,'facet',a);
        }
      }
    }else{
      // Earth has no glowing wave: weight comes from angular stone at contact.
      slash(1,.08,.34,.31,-.21,.02);
      if(impactVisible && impact<.58) {
        const settle=impact/.58;
        add(tx,.31+Math.sin(Math.PI*settle)*.12,tz,.36,.32,.37,col,.88*(1-settle),'facet',yaw+.38);
      }
      if(impactVisible) for(let i=0;i<11;i++){
        const a=i*2.39996, speed=.20+i%4*.13, r=.19+impact*speed;
        const y=.13+(1+i%5*.28)*impact*(1-impact);
        add(tx+Math.cos(a)*r,y,tz+Math.sin(a)*r,.10+.02*(i%3),.09,.105,
          i%3===0?[.53,.53,.46]:col,(1-impact)*.96,'facet',a+impact*2.8);
      }
    }
    return output;
  }

  // Turn an elemental animation cue into a matching sound clip.
  // DOC 008 — Turn an elemental animation cue into a matching sound clip.
  function audioController(makeAudio){
    let enabled=false,lastId=0,current=null;
    return {
      // DOC 009 — Flip the current on/off preference and refresh playback or the visible control.
      toggle(){
        enabled=!enabled;
        if(!enabled&&current)current.pause();
        return enabled;
      },
      // Pass only cues that are visible to the current viewer. Seen IDs are
      // consumed even when muted; turning sound on cannot replay an old skill.
      // DOC 010 — Handle cue for this part of audio and effects.
      cue(effect){
        if (!effect||effect.id<=lastId||!COLORS[effect.element])return false;
        lastId=effect.id;
        if(!enabled||effect.progress>.42)return false;
        if(current)current.pause();
        current=makeAudio(effect.element);
        current.volume=.54;
        try { Promise.resolve(current.play()).catch(/* DOC 011 — Ignore an optional operation failure so the rest of the game can continue. */()=>{}); } catch(_error) {}
        return true;
      }
    };
  }
  return {primitives,color,audioController};
});

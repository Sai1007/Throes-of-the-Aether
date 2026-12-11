/* Presentation-only motion. Server positions/cues remain authoritative. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.BattleMotionFX=api;
})(globalThis,/* DOC 002 — Builds visual dash trails, infusion charge effects, and attack impacts. */function(){
  'use strict';
  const names={
    Fire:{core:[1,.79,.27], edge:[1,.27,.065], shadow:[.49,.085,.018]},
    Water:{core:[.71,.98,1],edge:[.11,.64,1],shadow:[.055,.30,.65]},
    Air:{core:[.89,1,.91],edge:[.34,.90,.76],shadow:[.12,.55,.47]},
    Earth:{core:[1,.79,.39],edge:[.69,.43,.21],shadow:[.36,.27,.18]},
    Steel:{core:[.98,.93,.8],edge:[.65,.79,.87],shadow:[.36,.41,.49]}
  };
  const TAU=Math.PI*2;
  const clamp=/* DOC 003 — Keep a number within the limits used by this calculation. */(t)=>Math.max(0,Math.min(1,t));
  const mix=/* DOC 004 — Blend from the first value toward the second by the given fraction. */(a,b,u)=>a+(b-a)*u;
  const ease=/* DOC 005 — Smooth the start and end of an effect's movement or fade. */t=>{t=clamp(t);return t*t*(3-2*t);};
  const fade=/* DOC 006 — Reduce the effect's opacity over its intended lifetime. */(t,start,end)=>t>start&&t<end?1-ease((t-start)/(end-start)):0;
  const point=/* DOC 007 — Group three coordinates into a point for drawing an effect. */(x,y,z)=>[x,y,z];
  // DOC 008 — Add a visible effect piece to the frame's draw list.
  function emit(out,pos,size,col,alpha,mesh='facet',rotation=[0,0,0]){
    if(alpha>.008&&size.every(/* DOC 009 — Check whether the list meets the condition used here. */x=>x>0))out.push({position:pos,size,color:col,alpha:clamp(alpha),mesh,rotation});
  }
  // Center a tapered bar on the segment. X rotation tilts the local Z axis.
  // DOC 010 — Center a tapered bar on the segment. X rotation tilts the local Z axis.
  function segment(out,a,b,w,h,col,alpha,taper=1){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ground=Math.hypot(dx,dz);
    const len=Math.hypot(ground,dy);
    if(len<.002)return;
    emit(out,a.map(/* DOC 011 — Convert each input item into the value the surrounding code needs. Applies once per item. */(x,i)=>(x+b[i])*.5),[w*taper,h*taper,len*1.1],col,alpha,'facet',
      [-Math.atan2(dy,ground),Math.atan2(dx,dz),0]);
  }
  // DOC 012 — Sketch a ring or arc using short connected pieces.
  function plane(out,x,z,y,r,sweep,count,col,alpha,width=0.035,start=0){
    for(let i=0;i<count;i++){
      const a=start+sweep*i/count,b=start+sweep*(i+1)/count;
      segment(out,[x+Math.sin(a)*r,y,z+Math.cos(a)*r],[x+Math.sin(b)*r,y,z+Math.cos(b)*r],width,.025,col,alpha,1-i/(count*2));
    }
  }

  // Draw a short trail and puffs behind a moving fighter. The trail does not change how far the fighter can move.
  // DOC 013 — Draw a short trail and puffs behind a moving fighter. The trail does not change how far the fighter can move.
  function dash(pose){
    const d=pose.dash;
    if(!d)return [];
    const out=[],{x,z}=pose,{yaw,progress:t,step,travel}=d;
    const ax=Math.sin(yaw),az=Math.cos(yaw),sx=az,sz=-ax;
    const linen=[.76,.67,.46], dust=[.63,.54,.4];
    // Restrict the wake to the visible leg just traversed, never through a wall.
    const reach=Math.min(travel,.54);
    if(reach>.045){
      const strength=.69*(.4+.60*Math.sin(Math.PI*t));
      for(let i=0;i<3;i++){
        const side=(i-1)*.20-(i%2)*.04;
        const lead=Math.min(reach,.075+i*.08),tail=Math.min(reach,.27+i*.095);
        segment(out,point(x-ax*lead+sx*side,.20+i*.055,z-az*lead+sz*side),
          point(x-ax*tail+sx*side,.16+i*.045,z-az*tail+sz*side),.025,.019,linen,strength*(1-i*.16));
      }
    }
    const launch=fade(t,.01,.39), brake=ease((t-.66)/.30)*(1-.35*ease((t-.91)/.09));
    const plant=Math.max(0,1-Math.abs(step-.83)*13)*.28;
    const puff=Math.max(launch*.65,brake*.86,plant);
    if(puff){
      for(let i=0;i<6;i++){
        const u=i/5-.5, dx=Math.sin(i*2.39)*(.18+puff*.15);
        const back=reach*(.38+i*.10);
        emit(out,point(x-ax*back+sx*(u*.55+dx),.14+.031*i+.07*puff,z-az*back+sz*(u*.55+dx)),
          [.13+.11*puff,.054+.012*i,.088+.13*puff],dust,puff*(.51-i*.052),'facet',[0,yaw+i*.66,0]);
      }
    }
    return out;
  }

  // Show elemental energy on the fighter while an infusion is armed.
  // DOC 014 — Show elemental energy on the fighter while an infusion is armed.
  function charge(pose,name,time){
    if(!names[name]||name==='Steel')return [];
    const m=names[name], out=[], a=time/350;
    // Small effects near the weapon rather than a full-screen charge flash.
    const x=pose.x+Math.cos(pose.yaw)*.31,z=pose.z-Math.sin(pose.yaw)*.31;
    plane(out,pose.x,pose.z,.148,.34+.035*Math.sin(a),1.50,5,m.edge,.47,.031,a*.9);
    for(let i=0;i<4;i++){
      const k=a+i*TAU/4,r=.12+i*.018;
      emit(out,[x+Math.sin(k)*r,pose.y+.49+.28*(.5+.5*Math.sin(k*1.2)),z+Math.cos(k)*r],
        [.065,.09,.065],i===0?m.core:m.edge,.65+.17*Math.sin(k),'point',[0,k,.14]);
    }
    return out;
  }

  // Create the extra shapes for a weapon swing or elemental impact, without applying damage.
  // DOC 015 — Create the extra shapes for a weapon swing or elemental impact, without applying damage.
  function strike(pose,offset,targetVisible=true,reduced=false){
    const e=pose.effect;
    if(!e||!names[e.element]||!e.target)return [];
    const out=[], m=names[e.element], name=e.element, steel=name==='Steel', t=e.progress, hit=e.contact;
    if(t<=0||t>=1)return out;
    const x=pose.x,z=pose.z, yaw=pose.yaw;
    const target=[e.target.x-offset,.47,e.target.z-offset];
    const ax=Math.sin(yaw),az=Math.cos(yaw),right=[az,0,-ax];
    const add=/* DOC 016 — Append a drawable piece to the current effect. */(pos,size,color,alpha,mesh='facet',rot)=>emit(out,pos,size,color,alpha,mesh,rot);
    const mark=/* DOC 017 — Draw a circular effect mark near the target. */(y,r,c,a,rotate=0)=>plane(out,target[0],target[2],y,r,TAU,10,c,a,.037,rotate);
    // Charge grows in the last third of the wind-up, then gives way to impact.
    if(!steel&&t<hit+.045&&!reduced){
      const q=ease((t-.09)/(hit-.06)), mod=e.phaseSeed??0, glimmer=.92*q*fade(t,hit-.02,hit+.047)+q*.58*(t<hit-.02);
      const hand=[x+right[0]*.28+ax*.45,.82+q*.07,z+right[2]*.28+az*.45];
      for(let i=0;i<5;i++){
        const spin=t*5+i*TAU/5+mod;
        const r=(1-q)*.26+.10;
        add([hand[0]+Math.cos(spin)*r,hand[1]+Math.sin(spin)*r,hand[2]+Math.sin(spin)*r*.72],
          [.055,.095,.055],i%2?m.edge:m.core,glimmer,'point',[0,spin,spin*.2]);
      }
    }
    const start=hit-.16,end=hit+.23;
    if(t>start&&t<end&&!reduced){
      const u=clamp((t-start)/(end-start));
      if(e.kind==='Sword'||!targetVisible){
        // Sweeping crescent: each segment is continuously linked to the next,
        // even while rotating from wind-up into contact.
        const head=-1.42+2.48*ease(u/.67), length=1.21;
        const r=name==='Earth'?.86:name==='Air'?1.12:.99;
        const path=/* DOC 018 — Find a point along the arc or trail used to draw the effect. */(a,lane)=>[x+Math.sin(yaw+a)*(r+lane*.13),.61+(name==='Earth'?.11:.25)*Math.sin(a)+lane*.045,z+Math.cos(yaw+a)*(r+lane*.13)];
        const lanes=steel?1:name==='Water'||name==='Air'?2:1;
        for(let lane=0;lane<lanes;lane++)for(let j=0;j<11;j++){
          const a=head-length*j/11,b=head-length*(j+1)/11;
          if(b<-1.53)continue;
          const taper=1-j/14, alpha=(1-u)*(1-j/13)*(lane?.73:1);
          segment(out,path(a,lane),path(b,lane),name==='Fire'?.16:.10,.04,m.edge,alpha,taper);
          segment(out,path(a,lane),path(b,lane),.038,.027,m.core,alpha*.88,taper);
        }
      } else if(t<hit){
        // The cast is cosmetic; travel time ends exactly at the existing hit cue.
        const q=ease((t-start)/(hit-start)), hand=[x+ax*.34,.88,z+az*.34];
        const send=/* DOC 019 — Calculate where a traveling effect should be along its route. */(v,lane)=>{
          const curl=Math.sin(v*Math.PI*2+lane*2)*Math.sin(Math.PI*v)*(name==='Water'?.15:name==='Air'?.23:.08);
          return hand.map(/* DOC 020 — Convert each input item into the value the surrounding code needs. Applies once per item. */(n,i)=>mix(n,target[i],v)+right[i]*curl+(i===1?Math.sin(Math.PI*v)*.29:0));
        };
        const head=send(q,0);
        if(name!=='Earth')add(head,[.20,.24,.19],m.edge,.86,'point',[0,yaw+.22,q*1.8]);
        if(name==='Earth')mark(.135,.15+q*.17,m.edge,.38);
        for(let i=0;i<8;i++){
          const h=Math.max(0,q-i*.071),l=Math.max(0,h-.09);
          if(h===l)continue;
          if(name==='Earth'){
            add([send(h,0)[0],.16+Math.sin(i)*.045,send(h,0)[2]],[.15,.18,.15],m.shadow,.77-i*.07,'facet',[0,i+q,0]);
          }else {
            segment(out,send(l,0),send(h,0),name==='Air'?.069:.13,.065,m.edge,.93-i*.096,1-i/11);
            segment(out,send(l,1),send(h,1),.04,.039,m.core,.87-i*.095,1-i/11);
          }
        }
      }
    }
    if(!targetVisible||t<hit)return out;
    const u=clamp((t-hit)/(1-hit)), tail=1-ease(u);
    const flash=fade(t,hit,hit+.19);
    // A brief contact point and element-specific ground-level decay.
    if(!reduced){
      const s=.19+u*.24;
      add([target[0],target[1]+.17,target[2]],[s,s*1.8,s],m.core,.96*flash,'point',[0,yaw,u*2.8]);
    }
    if(name==='Fire'){
      mark(.15,.16+.53*u,m.edge,.72*tail,u);
      for(let i=0;i<10;i++){
        const a=i*2.39996,r=.10+u*(.31+i%4*.13),height=.28+(i%4*.2+.61)*Math.sin(u*Math.PI*.77);
        add([target[0]+Math.cos(a)*r,height,target[2]+Math.sin(a)*r],
          [.067,.16+u*.09,.073],i%3?m.edge:m.core,tail*.92,'point',[0,a,.44]);
      }
    }else if(name==='Water'){
      mark(.15,.13+.71*u,m.edge,.78*tail,u);
      for(let i=0;i<10;i++){
        const a=i*2.39996,r=.16+u*(.35+i%3*.17);
        add([target[0]+Math.cos(a)*r,.14+Math.sin(Math.PI*u)*(.38+i%4*.13),target[2]+Math.sin(a)*r],
          [.073,.103,.073],i%4?m.edge:m.core,tail*.82,'facet',[0,a,u]);
      }
    }else if(name==='Air'){
      const direction=e.landing?[e.landing.x-e.target.x,e.landing.z-e.target.z]:[ax,az];
      const angle=Math.atan2(direction[0],direction[1]);
      const tx=target[0]+direction[0]*u*.48,tz=target[2]+direction[1]*u*.48;
      plane(out,tx,tz,.37+u*.23,.24+.67*u,Math.PI*1.23,10,m.edge,.88*tail,.083,angle-1.95);
      plane(out,tx,tz,.58+u*.18,.24+.48*u,Math.PI,8,m.core,.92*tail,.055,angle-1.55);
    }else if(name==='Earth'){
      mark(.15,.18+.32*u,m.core,.56*tail,u*.7);
      for(let i=0;i<7;i++){
        const a=i*2.39996,r=.17+u*.37,height=.16+Math.sin(Math.PI*u)*(.25+i%3*.12);
        add([target[0]+Math.cos(a)*r,height,target[2]+Math.sin(a)*r],
          [.14,.25+i%3*.08,.15],i%3?m.edge:m.shadow,tail*.92,'facet',[0,a,u*.72]);
      }
    }else {
      const center=[target[0],target[1]+.22,target[2]];
      for(let i=0;i<5;i++){
        const a=i*TAU/5;
        const spin=[Math.cos(a)*.28,.155+Math.sin(a)*.30,Math.sin(a)*.25];
        segment(out,center.map(/* DOC 021 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,j)=>v+spin[j]*(.28+u)),center.map(/* DOC 022 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,j)=>v+spin[j]*(.75+u)),.041,.034,m.core,tail*.78);
      }
    }
    return out;
  }
  return {dash,charge,strike};
});

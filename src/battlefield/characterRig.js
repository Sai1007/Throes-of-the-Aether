/* Joint hierarchy and render-only pose timeline. Appearance is data in art/. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.CharacterRig = factory();
})(typeof window !== 'undefined' ? window : globalThis, /* DOC 002 — Stores fighter joints and converts accepted moves, strikes, and other cues into animated poses. */function () {
  'use strict';
  // Store a joint's parent and local pivot, not a world coordinate. Putting
  // a grip below a wrist makes the weapon follow the arm automatically.
  const joints = [
    ['root',null,[0,0,0]], ['pelvis','root',[0,.545,0]], ['spine','pelvis',[0,.058,0]],
    ['head','spine',[0,.30,0]]
  ];
  for (const side of ['L','R']) {
    const sign = side === 'L' ? -1 : 1;
    joints.push(
      ['shoulder'+side,'spine',[sign*.166,.226,0]],
      ['elbow'+side,'shoulder'+side,[0,-.207,0]],
      ['wrist'+side,'elbow'+side,[0,-.173,0]],
      ['grip'+side,'wrist'+side,[0,-.029,.052]],
      ['hip'+side,'pelvis',[sign*.108,-.04,0]],
      ['knee'+side,'hip'+side,[0,-.226,0]],
      ['ankle'+side,'knee'+side,[0,-.199,0]]
    );
  }
  // A staggered base: forward knee bent, rear foot turned out, torso over
  // the lead leg. Angles live in the visual rig and never alter tile facing.
  const neutral = {
    spine:[.21,-.20,-.045],head:[-.17,.19,.025],
    shoulderL:[-.27,-.12,-.28], shoulderR:[-.18,.10,.27],
    elbowL:[-.51,.04,.10], elbowR:[-.53,.05,-.07], wristR:[.39,0,-.08],
    hipL:[-.52,.02,-.16], hipR:[.32,-.08,.19],
    kneeL:[.59,0,0],kneeR:[.145,0,0],
    ankleL:[-.075,-.06,.14],ankleR:[-.46,.24,-.155]
  };
  const rotations = {
    guard:{spine:[.16,0,0],shoulderR:[-.73,0,-.24],shoulderL:[-.90,0,.16],
      elbowR:[-1.12,0,0],elbowL:[-.96,0,0],wristR:[.92,0,.22]},
    readySword:{spine:[-.12,.46,0],shoulderR:[-.19,.20,.78],elbowR:[-1.19,0,0],wristR:[-.18,.16,.18]},
    slash:{spine:[.18,-.46,0],shoulderR:[-.96,-.37,-.65],elbowR:[-.24,0,0],wristR:[.52,0,-.35]},
    staff:{spine:[.13,.05,0],shoulderR:[-1.23,0,.16],elbowR:[-.37,0,0],wristR:[1.43,0,0]},
    cast:{spine:[-.10,0,0],shoulderR:[-1.15,0,.22],elbowR:[-.62,0,0],wristR:[1.2,0,0],
      shoulderL:[-.87,0,-.17],elbowL:[-.49,0,0]},
    rest:{spine:[.24,0,0],head:[.22,0,0],hipL:[-.22,0,0],hipR:[-.24,0,0],
      kneeL:[.40,0,0],kneeR:[.41,0,0],ankleL:[-.15,0,0],ankleR:[-.17,0,0]},
    hit:{spine:[-.33,0,-.15],head:[-.21,0,0],shoulderL:[.18,0,-.54],shoulderR:[.25,0,.49]},
    fall:{root:[0,0,-1.45],spine:[.18,0,0],shoulderL:[-.19,0,-.53],shoulderR:[-.15,0,.47]}
  };
  const clamp = /* DOC 003 — Keep a number within the limits used by this calculation. */value => Math.max(0,Math.min(1,value));
  const mix = /* DOC 004 — Blend from the first value toward the second by the given fraction. */(a,b,t) => a+(b-a)*t;
  const smooth = /* DOC 005 — Smooth the start and end of a transition instead of changing at a constant rate. */t => { t=clamp(t); return t*t*(3-2*t); };
  const turnToward=/* DOC 006 — Rotate toward the target angle by the shortest direction. */(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smooth(t);
  // Ease only at path endpoints. Intermediate steps keep their speed and stay in their lanes.
  // DOC 007 — Ease only at path endpoints. Intermediate steps keep their speed and stay in their lanes.
  function walkFraction(t,first,last){
    const t2=t*t,t3=t2*t;
    return clamp(3*t2-2*t3+(first?0:t3-2*t2+t)+(last?0:t3-t2));
  }
  // DOC 008 — Combine two fighter poses by blending their joint angles.
  function blend(a,b,t) {
    const out={};
    for (const key of new Set([...Object.keys(neutral),...Object.keys(a),...Object.keys(b)])) {
      const first=a[key] || neutral[key] || [0,0,0], last=b[key] || neutral[key] || [0,0,0];
      out[key]=first.map(/* DOC 009 — Convert each input item into the value the surrounding code needs. Applies once per item. */(x,i)=>mix(x,last[i],t));
    }
    return out;
  }
  const contact={sword:.46,infusedSword:.46,staff:.48,infusedStaff:.48};
  // Ease the wind-up, accelerate into contact, and decelerate into the stance.
  // DOC 010 — Ease the wind-up, accelerate into contact, and decelerate into the stance.
  function strike(t, ready, follow, at) {
    const wind=.24, settle=.64;
    if(t<wind)return blend(neutral,ready,smooth(t/wind));
    if(t<at){const q=(t-wind)/(at-wind);return blend(ready,follow,.78*q*q);}
    if(t<settle){const q=(t-at)/(settle-at);return blend(ready,follow,.78+.22*(1-(1-q)**3));}
    return blend(follow,neutral,smooth((t-settle)/(1-settle)));
  }
  // t runs from 0 to 1 over a clip. Only walking also uses the fractional
  // step index, so opposite arms and legs alternate along a multi-tile path.
  // Pick joint angles for the current part of an animation, such as the wind-up or end of a strike.
  // DOC 011 — Pick joint angles for the current part of an animation, such as the wind-up or end of a strike.
  function pose(name, t, progress) {
    t=clamp(t);
    const wave=Math.sin(Math.PI*t);
    if (name==='walk') {
      const amplitude=smooth(t*5)*smooth((1-t)*5);
      const stride=.61*Math.sin(Math.PI*progress);
      const lean=.093*Math.sin(Math.PI*progress);
      const walk={...neutral,spine:[.13,0,lean], shoulderL:[stride,0,-.19],shoulderR:[-stride,0,.18],
        elbowL:[-.29,0,0],elbowR:[-.53,0,0],wristR:[.53,0,-.09],
        hipL:[-stride,0,0],hipR:[stride,0,0],
        kneeL:[Math.max(0,stride)*.72,0,0],kneeR:[Math.max(0,-stride)*.72,0,0]};
      return blend(neutral,walk,amplitude);
    }
    if (name==='sword' || name==='infusedSword')
      return strike(t,rotations.readySword,rotations.slash,contact[name]);
    if (name==='staff' || name==='infusedStaff')
      return strike(t,{...rotations.cast,shoulderR:[-.62,0,.34]},name==='staff'?rotations.staff:rotations.cast,contact[name]);
    if (name==='fall') return blend(rotations.hit,rotations.fall,t*t);
    const peak=rotations[name==='infusedStaff' ? 'cast' : name];
    return peak ? blend(neutral,peak,wave) : neutral;
  }

  // The matrix order is parent × translation to joint × joint rotation.
  // Mesh scale is applied only while drawing a part, never to child joints.
  // Let a limb inherit its parent's movement so a grip and weapon follow the wrist and arm.
  // DOC 012 — Let a limb inherit its parent's movement so a grip and weapon follow the wrist and arm.
  function compose(sample, matrix) {
    const frames={};
    for (const [name,parent,[x,y,z]] of joints) {
      const local=matrix.multiply(matrix.translate(x,y-(name==='pelvis'?(sample.stanceDrop||0):0),z),matrix.rotate(sample.angles[name] || [0,0,0]));
      frames[name]=parent ? matrix.multiply(frames[parent],local) : matrix.multiply(
        matrix.multiply(matrix.translate(sample.x,sample.y,sample.z),matrix.rotate([0,sample.yaw,0])),local
      );
    }
    return frames;
  }

  const heading=/* DOC 013 — Find the facing angle from one square to another. */(from,toward)=>Math.atan2(toward.x-from.x,toward.z-from.z);
  const durations={ sword:540,infusedSword:830,infusedStaff:830,staff:510,cast:520,guard:370,rest:580,hit:260,fall:470 };
  // LAN clients animate approved cues locally. Cue IDs prevent repeated
  // polls from replaying a swing. A late joiner starts from the current board.
  // Keep track of animation progress independently from the exact board positions used by the rules.
  // DOC 014 — Keep track of animation progress independently from the exact board positions used by the rules.
  function timeline(boardSize=10, reduced=false) {
    const slots={player1:[],player2:[]};
    const lastDrawnYaw={player1:null,player2:null};
    let seen=0, started=false, cursor=0;
    // Start new animations when an accepted action arrives in the latest match update.
    // DOC 015 — Start new animations when an accepted action arrives in the latest match update.
    function ingest(snapshot, time) {
      const cues=snapshot?.cues || [];
      if (!started || snapshot?.phase==='deployment') {
        started=true;
        slots.player1.length=slots.player2.length=0;
        lastDrawnYaw.player1=lastDrawnYaw.player2=null;
        seen=Math.max(seen,cues.at(-1)?.id || 0);
        cursor=time;
        return;
      }
      for (const event of cues) {
        if (event.id<=seen) continue;
        seen=event.id;
        const duration=event.name==='walk' ? (event.path.length-1)*170 : durations[event.name];
        if (!duration || !slots[event.actor]) continue;
        const start=Math.max(cursor,time);
        const queue=slots[event.actor], prior=queue.at(-1);
        const fromYaw=prior?.name==='walk' ? heading(prior.path.at(-2),prior.path.at(-1)) :
          prior?.from&&prior?.toward ? heading(prior.from,prior.toward) : lastDrawnYaw[event.actor];
        queue.push({...event,start,duration,fromYaw});
        cursor=start+duration;
        // Start the reaction at the middle of the swing. HP has already
        // changed in the rules engine; this delay only affects the picture.
        if (event.target && slots[event.target]) {
          const name=event.knockout?'fall':'hit';
          const hitStart=start+duration*(contact[event.name]??.48);
          slots[event.target].push({name,start:hitStart,duration:durations[name],
            from:event.toward,toward:event.from,landing:event.landing});
          cursor=Math.max(cursor,hitStart+durations[name]);
        }
      }
    }
    // Work out the fighter's position, facing, and pose at this exact frame.
    // DOC 016 — Work out the fighter's position, facing, and pose at this exact frame.
    function sample(id, time, player, opponent, guarded, facing) {
      const queue=slots[id];
      while (queue.length && time>=queue[0].start+queue[0].duration) queue.shift();
      const event=queue[0];
      let {x,z}=player.position, y=.108, yaw=Number.isFinite(facing)?facing:heading(player.position,opponent.position);
      let angles=player.character.currentHP<=0 ? rotations.fall : guarded ? rotations.guard : neutral;
      let effect=null, dash=null, rawSight=null;
      if (event) {
        const t=clamp((time-event.start)/event.duration);
        if (event.name==='walk') {
          // Interpolate within each adjacent tile pair. Interpolating just
          // the endpoints would cut across corners the server did not approve.
          const path=event.path, progress=(path.length-1)*t;
          const index=Math.min(path.length-2,Math.floor(progress));
          const a=path[index], b=path[index+1], fraction=progress-index;
          const eased=walkFraction(fraction,index===0,index===path.length-2);
          const legHeading=heading(a,b), turnWindow=.26;
          x=mix(a.x,b.x,eased); z=mix(a.z,b.z,eased);
          // Vision keeps the old tile-leg coordinates and facing; this pass only changes the motion we draw.
          rawSight={x:mix(a.x,b.x,fraction),z:mix(a.z,b.z,fraction),yaw:legHeading};
          yaw=legHeading;
          if(index===0 && Number.isFinite(event.fromYaw) && fraction<turnWindow*1.6){
            yaw=turnToward(event.fromYaw,legHeading,fraction/(turnWindow*1.6));
          }else if(index>0 && fraction<turnWindow){
            yaw=turnToward(heading(path[index-1],a),legHeading,.5+.5*fraction/turnWindow);
          }else if(index<path.length-2 && fraction>1-turnWindow){
            yaw=turnToward(legHeading,heading(b,path[index+2]),.5*(fraction-(1-turnWindow))/turnWindow);
          }
          // Plant each foot without a vertical velocity jump at tile boundaries.
          y+=.024*Math.sin(Math.PI*fraction)**2*smooth(t*5)*smooth((1-t)*5);
          angles=pose('walk',t,index+eased);
          if(!reduced&&time>=event.start) {
            const sprint=smooth(t/.17)*(1-smooth((t-.70)/.30));
            const plant=smooth((t-.64)/.21)*(1-smooth((t-.87)/.13));
            const lean={...angles,spine:[.40,0,0],head:[-.19,0,0],
              shoulderL:[.21,0,-.35],shoulderR:[.60,0,.30],
              elbowL:[-.68,0,0],elbowR:[-.73,0,0],
              hipL:[angles.hipL[0]*1.35,0,0],hipR:[angles.hipR[0]*1.35,0,0]};
            angles=blend(angles,lean,sprint*.78);
            angles=blend(angles,{...angles,spine:[.18,0,0],hipL:[-.22,0,0],
              hipR:[.28,0,0],kneeL:[.50,0,0],kneeR:[.29,0,0]},plant*.62);
            y-=plant*.035;
            dash={progress:t,step:fraction,yaw:legHeading,travel:eased*Math.hypot(b.x-a.x,b.z-a.z)};
          }
        } else {
          if (event.from) ({x,z}=event.from);
          if (event.toward) {
            const targetYaw=heading(event.from,event.toward);
            // Sight uses the original authoritative path/facing, never the lunge.
            rawSight={x,z,yaw:targetYaw};
            yaw=Number.isFinite(event.fromYaw)&&!reduced?turnToward(event.fromYaw,targetYaw,t/.28):targetYaw;
          }
          if (event.name==='hit' && event.landing && time>=event.start) {
            const slide=smooth(t);
            x=mix(x,event.landing.x,slide);z=mix(z,event.landing.z,slide);
            // Air affects position immediately in the rules, just like before.
            if(rawSight){rawSight.x=player.position.x;rawSight.z=player.position.z;}
          }
          if (!reduced && contact[event.name]) {
            const lean=t<contact[event.name]?smooth(t/contact[event.name]):1-smooth((t-contact[event.name])/(1-contact[event.name]));
            const distance=event.name.toLowerCase().endsWith('sword')?.18:.10;
            x+=Math.sin(yaw)*distance*lean;z+=Math.cos(yaw)*distance*lean;
          }
          if (!reduced && event.name==='hit' && !event.landing) {
            const recoil=.13*Math.sin(Math.PI*t)**2;
            x-=Math.sin(yaw)*recoil;z-=Math.cos(yaw)*recoil;
          }
          angles=time<event.start ? (guarded ? rotations.guard : neutral) : pose(event.name,t);
          if (event.name==='guard' && time>=event.start) angles=blend(neutral,rotations.guard,smooth(t));
          if (contact[event.name] && time>=event.start) {
            effect={id:event.id,element:event.element??'Steel',progress:t,target:event.toward,
              contact:contact[event.name],kind:event.name.toLowerCase().endsWith('sword')?'Sword':'Staff',
              phaseSeed:event.id*.19,landing:event.landing};
          }
          if (event.name==='rest') y-=.066*Math.sin(Math.PI*t);
          if (event.name==='fall') y+=.16*t;
        }
      } else if (player.character.currentHP<=0) {
        y+=.16;
      }
      if(player.character.currentHP>0 && !guarded && !reduced){
        const t=event?clamp((time-event.start)/event.duration):0;
        const beat=event?1-smooth(t/.14)*smooth((1-t)/.14):1;
        const drift=.012*Math.sin(time/410 + (id==='player2'?2:0))*beat;
        const spine=angles.spine||neutral.spine;
        angles={...angles,spine:[spine[0]+drift,spine[1],spine[2]]};
      }
      // Restore neutral foot height; fade through the middle of a stride so
      // knee lift and the existing dash timing aren't flattened out.
      const t=event?clamp((time-event.start)/event.duration):0;
      let stanceDrop=.032;
      if(event?.name==='walk')stanceDrop*=1-smooth(t*4)*smooth((1-t)*4);
      if(event?.name==='fall')stanceDrop*=1-smooth(t*2);
      else if(player.character.currentHP<=0)stanceDrop=0;
      // Staff bearer keeps the long weapon away from the front knee. Ease
      // the extra arm adjustment out for the existing cast/attack animations.
      if(player.character.weapon==='Staff' && player.character.currentHP>0 && !guarded){
        const settle=event?1-smooth(t*5)*smooth((1-t)*5):1;
        angles=blend(angles,{...angles,shoulderR:[-.18,.12,.44],elbowR:[-.44,0,-.23],wristR:[.28,-.15,.13]},settle);
      }
      lastDrawnYaw[id]=yaw;
      const offset=(boardSize-1)/2, sight=rawSight||{x,z,yaw};
      return {x:x-offset,y,z:z-offset,yaw,angles,effect,dash,stanceDrop,
        sightX:sight.x-offset,sightZ:sight.z-offset,sightYaw:sight.yaw};

    }
    return { ingest,sample };
  }
  return {joints,compose,pose,timeline};
});

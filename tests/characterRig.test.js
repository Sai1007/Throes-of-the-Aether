'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const rig=require('../src/battlefield/characterRig.js');
const art=require('../src/battlefield/art/characterAppearance.js');
const fighter=require('../src/battlefield/art/fighterMesh.js');
const matrix={
  // DOC 001 — Support the test checks here by handling multiply.
  multiply(a,b){
    const out=new Float64Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)out[c*4+r]+=a[k*4+r]*b[c*4+k];
    return out;
  },
  // DOC 002 — Build a matrix or offset that moves a shape without changing its shape.
  translate(x,y,z){return [1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];},
  // DOC 003 — Build a matrix that rotates a shape around its axes.
  rotate([x,y,z]){
    const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
    const rx=[1,0,0,0,0,cx,sx,0,0,-sx,cx,0,0,0,0,1];
    const ry=[cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1];
    const rz=[cz,sz,0,0,-sz,cz,0,0,0,0,1,0,0,0,0,1];
    return this.multiply(this.multiply(ry,rx),rz);
  }
};
const position=/* DOC 004 — Support the test checks here by handling position. */(x,z,hp=100)=>({position:{x,z},character:{currentHP:hp}});
const base={x:1,y:0,z:2,yaw:0};
const joint=/* DOC 005 — Support the test checks here by handling joint. */(frames,key)=>Array.from(frames[key].slice(12,15));

test('all replaceable art parts attach to stable joints and use positive dimensions',/* DOC 006 — Verify this behavior: all replaceable art parts attach to stable joints and use positive dimensions. */()=>{
  const joints=new Set(rig.joints.map(/* DOC 007 — Convert each input item into the value the surrounding code needs. Applies once per item. */([id])=>id));
  assert.equal(joints.size,18);
  for(const part of Object.values(art.weapons).flat()){
    assert.ok(joints.has(part.joint),part.joint);
    assert.ok(art.palette[part.material],part.material);
    assert.ok(part.size.every(/* DOC 008 — Check whether the list meets the condition used here. */n=>Number.isFinite(n)&&n>0));
  }
  for(const v of fighter.build(rig.joints).vertices) {
    assert.ok(joints.has(v.j) && joints.has(v.other));
    assert.ok(v.blend>=0 && v.blend<=1);
  }
});
test('rotating a shoulder carries its elbow, wrist and weapon grip but leaves other arm and feet alone',/* DOC 009 — Verify this behavior: rotating a shoulder carries its elbow, wrist and weapon grip but leaves other arm and feet alone. */()=>{
  const neutral=rig.compose({...base,angles:{}},matrix);
  const swung=rig.compose({...base,angles:{shoulderR:[-Math.PI/2,0,0]}},matrix);
  for(const name of ['elbowR','wristR','gripR']) assert.notDeepEqual(joint(swung,name),joint(neutral,name));
  for(const name of ['wristL','ankleR','ankleL']) assert.deepEqual(joint(swung,name),joint(neutral,name));
});
test('walk follows a corner tile instead of cutting diagonally, then queues arm action',/* DOC 010 — Verify this behavior: walk follows a corner tile instead of cutting diagonally, then queues arm action. */()=>{
  const line=rig.timeline();
  line.ingest({phase:'deployment',cues:[]},0);
  const from={x:3,z:3}, turn={x:4,z:3}, finish={x:4,z:4};
  const cues=[{id:1,actor:'player1',name:'walk',path:[from,turn,finish]},
    {id:2,actor:'player1',name:'sword',target:'player2',from:finish,toward:{x:5,z:4}}];
  line.ingest({phase:'battle',cues},100);
  const own=position(4,4),opponent=position(5,4);
  const draw=/* DOC 011 — Support the test checks here by handling draw. */t=>line.sample('player1',t,own,opponent,false);
  assert.deepEqual([draw(100).x,draw(100).z],[-1.5,-1.5]);
  assert.deepEqual([draw(270).x,draw(270).z],[-.5,-1.5]);
  assert.deepEqual([draw(355).x,draw(355).z],[-.5,-.875]);
  assert.deepEqual([draw(355).sightX,draw(355).sightZ],[-.5,-1]);
  assert.deepEqual([draw(440).x,draw(440).z],[-.5,-.5]);
  const angle=draw(640).angles.shoulderR;
  assert.notDeepEqual(angle,rig.pose('idle',0).shoulderR);
  line.ingest({phase:'battle',cues},650); // repeated poll should not replay the same swing
  assert.deepEqual(draw(1100).angles.shoulderR,rig.pose('idle',0).shoulderR);
});
test('victim reacts after the attack starts; finished and reset snapshots use the correct pose',/* DOC 012 — Verify this behavior: victim reacts after the attack starts; finished and reset snapshots use the correct pose. */()=>{
  const line=rig.timeline();
  line.ingest({phase:'battle',cues:[]},0);
  line.ingest({phase:'finished',cues:[{id:1,actor:'player1',name:'staff',target:'player2',
    from:{x:4,z:4},toward:{x:6,z:4},knockout:true}]},100);
  const draw=/* DOC 013 — Support the test checks here by handling draw. */(t,hp=0)=>line.sample('player2',t,position(6,4,hp),position(4,4),false);
  assert.equal(draw(200).angles.root,undefined);
  assert.ok(draw(590).angles.root[2]<0);
  assert.equal(draw(1000).angles.root[2],-1.45);
  line.ingest({phase:'deployment',cues:[]},1001);
  assert.equal(draw(1060,100).angles.root,undefined);
});

test('walk eases in and out, turns continuously, and keeps original sight heading',/* DOC 014 — Verify this behavior: walk eases in and out, turns continuously, and keeps original sight heading. */()=>{
  const line=rig.timeline(12), own=position(4,4), other=position(5,4);
  line.ingest({phase:'deployment',cues:[]},0);
  line.sample('player1',0,position(3,3),other,false,0);
  line.ingest({phase:'battle',cues:[{id:1,actor:'player1',name:'walk',
    path:[{x:3,z:3},{x:4,z:3},{x:4,z:4}]}]},100);
  const draw=/* DOC 015 — Support the test checks here by handling draw. */t=>line.sample('player1',t,own,other,false,0);
  const atStart=draw(100), first=draw(110), before=draw(269), at=draw(270), after=draw(271), nearEnd=draw(430), finish=draw(440);
  assert.equal(atStart.yaw,0);
  assert.equal(atStart.sightYaw,Math.PI/2);
  assert.ok(first.x-atStart.x<1/17);
  assert.ok(Math.abs(before.yaw-after.yaw)<.1);
  assert.ok(Math.abs(at.yaw-Math.PI/4)<.001);
  assert.equal(at.sightYaw,0);
  assert.ok(finish.z-nearEnd.z<1/17);
  assert.equal(before.z,-2.5);
  assert.equal(after.x,-1.5);
  const idle=rig.pose('idle',0);
  for(const [j,angle] of Object.entries(idle))assert.deepEqual(rig.pose('walk',0,0)[j],angle);
  for(const [j,angle] of Object.entries(idle))assert.deepEqual(rig.pose('walk',1,2)[j],angle);
});

test('Air displacement and the sword lunge interpolate without changing the authoritative tile',/* DOC 016 — Verify this behavior: Air displacement and the sword lunge interpolate without changing the authoritative tile. */()=>{
  const line=rig.timeline(12);
  line.ingest({phase:'battle',cues:[]},0);
  line.ingest({phase:'battle',cues:[{id:1,actor:'player1',name:'infusedSword',target:'player2',
    from:{x:4,z:4},toward:{x:5,z:4},landing:{x:6,z:4},element:'Air'}]},100);
  const own=position(4,4),foe=position(6,4);
  const swing=line.sample('player1',420,own,foe,false,Math.PI/2);
  assert.ok(swing.x>4-5.5 && swing.x<4.25-5.5);
  assert.equal(swing.sightX,4-5.5);
  const knockback=line.sample('player2',550,foe,own,false);
  assert.ok(knockback.x>5-5.5 && knockback.x<6-5.5);
  assert.equal(knockback.sightX,6-5.5);
  assert.equal(line.sample('player2',850,foe,own,false).x,6-5.5);
  assert.deepEqual(foe.position,{x:6,z:4});
});

test('fighter has a weighted undersuit, genuine folded cloth and both approved weapons',/* DOC 017 — Verify this behavior: fighter has a weighted undersuit, genuine folded cloth and both approved weapons. */()=>{
  const mesh=fighter.build(rig.joints);
  for(const pair of [['elbowL','shoulderL'],['elbowR','shoulderR'],['kneeL','hipL'],['kneeR','hipR']]){
    assert(mesh.vertices.some(/* DOC 018 — Check whether the list meets the condition used here. */v=>v.j===pair[0]&&v.other===pair[1]&&v.blend>0&&v.blend<1));
  }
  assert(mesh.vertices.filter(/* DOC 019 — Keep only entries that pass this condition. */v=>v.cape>.5).length>700);
  assert(mesh.ranges.every(/* DOC 020 — Check whether the list meets the condition used here. */({count})=>count>0&&count%3===0));
  assert(art.weapons.Sword.some(/* DOC 021 — Check whether the list meets the condition used here. */p=>p.shape==='longsword'));
  assert(art.weapons.Staff.some(/* DOC 022 — Check whether the list meets the condition used here. */p=>p.shape==='staffCrystal'));
  assert(!JSON.stringify(art.weapons).toLowerCase().includes('shield'));
});
test('live mesh stays finite through all animations and follows the character, not the camera',/* DOC 023 — Verify this behavior: live mesh stays finite through all animations and follows the character, not the camera. */()=>{
  const mesh=fighter.build(rig.joints),out=new Float32Array(mesh.vertices.length*6);
  const sample={...base,angles:rig.pose('idle',0)};
  const idle=fighter.skin(mesh,rig.compose(sample,matrix),out,0,0).slice();
  fighter.skin(mesh,rig.compose({...sample,x:base.x+1},matrix),out,0,0);
  for(let i=0;i<idle.length;i+=6){
    assert.ok(Math.abs(out[i]-idle[i]-1)<1e-6);
    assert.ok(Math.abs(out[i+1]-idle[i+1])<1e-6);
  }
  for(const name of ['walk','sword','staff','infusedSword','infusedStaff','guard','rest','hit','fall']){
    fighter.skin(mesh,rig.compose({...base,angles:rig.pose(name,.45,1.2)},matrix),out,330,.5);
    assert(out.every(Number.isFinite),name);
    assert(out.some(/* DOC 024 — Check whether the list meets the condition used here. */(n,i)=>Math.abs(n-idle[i])>.06),name);
  }
});
test('ready stance breathes gently without lifting the planted fighter root',/* DOC 025 — Verify this behavior: ready stance breathes gently without lifting the planted fighter root. */()=>{
  const line=rig.timeline(), own=position(4,4),other=position(6,4);
  const a=line.sample('player1',10,own,other,false), b=line.sample('player1',140,own,other,false);
  assert.equal(a.y,b.y);
  assert.notEqual(a.angles.spine[0],b.angles.spine[0]);
  const fixed=rig.timeline(10,true);
  assert.deepEqual(fixed.sample('player1',10,own,other,false).angles,fixed.sample('player1',140,own,other,false).angles);
});

test('ready stance places one foot ahead of the other and lowers the hips near the floor',/* DOC 026 — Verify this behavior: ready stance places one foot ahead of the other and lowers the hips near the floor. */()=>{
  const line=rig.timeline(10,true);
  const draw=line.sample('player1',0,position(4,4),position(4,6),false,0);
  const frames=rig.compose(draw,matrix);
  const [xl,yl,zl]=joint(frames,'ankleL');
  const [xr,yr,zr]=joint(frames,'ankleR');
  assert.ok(zl-zr>.20,'feet must be visibly staggered, not lined up');
  assert.ok(xr-xl>.26,'the feet should straddle rather than stack');
  assert.ok(Math.abs(yl-yr)<.03,'both heels stay near the floor');
  assert(draw.stanceDrop>.025);
  assert(draw.angles.spine[0]>.15);
  const staff=position(4,4);staff.character.weapon='Staff';
  assert.ok(line.sample('player1',0,staff,position(4,6),false,0).angles.shoulderR[2]>draw.angles.shoulderR[2]);
});

'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const fx=require('../src/battlefield/battleMotionFx.js');
const rig=require('../src/battlefield/characterRig.js');
const offset=5.5;
const elements=['Fire','Water','Air','Earth'];
const pose=/* DOC 001 — Support the test checks here by handling pose. */(element,kind='Sword',progress=.59)=>({x:-1.5,y:.115,z:-5.5,yaw:Math.PI/2,effect:{
  contact:.46,kind,element,progress,target:{x:5,z:0},phaseSeed:.3
}});
const shapes=/* DOC 002 — Check the expected result or report a test failure. */(effect)=>effect.forEach(/* DOC 003 — Check the expected result or report a test failure. */x=>{
  assert.ok(x.position.every(Number.isFinite));
  assert.ok(x.size.every(/* DOC 004 — Check whether the list meets the condition used here. */n=>Number.isFinite(n)&&n>0));
  assert.ok(x.alpha>0&&x.alpha<=1);
});
test('all phases and both weapons emit finite, bounded, distinguishable effects',/* DOC 005 — Verify this behavior: all phases and both weapons emit finite, bounded, distinguishable effects. */()=>{
  const signatures=[];
  for(const element of elements){
    const cast=fx.strike(pose(element,'Staff',.39),offset);
    const slash=fx.strike(pose(element,'Sword',.42),offset);
    const impact=fx.strike(pose(element),offset);
    for(const list of [cast,slash,impact]){
      assert.ok(list.length>2&&list.length<=72);
      shapes(list);
    }
    signatures.push(JSON.stringify(impact));
  }
  assert.equal(new Set(signatures).size,4);
});
test('no impact or ranged cast is drawn toward a hidden target',/* DOC 006 — Verify this behavior: no impact or ranged cast is drawn toward a hidden target. */()=>{
  assert.deepEqual(fx.strike(pose('Fire','Staff',.86),offset,false),[]);
  const sourceOnly=fx.strike(pose('Water','Staff',.39),offset,false);
  shapes(sourceOnly);assert.ok(sourceOnly.every(/* DOC 007 — Check whether the list meets the condition used here. */x=>Math.abs(x.position[0]+1.5)<1.4));
});
test('normal attacks, arming, and short-lived effects are distinct and expire',/* DOC 008 — Verify this behavior: normal attacks, arming, and short-lived effects are distinct and expire. */()=>{
  shapes(fx.charge(pose('Fire'),'Fire',980));assert.ok(fx.charge(pose('Fire'),'Fire',980).length>0);
  assert.deepEqual(fx.charge(pose('Fire'),'Steel',980),[]);
  assert.ok(fx.strike(pose('Steel'),offset).length>=5);
  assert.deepEqual(fx.strike(pose('Fire','Sword',1),offset),[]);
  assert.deepEqual(fx.strike(pose('Air','Staff',0),offset),[]);
  assert.deepEqual(fx.strike(pose('Air','Staff',.39),offset,true,true),[]);
});
test('dash never shortcuts a corner or changes sight, and reduced motion has no dust/trail',/* DOC 009 — Verify this behavior: dash never shortcuts a corner or changes sight, and reduced motion has no dust/trail. */()=>{
  const cues=[{id:1,actor:'player1',name:'walk',path:[{x:3,z:0},{x:4,z:0},{x:4,z:1}]}];
  const own={position:{x:4,z:1},character:{currentHP:100}}, other={position:{x:6,z:0}};
  const go=/* DOC 010 — Support the test checks here by handling go. */(reduced,t)=>{
    const line=rig.timeline(12,reduced);
    line.ingest({phase:'battle',cues:[]},0);line.ingest({phase:'battle',cues},100);
    return line.sample('player1',t,own,other,false,0);
  };
  const dash=go(false,242),reduced=go(true,242);
  assert.ok(dash.dash);assert.equal(reduced.dash,null);
  assert.equal(dash.z,-5.5);
  assert.deepEqual([dash.sightX,dash.sightZ,dash.sightYaw],[reduced.sightX,reduced.sightZ,reduced.sightYaw]);
  const trail=fx.dash(dash);shapes(trail);assert.ok(trail.length>0);
  assert.deepEqual(fx.dash(reduced),[]);
  assert.equal(go(false,440).dash,null);
});

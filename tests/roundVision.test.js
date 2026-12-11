'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vision=require('../src/battlefield/roundVision.js');
const eye={x:4,z:4};
const targets=/* DOC 001 — Support the test checks here by handling targets. */(a,b)=>({x:a,z:b});

test('the field is clear nearby, fades in every direction and reaches slightly farther forward',/* DOC 002 — Verify this behavior: the field is clear nearby, fades in every direction and reaches slightly farther forward. */()=>{
  for (const p of [[3,4],[5,4],[4,3],[4,5]]) assert.ok(vision.strength(eye,0,...p)>.9);
  assert.ok(vision.strength(eye,0,4,7)>vision.strength(eye,0,4,8));
  assert.ok(vision.strength(eye,0,4,8)>vision.strength(eye,0,4,0));
  assert.equal(vision.strength(eye,0,10,4),0);
  assert.equal(vision.strength(eye,Math.PI,4,0),vision.strength(eye,0,4,8));
});

test('a wall itself is visible; beyond it and across covered corners are blocked',/* DOC 003 — Verify this behavior: a wall itself is visible; beyond it and across covered corners are blocked. */()=>{
  const blocked=vision.blockers([{x:4,z:5,axis:'x',length:2}]);
  assert.equal(vision.openRay(eye,targets(4,5),blocked),true);
  assert.equal(vision.openRay(eye,targets(4,6),blocked),false);
  assert.equal(vision.openRay(eye,targets(2,5),blocked),true);
  assert.equal(vision.openRay(eye,targets(6,6),blocked),false);
  assert.equal(vision.seesTarget(eye,0,targets(4,7),blocked,10),false);
  assert.equal(vision.seesTarget(eye,0,targets(2,5),blocked,10),true);
  assert.equal(vision.seesTarget(eye,0,targets(4,10),blocked,10),false);
  const mask=vision.mask(eye,blocked,10,100);
  const at=/* DOC 004 — Place a mesh point relative to a named joint. */(x,z)=>mask[(z*10+5)*100+(x*10+5)];
  assert.equal(at(4,5),255);
  assert.equal(at(4,6),0);
});

test('facing tracks the last leg of an accepted move; camera angle is not an input',/* DOC 005 — Verify this behavior: facing tracks the last leg of an accepted move; camera angle is not an input. */()=>{
  const f=vision.facingTracker();
  f.update({phase:'deployment',cues:[]});
  assert.equal(f.angle('player1'),0);
  f.update({phase:'battle',cues:[{id:1,actor:'player1',name:'walk',path:[eye,targets(4,5),targets(3,5)]}]});
  assert.equal(f.angle('player1'),-Math.PI/2);
  f.update({phase:'battle',cues:[{id:2,actor:'player2',name:'cast',from:targets(6,5),toward:targets(5,5)}]});
  assert.equal(f.angle('player2'),-Math.PI/2);
  assert.equal(f.angle('player1'),-Math.PI/2);
  f.update({phase:'deployment',cues:[]});
  assert.equal(f.angle('player1'),0);
  assert.equal(f.angle('player2'),Math.PI);
});

test('the new far edge is sampled on the same tile scale',/* DOC 006 — Verify this behavior: the new far edge is sampled on the same tile scale. */()=>{
  const eye={x:10,z:10}, clear=new Set();
  assert.equal(vision.seesTarget(eye,0,{x:11,z:11},clear,12),true);
  assert.equal(vision.seesTarget(eye,0,{x:12,z:11},clear,12),false);
  const mask=vision.mask(eye,clear,12,120);
  assert.ok(mask[115*120+115]>0);
});

test('a two-tile wall breaks sight behind both of its tiles',/* DOC 007 — Verify this behavior: a two-tile wall breaks sight behind both of its tiles. */()=>{
  const wall=vision.blockers([{x:5,z:5,axis:'x',length:2,type:'wall'}]);
  for(const x of [5,6]){
    const eye={x,z:4};
    assert.equal(vision.seesTarget(eye,0,{x,z:6},wall,12),false);
    assert.equal(vision.seesTarget(eye,0,{x,z:6},new Set(),12),true);
  }
});

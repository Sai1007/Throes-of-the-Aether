'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {create}=require('../src/battlefield/combatCamera.js');
const base={target:[0,0,0],projection:'ortho',distance:22.5,elevation:.8,azimuth:.7};
const hit={id:1,actor:'player1',target:'player2',from:{x:3,z:0},toward:{x:6,z:0}};
const state=/* DOC 001 — Support the test checks here by handling state. */(cues=[],phase='battle')=>({phase,cues});
test('visible attack uses perspective, frames both and restores exact tactical view',/* DOC 002 — Verify this behavior: visible attack uses perspective, frames both and restores exact tactical view. */()=>{
  const camera=create(5.5);
  camera.observe(state(),0,/* DOC 003 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  camera.observe(state([hit]),100,/* DOC 004 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  const close=camera.sample(base,400);
  assert.equal(close.projection,'perspective');
  assert.deepEqual(close.target,[-1,.47,-5.5]);
  assert.ok(close.distance<base.distance);
  assert.deepEqual(camera.sample(base,1300),base);
  assert.deepEqual(base.target,[0,0,0]);
});
test('hidden and historical attacks never trigger camera movement',/* DOC 005 — Verify this behavior: hidden and historical attacks never trigger camera movement. */()=>{
  const camera=create(5.5);
  camera.observe(state([hit]),0,/* DOC 006 — Apply the small conversion or check shown here for the surrounding code. */()=>true); // attach during play: no old replay
  assert.equal(camera.sample(base,400),base);
  const hidden={...hit,id:2};
  camera.observe(state([hit,hidden]),500,/* DOC 007 — Apply the small conversion or check shown here for the surrounding code. */()=>false);
  camera.observe(state([hit,hidden]),600,/* DOC 008 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  assert.equal(camera.sample(base,700),base);
});
test('timer snapshots cannot restart a cue; rematch and manual skip clear the shot',/* DOC 009 — Verify this behavior: timer snapshots cannot restart a cue; rematch and manual skip clear the shot. */()=>{
  const camera=create(5.5);
  camera.observe(state(),0,/* DOC 010 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  camera.observe(state([hit]),50,/* DOC 011 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  camera.observe(state([hit]),1100,/* DOC 012 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  assert.equal(camera.sample(base,1250),base);
  camera.observe(state([{...hit,id:2}],'finished'),1320,/* DOC 013 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  assert.notEqual(camera.sample(base,1400),base);
  camera.cancel();
  assert.equal(camera.sample(base,1450),base);
  camera.observe(state([{...hit,id:3}],'finished'),1600,/* DOC 014 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  camera.observe(state([],'deployment'),1650,/* DOC 015 — Apply the small conversion or check shown here for the surrounding code. */()=>true);
  assert.equal(camera.sample(base,1700),base);
});

'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fx=require('../src/battlefield/infusionFx.js');
const shapes=/* DOC 001 — Support the test checks here by handling shapes. */(element,progress)=>fx.primitives({x:0,z:0,yaw:0,effect:{element,progress,target:{x:4.5,z:5.5}}});
test('element silhouettes differ and all visual pieces fade out',/* DOC 002 — Verify this behavior: element silhouettes differ and all visual pieces fade out. */()=>{
  const fire=shapes('Fire',.68),water=shapes('Water',.68),air=shapes('Air',.51),earth=shapes('Earth',.68);
  assert.ok(fire.some(/* DOC 003 — Check whether the list meets the condition used here. */x=>x.mesh==='point'));
  assert.ok(water.some(/* DOC 004 — Check whether the list meets the condition used here. */x=>x.mesh==='facet'&&x.size[1]>.09));
  assert.ok(air.length>0&&air.every(/* DOC 005 — Check whether the list meets the condition used here. */x=>x.size[1]<.05));
  assert.ok(earth.some(/* DOC 006 — Check whether the list meets the condition used here. */x=>x.size[0]>=.1&&x.position[1]<.65));
  for(const name of ['Fire','Water','Air','Earth']){
    assert.deepEqual(shapes(name,1),[]);
    assert.ok(shapes(name,.6).every(/* DOC 007 — Check whether the list meets the condition used here. */x=>x.position.every(Number.isFinite)));
  }
});
test('sound requires opt-in, skips old cues, plays a cue once and stops when muted',/* DOC 008 — Verify this behavior: sound requires opt-in, skips old cues, plays a cue once and stops when muted. */()=>{
  const played=[],paused=[];
  const f=fx.audioController(/* DOC 009 — Store the calculated value for the next step. */name=>({/* DOC 010 — Store the calculated value for the next step. */play(){played.push(name);},/* DOC 011 — Store the calculated value for the next step. */pause(){paused.push(name);}}));
  const cue=/* DOC 012 — Support the test checks here by handling cue. */(id,element,progress=.01)=>f.cue({id,element,progress});
  assert.equal(cue(1,'Fire'),false);
  assert.equal(f.toggle(),true);
  assert.equal(cue(1,'Fire'),false);
  assert.equal(cue(2,'Water'),true);
  assert.equal(cue(2,'Water'),false);
  assert.equal(cue(3,'Air',.9),false);
  assert.equal(f.toggle(),false);
  assert.deepEqual(played,['Water']); assert.deepEqual(paused,['Water']);
});

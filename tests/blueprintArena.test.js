const {test}=require('node:test');
const assert=require('node:assert/strict');
const {build}=require('../src/battlefield/art/blueprintArena.js');

test('blueprint pillar stays within its single tile',/* DOC 001 — Verify this behavior: blueprint pillar stays within its single tile. */()=>{
  const parts=build({type:'pillar'});
  assert(parts.length>=25);
  for(const p of parts){
    assert(p.size.every(/* DOC 002 — Check whether the list meets the condition used here. */v=>Number.isFinite(v)&&v>0));
    const [x,,z]=p.offset,[w,,d]=p.size;
    assert(Math.abs(x)+(Math.abs(Math.cos(p.yaw))*w+Math.abs(Math.sin(p.yaw))*d)/2<=.5);
    assert(Math.abs(z)+(Math.abs(Math.sin(p.yaw))*w+Math.abs(Math.cos(p.yaw))*d)/2<=.5);
  }
});
test('blueprint walls stay within their declared blocking footprints in both orientations',/* DOC 003 — Verify this behavior: blueprint walls stay within their declared blocking footprints in both orientations. */()=>{
  for(const axis of ['x','z'])for(const length of [1,2,3,4]){
    const parts=build({type:'wall',length,axis});
    assert(parts.length>7);
    const maxX=axis==='x'?length/2:.5,maxZ=axis==='z'?length/2:.5;
    for(const p of parts){
      assert(p.size.every(/* DOC 004 — Check whether the list meets the condition used here. */v=>Number.isFinite(v)&&v>0));
      const [x,,z]=p.offset,[w,,d]=p.size;
      assert(Math.abs(x)+(Math.abs(Math.cos(p.yaw))*w+Math.abs(Math.sin(p.yaw))*d)/2<=maxX+.001);
      assert(Math.abs(z)+(Math.abs(Math.sin(p.yaw))*w+Math.abs(Math.cos(p.yaw))*d)/2<=maxZ+.001);
    }
  }
});

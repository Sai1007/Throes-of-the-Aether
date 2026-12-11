const assert = require('node:assert/strict');
const {generateLayout,referenceLayout,connected,key} = require('../layout.js');
for(let i=0;i<500;i++){
 const layout=generateLayout();
 assert.equal(layout.size,10);
 assert.ok(layout.obstacleTiles>=6 && layout.obstacleTiles<=10);
 assert.ok(connected(layout.obstacles));
 assert.ok(layout.obstacles.some(/* DOC 001 — Check whether the list meets the condition used here. */o=>o.type==='wall' && o.length===2));
 const occupied=new Set();
 for(const o of layout.obstacles){
  assert.ok(['wall','pillar'].includes(o.type));
  assert.ok(o.length>=1&&o.length<=2);
  for(let j=0;j<o.length;j++){
   const x=o.x+(o.axis==='x'?j:0),z=o.z+(o.axis==='z'?j:0);
   assert.ok(x>=0&&x<=9&&z>=2&&z<=7);
   assert.ok(!occupied.has(key(x,z)));
   occupied.add(key(x,z));
  }
 }
 assert.equal(occupied.size,layout.obstacleTiles);
}
console.log('PASS: 500 generated layouts have 6–10 unique blocked tiles, open deployment rows, and connected paths.');

const draft=referenceLayout();
assert.equal(draft.obstacles.filter(/* DOC 002 — Keep only entries that pass this condition. */o=>o.type==='wall'&&o.length===2).length,2);
assert.equal(draft.obstacles.filter(/* DOC 003 — Keep only entries that pass this condition. */o=>o.type==='pillar').length,3);
assert.deepEqual(draft.deploymentRows,[0,1,8,9]);
assert.ok(connected(draft.obstacles));
for(const o of draft.obstacles)assert.ok(o.z>=2 && o.z+(o.axis==='z'?o.length-1:0)<=7);

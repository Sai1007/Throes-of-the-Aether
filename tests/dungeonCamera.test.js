const {test}=require('node:test');
const assert=require('node:assert/strict');
const {framing}=require('../src/battlefield/dungeonCamera.js');
const frame=/* DOC 001 — Support the test checks here by handling frame. */(x,z,yaw=0)=>framing({x,z,yaw,size:10});
test('center view follows your fighter with a little view ahead',/* DOC 002 — Verify this behavior: center view follows your fighter with a little view ahead. */()=>{
 assert.deepEqual(frame(0,-.91),{target:[0,.58,0],edge:false});
 assert.deepEqual(frame(1,-.91),{target:[1,.58,0],edge:false});
});
test('near an edge the target stops and the character can move off center',/* DOC 003 — Verify this behavior: near an edge the target stops and the character can move off center. */()=>{
 const a=frame(3.1,3.1),b=frame(4.5,4.5);
 assert.deepEqual(a,b);
 assert.deepEqual(a,{target:[2.78,.58,2.78],edge:true});
 assert.deepEqual(frame(-4.5,-4.5,Math.PI),{target:[-2.78,.58,-2.78],edge:true});
});

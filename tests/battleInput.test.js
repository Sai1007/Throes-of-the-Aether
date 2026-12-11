const {test}=require('node:test');
const assert=require('node:assert/strict');
const input=require('../src/battlefield/battleInput.js');
test('WASD and arrows follow the view throughout a full orbit',/* DOC 001 — Verify this behavior: WASD and arrows follow the view throughout a full orbit. */()=>{
  const expected=[[-1,0],[0,-1],[1,0],[0,1]];
  for(let q=0;q<4;q++){
    const heading=q*Math.PI/2;
    const [x,z]=expected[q];
    const right=[-z,x].map(/* DOC 002 — Convert each input item into the value the surrounding code needs. Applies once per item. */n=>n||0);
    assert.deepEqual(input.direction('w',heading),[x,z]);
    assert.deepEqual(input.direction('arrowup',heading),[x,z]);
    assert.deepEqual(input.direction('d',heading),right);
    assert.deepEqual(input.direction('arrowright',heading),right);
    assert.deepEqual(input.direction('s',heading),[-x,-z].map(/* DOC 003 — Convert each input item into the value the surrounding code needs. Applies once per item. */n=>n||0));
  }
  assert.deepEqual(input.direction('w',Math.PI/4),input.direction('w',-7*Math.PI/4));
  assert.equal(input.direction('f',0),null);
});
test('opponent picking finds body height but misses neighboring cells',/* DOC 004 — Verify this behavior: opponent picking finds body height but misses neighboring cells. */()=>{
  assert.equal(input.rayHitsUnit([1,4,4],[0,-1,-1],1,1),true);
  assert.equal(input.rayHitsUnit([1,4,4],[0,-1,-1],2,1),false);
  assert.equal(input.rayHitsUnit([1,4,4],[0,1,1],1,1),false);
});

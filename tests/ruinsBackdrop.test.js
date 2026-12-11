const {test}=require('node:test');
const assert=require('node:assert/strict');
const {parts,sky}=require('../src/battlefield/art/ruinsBackdrop.js');
test('dungeon masonry stays outside gameplay and detail is limited to shallow moss or elevated torches',/* DOC 001 — Verify this behavior: dungeon masonry stays outside gameplay and detail is limited to shallow moss or elevated torches. */()=>{
  assert.ok(parts.length>=100&&parts.length<=175);
  assert.ok(sky.every(/* DOC 002 — Check whether the list meets the condition used here. */c=>c>=0&&c<=1));
  for(const p of parts){
    const [x,y,z]=p.position;
    const [pitch,yaw,roll]=p.rotation;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch),cz=Math.cos(roll),sz=Math.sin(roll);
    const basis=[[cy*cz+sy*sx*sz,-cy*sz+sy*sx*cz,sy*cx],[cx*sz,cx*cz,-sx],[-sy*cz+cy*sx*sz,sy*sz+cy*sx*cz,cy*cx]];
    const [dx,dy,dz]=basis.map(/* DOC 003 — Convert each input item into the value the surrounding code needs. Applies once per item. */row=>row.reduce(/* DOC 004 — Combine list entries into one accumulated result. */(n,k,i)=>n+Math.abs(k)*p.size[i]*.55,0));
    assert.ok([...p.position,...p.rotation,...p.size,...p.color].every(Number.isFinite));
    assert.ok(p.size.every(/* DOC 005 — Check whether the list meets the condition used here. */n=>n>0));
    assert.ok(p.color.every(/* DOC 006 — Check whether the list meets the condition used here. */c=>c>=0&&c<=1));
    const moss=p.mesh==='point'&&Math.max(...p.size)<.16;
    const overheadSconce=y-dy>1.28&&Math.max(...p.size)<.22;
    assert.ok(Math.abs(x)-dx>=4.94 || Math.abs(z)-dz>=4.94 || y+dy<.103 || moss || overheadSconce,
      'decoration must not overlap board surface: '+JSON.stringify(p));
  }
});

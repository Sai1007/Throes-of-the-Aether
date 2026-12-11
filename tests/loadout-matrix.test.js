'use strict';
const {test}=require('node:test'), a=require('node:assert/strict');
const board=require('../src/gameplay/gameState.js'), chars=require('../src/character/character.js'), rules=require('../src/gameplay/battleRules.js');
const p='player1', q='player2';
const weapons=['Sword','Staff'], elements=['Fire','Water','Air','Earth'];
const base={Sword:[15,20],Staff:[10,30]};
// [power, spend including surcharge, damage multiplier] at equal stats.
const infused={Sword:{Fire:[22,40,1],Water:[15,30,1],Air:[17,20,1],Earth:[15,40,1.1]},
 Staff:{Fire:[15,50,1],Water:[10,40,1],Air:[12,30,1],Earth:[10,50,1.1]}};
// DOC 001 — Support the test checks here by handling run.
function run(w,e,ow,oe,order,critical){
 for(const id of [p,q])board.getPlayer(id).character=chars.createCharacter(id);
 board.gameState.obstacles=[];
 board.getPlayer(p).position=order==='move-first'?{x:4,z:5}:{x:4,z:4};
 board.getPlayer(q).position={x:5,z:4};
 const b=rules.createBattle(board,{now:/* DOC 002 — Support the test checks here by handling now. */()=>1000,random:/* DOC 003 — Support the test checks here by handling random. */()=>critical?.149:.15,prepareMs:0});
 const act=/* DOC 004 — Send the selected action to the match rules. */(id,type,extra={})=>b.act(id,{type,turnNumber:b.snapshot().turnNumber,...extra});
 const ok=/* DOC 005 — Support the test checks here by handling ok. */(id,type,extra)=>{const result=act(id,type,extra);a.equal(result.ok,true,result.error);};
 const no=/* DOC 006 — Support the test checks here by handling no. */(id,type,extra)=>{const before=b.snapshot();a.equal(act(id,type,extra).ok,false);a.deepEqual(b.snapshot(),before);};
 ok(p,'ready',{weapon:w,element:e,ready:true});
 ok(q,'ready',{weapon:ow,element:oe,ready:true});
 no(q,'attack');
 no(p,'rest'); // starts full
 if(order==='move-first'){
  ok(p,'move',{x:4,z:4});no(p,'move',{x:4,z:3});no(p,'rest');
 }
 if(order==='arm-then-hit'){
  ok(p,'arm');
  a.equal(b.snapshot().characters[q].currentHP,100);
  a.ok(b.snapshot().effects[p].armed);
  no(p,'rest');no(p,'defend');
 }
 const infusion=order!=='basic';
 ok(p,infusion&&order!=='arm-then-hit'?'ability':'attack');
 if(order==='hit-then-move')ok(p,'move',{x:4,z:3});
 const s=b.snapshot();
 const [power,cost,multiplier]=infusion?infused[w][e]:[...base[w],1];
 a.equal(s.characters[q].currentHP,100-Math.round(power*multiplier*(critical?1.5:1)));
 const moved=order==='move-first'||order==='hit-then-move';
 a.equal(s.characters[p].currentStamina,100-cost-(moved?10:0)+(infusion&&e==='Air'?(order==='move-first'?12:18):0));
 a.equal(s.acted,true); a.equal(s.moved,moved); a.equal(s.effects[p].armed,null);
 a.equal(s.effects[p].shield,infusion&&e==='Water'?.35:0);
 a.deepEqual(s.effects[q].burn,infusion&&e==='Fire'?(w==='Sword'?{hp:5,sta:0}:{hp:8,sta:10}):null);
 a.deepEqual(s.effects[q].queuedSlow,infusion&&e==='Earth'?[2,2,1]:null);
 a.equal(board.getPlayer(q).position.x,infusion&&e==='Air'?6:5);
 no(p,'ability');no(p,'rest');no(p,'defend');no(p,'arm');
 ok(p,'end'); const next=b.snapshot();
 a.equal(next.currentTurn,q);a.equal(next.moved,false);a.equal(next.acted,false);
 a.deepEqual(next.effects[q].slow,infusion&&e==='Earth'?[2,2,1]:[]);
 if(infusion&&e==='Fire'){
  const hp=next.characters[q].currentHP;
  if(oe==='Water'){ok(q,'arm');a.equal(b.snapshot().characters[q].currentHP,hp);a.equal(b.snapshot().effects[q].burn,null);}
  else {ok(q,'end');a.equal(b.snapshot().characters[q].currentHP,hp-(w==='Sword'?5:8));a.equal(b.snapshot().characters[q].currentStamina,w==='Sword'?100:90);}
 }
}
for(const w of weapons)for(const e of elements)for(const ow of weapons)for(const oe of elements){
 for(const order of ['basic','move-first','arm-then-hit','hit-then-move'])for(const critical of [false,true]){
  test(w+' '+e+' vs '+ow+' '+oe+' / '+order+' / '+(critical?'crit':'normal'),/* DOC 007 — Apply the small conversion or check shown here for the surrounding code. */()=>run(w,e,ow,oe,order,critical));
 }
}

'use strict';
const assert = require('node:assert/strict');
const { test, beforeEach } = require('node:test');
const board = require('../src/gameplay/gameState.js');
const chars = require('../src/character/character.js');
const rules = require('../src/gameplay/battleRules.js');
let battle, time, roll;
const p1 = 'player1', p2 = 'player2';
const player = /* DOC 001 — Provide a reusable player setup for several test cases. */id => board.getPlayer(id).character;
const place = /* DOC 002 — Provide a reusable place setup for several test cases. */(id,x,z) => assert.equal(board.setPlayerPosition(id,x,z), true);
const setWalls = /* DOC 003 — Check the expected result or report a test failure. */obstacles => assert.equal(board.setObstacles(obstacles),true);
const pillar = /* DOC 004 — Support the test checks here by handling pillar. */(x,z) => ({ x,z,type:'pillar' });
const ready = /* DOC 005 — Provide a reusable ready setup for several test cases. */(id, weapon='Sword',element='Fire') => battle.act(id,{type:'ready',ready:true,weapon,element});
const act = /* DOC 006 — Send the selected action to the match rules. */(id,type,params={}) => battle.act(id,{type,turnNumber:battle.snapshot().turnNumber,...params});
const ok = /* DOC 007 — Check the expected result or report a test failure. */result => assert.equal(result.ok,true,result.error);
const denied = /* DOC 008 — Check the expected result or report a test failure. */(result,reason) => { assert.equal(result.ok,false); assert.match(result.error,reason); };
// DOC 009 — Support the test checks here by handling adjacent.
function adjacent() { place(p1,4,4); place(p2,5,4); }
beforeEach(/* DOC 010 — Reset the test setup before each case so cases do not affect one another. */() => {
  for (const id of [p1,p2]) board.gameState.players[id].character = chars.createCharacter(id);
  board.gameState.obstacles = [];
  board.gameState.players[p1].position={x:4,z:0};
  board.gameState.players[p2].position={x:5,z:9};
  time = 1000; roll = 0.99;
  battle = rules.createBattle(board,{ now:/* DOC 011 — Support the test checks here by handling now. */()=>time,random:/* DOC 012 — Support the test checks here by handling random. */()=>roll, prepareMs:0 });
});
test('two Ready players start a battle; higher AGI acts first', /* DOC 013 — Verify this behavior: two Ready players start a battle; higher AGI acts first. */() => {
  player(p2).stats.AGI++;
  denied(act(p1,'move',{x:4,z:1}),/ready/);
  denied(ready(p1,['Sword']),/Sword/);
  denied(ready(p1,'Bow'),/Sword/);
  denied(ready(p1,'Sword','Aether'),/Fire, Water/);
  ok(ready(p1));
  assert.equal(battle.snapshot().phase,'deployment');
  assert.equal(player(p1).ready,true);
  ok(battle.act(p1,{type:'ready',ready:false}));
  ok(ready(p2,'Sword','Water'));
  assert.equal(battle.snapshot().phase,'deployment');
  ok(ready(p1));
  assert.equal(battle.snapshot().currentTurn,p2);
  assert.equal(battle.snapshot().deadline,time+30000);
  assert.equal(player(p1).inBattle,true);
  denied(ready(p1),/already/);
});
test('real paths cannot cross opponents or walls, even if the destination is close', /* DOC 014 — Verify this behavior: real paths cannot cross opponents or walls, even if the destination is close. */() => {
  place(p1,4,4); place(p2,4,5);
  setWalls([{...pillar(5,4),type:'wall',length:2,axis:'z'}]);
  assert.equal(rules.reachableTiles(board,p1).some(/* DOC 015 — Check whether the list meets the condition used here. */t=>t.x===6&&t.z===4),false);
  assert.equal(rules.reachableTiles(board,p1).some(/* DOC 016 — Check whether the list meets the condition used here. */t=>t.x===4&&t.z===6),false);
  assert.deepEqual(rules.reachableTiles(board,p1).find(/* DOC 017 — Return the first entry that satisfies this condition. */t=>t.x===3&&t.z===5),{x:3,z:5,cost:20});
  assert.equal(rules.reachableTiles(board,p1).every(/* DOC 018 — Check whether the list meets the condition used here. */t=>board.isInsideGrid(t.x,t.z)),true);
});
test('move, then attack once; invalid and repeated moves do not spend stamina', /* DOC 019 — Verify this behavior: move, then attack once; invalid and repeated moves do not spend stamina. */() => {
  place(p1,4,4); place(p2,6,4); ok(ready(p1)); ok(ready(p2));
  denied(act(p2,'move',{x:7,z:4}),/turn/);
  denied(act(p1,'move',{x:6,z:4}),/path/);
  denied(act(p1,'move',{x:'5',z:4}),/path/);
  assert.equal(player(p1).currentStamina,100);
  ok(act(p1,'move',{x:5,z:4}));
  assert.equal(player(p1).currentStamina,90);
  denied(act(p1,'move',{x:5,z:5}),/already moved/);
  ok(act(p1,'attack'));
  assert.equal(player(p1).currentStamina,70);
  assert.equal(player(p2).currentHP,85);
  denied(act(p1,'defend'),/main action/);
});
test('moving locks Rest without spending stamina or ending the turn', /* DOC 020 — Verify this behavior: moving locks Rest without spending stamina or ending the turn. */() => {
  ok(ready(p1)); ok(ready(p2)); player(p1).currentStamina=40;
  const oldTurn=battle.snapshot().turnNumber;
  ok(act(p1,'move',{x:4,z:3}));
  denied(act(p1,'rest'),/after moving/);
  assert.equal(player(p1).currentStamina,10);
  assert.equal(battle.snapshot().currentTurn,p1);
  assert.equal(battle.snapshot().effects[p1].rest,false);
  ok(act(p1,'end')); ok(act(p2,'end'));
  assert.equal(player(p1).currentStamina,40);
  denied(act(p1,'end',{turnNumber:oldTurn}),/turn/);
});
test('resting first ends the turn and applies the bonus only next turn', /* DOC 021 — Verify this behavior: resting first ends the turn and applies the bonus only next turn. */() => {
  ok(ready(p1)); ok(ready(p2)); player(p1).currentStamina=25;
  ok(act(p1,'rest'));
  assert.equal(player(p1).currentStamina,25);
  assert.equal(battle.snapshot().currentTurn,p2);
  denied(act(p1,'move',{x:4,z:1}),/turn/);
  ok(act(p2,'end'));
  assert.equal(player(p1).currentStamina,85);
});
test('host turn timer expires at 30 seconds and skips no extra turn', /* DOC 022 — Verify this behavior: host turn timer expires at 30 seconds and skips no extra turn. */() => {
  ok(ready(p1)); ok(ready(p2));
  time+=29999; assert.equal(battle.tick(),false);
  time++; assert.equal(battle.tick(),true);
  assert.equal(battle.snapshot().currentTurn,p2);
  assert.equal(battle.tick(),false);
  denied(act(p1,'end'),/turn/);
});
test('sword range is one tile and the shared sight check blocks stones and corners', /* DOC 023 — Verify this behavior: sword range is one tile and the shared sight check blocks stones and corners. */() => {
  place(p1,4,4); place(p2,6,4); setWalls([pillar(5,4)]);
  ok(ready(p1)); ok(ready(p2));
  denied(act(p1,'attack'),/range/);
  assert.equal(rules.clearShot(board,{x:4,z:4},{x:6,z:4}),false);
  assert.equal(rules.clearShot(board,{x:4,z:4},{x:5,z:5}),false);
  assert.equal(rules.clearShot(board,{x:5,z:5},{x:4,z:4}),false);
  assert.equal(player(p1).currentStamina,100);
  setWalls([]); place(p2,5,4); ok(act(p1,'attack'));
  assert.equal(player(p2).currentHP,85);
  assert.equal(player(p1).currentStamina,80);
});
test('defend halves critical damage and expires at defender’s next turn', /* DOC 024 — Verify this behavior: defend halves critical damage and expires at defender’s next turn. */() => {
  adjacent(); ok(ready(p1)); ok(ready(p2)); roll=0.05;
  ok(act(p1,'defend')); ok(act(p1,'end'));
  ok(act(p2,'attack'));
  assert.equal(player(p1).currentHP,89);
  assert.match(battle.snapshot().lastEvent,/critical hit/);
  ok(act(p2,'end'));
  assert.equal(battle.snapshot().guarding[p1],0);
});
test('Water is a damaging sword skill, not healing', /* DOC 025 — Verify this behavior: Water is a damaging sword skill, not healing. */() => {
  adjacent(); ok(ready(p1,'Sword','Water')); ok(ready(p2));
  player(p1).currentHP=81; ok(act(p1,'ability'));
  assert.equal(player(p1).currentHP,81);
  assert.equal(player(p2).currentHP,85);
  assert.equal(player(p1).currentStamina,70);
  assert.match(battle.snapshot().lastEvent,/Tide Slash/);
});
test('weapon range and ability costs cannot be bypassed, and knockout ends the match', /* DOC 026 — Verify this behavior: weapon range and ability costs cannot be bypassed, and knockout ends the match. */() => {
  place(p1,4,4); place(p2,6,4); ok(ready(p1)); ok(ready(p2));
  denied(act(p1,'attack'),/range/);
  player(p1).currentStamina=30;
  place(p2,5,4); denied(act(p1,'ability'),/stamina/); player(p2).currentHP=3;
  ok(act(p1,'attack'));
  const result = battle.snapshot();
  assert.equal(player(p2).currentHP,0);
  assert.equal(result.winner,p1);
  assert.equal(result.phase,'finished');
  assert.equal(result.deadline,null);
  denied(act(p1,'move'),/ready/);
  ok(act(p2,'rematch'));
  assert.equal(battle.snapshot().phase,'deployment');
  assert.equal(player(p2).currentHP,100);
  assert.equal(player(p1).ready,false);
});

test('render cues use accepted paths and ordered actions, never invalid attempts',/* DOC 027 — Verify this behavior: render cues use accepted paths and ordered actions, never invalid attempts. */()=>{
  place(p1,4,4); place(p2,6,5); setWalls([pillar(5,4)]);
  ok(ready(p1)); ok(ready(p2));
  denied(act(p1,'move',{x:5,z:4}),/path/);
  assert.deepEqual(battle.snapshot().cues,[]);
  ok(act(p1,'move',{x:5,z:5})); ok(act(p1,'attack')); ok(act(p1,'end'));
  const cues=battle.snapshot().cues;
  assert.deepEqual(cues.map(/* DOC 028 — Convert each input item into the value the surrounding code needs. Applies once per item. */c=>c.name),['walk','sword']);
  assert.deepEqual(cues[0].path,[{x:4,z:4},{x:4,z:5},{x:5,z:5}]);
  assert.equal(cues[1].target,p2);
  assert.ok(cues[0].id<cues[1].id);
  cues[0].path[0].x=999;
  assert.equal(battle.snapshot().cues[0].path[0].x,4);
  battle.reset(); assert.deepEqual(battle.snapshot().cues,[]);
});

test('preparation countdown locks actions and preserves the full first turn', /* DOC 029 — Verify this behavior: preparation countdown locks actions and preserves the full first turn. */() => {
  battle=rules.createBattle(board,{now:/* DOC 030 — Support the test checks here by handling now. */()=>time,random:/* DOC 031 — Support the test checks here by handling random. */()=>roll});
  ok(ready(p1)); ok(ready(p2));
  let snapshot=battle.snapshot();
  assert.equal(snapshot.phase,'countdown');
  assert.equal(snapshot.deadline,time+rules.PREPARE_MS);
  denied(act(p1,'move',{x:4,z:1}),/countdown/);
  denied(ready(p1),/already/);
  time+=rules.PREPARE_MS-1;
  assert.equal(battle.tick(),false);
  time++;
  assert.equal(battle.tick(),true);
  snapshot=battle.snapshot();
  assert.equal(snapshot.phase,'battle');
  assert.equal(snapshot.deadline,time+rules.TURN_MS);
  ok(act(p1,'move',{x:4,z:1}));
});

for (const weapon of ['Sword','Staff']) for (const element of ['Fire','Water','Air','Earth']) {
  test(weapon + ' with ' + element + ' uses the selected loadout and correct stats', /* DOC 032 — Apply the small conversion or check shown here for the surrounding code. */() => {
    const staff = weapon === 'Staff';
    place(p1,3,0);
    place(p2,staff ? 6 : 4,0);
    player(p1).stats.INT = 13;
    player(p1).stats.STR = 11;
    player(p2).stats.DEF = 12;
    ok(ready(p1,weapon,element));
    denied(ready(p1,staff ? 'Sword' : 'Staff'),/Unready/);
    assert.equal(player(p1).weapon,weapon);
    assert.equal(player(p1).element,element);
    ok(ready(p2));
    ok(act(p1,'ability'));
    const expectations={Sword:{Fire:[21,60],Water:[14,70],Air:[16,98],Earth:[15,60]},
      Staff:{Fire:[16,50],Water:[11,60],Air:[13,88],Earth:[12,50]}};
    const [damage,sta]=expectations[weapon][element];
    assert.equal(player(p2).currentHP,100-damage);
    assert.equal(player(p1).currentStamina,sta);
    const cue=battle.snapshot().cues.at(-1);
    assert.equal(cue.name,staff ? 'infusedStaff' : 'infusedSword');
    assert.equal(cue.element,element);
  });
}

test('Staff respects three-tile range and walls; rejects without spending stamina', /* DOC 033 — Verify this behavior: Staff respects three-tile range and walls; rejects without spending stamina. */() => {
  place(p1,3,4); place(p2,7,4);
  ok(ready(p1,'Staff')); ok(ready(p2));
  denied(act(p1,'attack'),/staff range/);
  place(p2,6,4); setWalls([pillar(4,4)]);
  denied(act(p1,'ability'),/obstacle/);
  assert.equal(player(p1).currentStamina,100);
  assert.equal(battle.snapshot().acted,false);
  setWalls([]); ok(act(p1,'attack'));
  assert.equal(player(p2).currentHP,90);
  assert.equal(player(p1).currentStamina,70);
  assert.equal(battle.snapshot().cues.at(-1).name,'staff');
});

test('a config-only weapon and element use the shared picker catalogs and combat math', /* DOC 034 — Verify this behavior: a config-only weapon and element use the shared picker catalogs and combat math. */() => {
  rules.WEAPONS.TestFocus = { power: 7, stat: 'INT', range: 2, cost: 2 };
  rules.ABILITIES.TestSpark = { powerBonus: 2, extraStamina: 1 };
  try {
    place(p1,3,0); place(p2,5,0);
    ok(ready(p1,'TestFocus','TestSpark')); ok(ready(p2));
    ok(act(p1,'ability'));
    assert.equal(player(p2).currentHP,91);
    assert.equal(player(p1).currentStamina,97);
    assert.equal(battle.snapshot().cues.at(-1).element,'TestSpark');
    assert.equal(battle.snapshot().cues.at(-1).name,'infusedStaff');
  } finally {
    delete rules.WEAPONS.TestFocus;
    delete rules.ABILITIES.TestSpark;
  }
});

// DOC 035 — Support the test checks here by handling staff fire against.
function staffFireAgainst(weapon, element) {
  adjacent(); ok(ready(p1,'Staff','Fire')); ok(ready(p2,weapon,element));
  ok(act(p1,'ability')); ok(act(p1,'end'));
}
test('Staff Fire drains the target only when burn ticks and 60 → 20 after three tiles', /* DOC 036 — Verify this behavior: Staff Fire drains the target only when burn ticks and 60 → 20 after three tiles. */() => {
  staffFireAgainst('Staff','Earth'); player(p2).currentStamina=60;
  assert.equal(player(p1).currentStamina,50);
  assert.equal(player(p2).currentHP,85);
  assert.equal(player(p2).currentStamina,60);
  ok(act(p2,'move',{x:5,z:7}));
  assert.equal(player(p2).currentHP,77);
  assert.equal(player(p2).currentStamina,20);
  place(p1,5,4);
  denied(act(p2,'attack'),/stamina/);
});
test('Water commitment before moving pays only its premium; cleanses HP and stamina burn', /* DOC 037 — Verify this behavior: Water commitment before moving pays only its premium; cleanses HP and stamina burn. */() => {
  staffFireAgainst('Sword','Water'); player(p2).currentStamina=60;
  ok(act(p2,'arm')); assert.equal(player(p2).currentStamina,50);
  assert.equal(battle.snapshot().effects[p2].burn,null);
  denied(act(p2,'rest'),/unavailable/);
  ok(act(p2,'attack'));
  assert.equal(player(p2).currentHP,85);
  assert.equal(player(p2).currentStamina,30);
  assert.equal(battle.snapshot().effects[p2].shield,.35);
});
test('Lethal burn and committed killing Fire Sword hit grant the acting player a double-KO win', /* DOC 038 — Verify this behavior: Lethal burn and committed killing Fire Sword hit grant the acting player a double-KO win. */() => {
  adjacent(); ok(ready(p1)); ok(ready(p2));
  ok(act(p1,'ability')); ok(act(p1,'end'));
  player(p2).currentHP=5; player(p1).currentHP=20;
  ok(act(p2,'ability'));
  assert.deepEqual([player(p1).currentHP,player(p2).currentHP],[0,0]);
  assert.equal(battle.snapshot().winner,p2);
});
test('Lethal timeout burn resolves without an uncommitted attack', /* DOC 039 — Verify this behavior: Lethal timeout burn resolves without an uncommitted attack. */() => {
  staffFireAgainst('Sword','Earth'); player(p2).currentHP=8;
  time+=rules.TURN_MS; assert.equal(battle.tick(),true);
  assert.equal(player(p2).currentHP,0);
  assert.equal(battle.snapshot().winner,p1);
  assert.equal(battle.snapshot().cues.length,1);
});
test('Air first grants 18 once, gives +2 burn, and end-of-turn discards remaining overcap', /* DOC 040 — Verify this behavior: Air first grants 18 once, gives +2 burn, and end-of-turn discards remaining overcap. */() => {
  staffFireAgainst('Sword','Air');
  ok(act(p2,'arm'));
  assert.equal(player(p2).currentHP,75);
  assert.equal(player(p2).currentStamina,108);
  assert.equal(battle.snapshot().effects[p2].armed.mode,'push');
  ok(act(p2,'arm')); ok(act(p2,'arm'));
  assert.equal(battle.snapshot().effects[p2].armed.mode,'push');
  assert.equal(player(p2).currentStamina,108);
  denied(act(p2,'rest'),/unavailable/);
  ok(act(p2,'end')); assert.equal(player(p2).currentStamina,100);
});
test('Air after moving grants 12 immediately and spends from the new balance', /* DOC 041 — Verify this behavior: Air after moving grants 12 immediately and spends from the new balance. */() => {
  place(p1,3,0);place(p2,6,0);
  ok(ready(p1,'Staff','Air'));ok(ready(p2));
  player(p1).currentStamina=60;
  ok(act(p1,'move',{x:5,z:0}));
  ok(act(p1,'arm')); assert.equal(player(p1).currentStamina,52);
  ok(act(p1,'attack')); assert.equal(player(p1).currentStamina,22);
  assert.deepEqual(board.getPlayer(p2).position,{x:7,z:0});
});
test('Earth pierces half of Defend and makes three steps cost 35 on the next turn', /* DOC 042 — Verify this behavior: Earth pierces half of Defend and makes three steps cost 35 on the next turn. */() => {
  adjacent();ok(ready(p1,'Sword','Earth'));ok(ready(p2));
  ok(act(p1,'end'));ok(act(p2,'defend'));ok(act(p2,'end'));
  ok(act(p1,'ability'));
  assert.equal(player(p2).currentHP,88);
  ok(act(p1,'end'));
  ok(act(p2,'move',{x:5,z:7}));
  assert.equal(player(p2).currentStamina,65);
});
test('Earth pierces half of Water shield and consumes its one hit', /* DOC 043 — Verify this behavior: Earth pierces half of Water shield and consumes its one hit. */() => {
  adjacent();ok(ready(p1,'Sword','Water'));ok(ready(p2,'Sword','Earth'));
  ok(act(p1,'ability'));ok(act(p1,'end'));
  ok(act(p2,'ability'));
  assert.equal(player(p1).currentHP,86);
  assert.equal(battle.snapshot().effects[p1].shield,0);
});
test('Air adjacent pull picks the side with fewer exits; range pull steps toward caster', /* DOC 044 — Verify this behavior: Air adjacent pull picks the side with fewer exits; range pull steps toward caster. */() => {
  place(p1,4,4); place(p2,5,4);
  setWalls([pillar(4,2),pillar(5,3)]);
  assert.deepEqual(rules.airLanding(board,p1,'pull'),{x:4,z:3});
  place(p2,7,4);
  assert.deepEqual(rules.airLanding(board,p1,'pull'),{x:6,z:4});
});

test('stat editor accepts the existing point schedule and rejects illegal stat budgets', /* DOC 045 — Verify this behavior: stat editor accepts the existing point schedule and rejects illegal stat budgets. */() => {
  const b=rules.allocation({HP:3,STR:2,DEF:4,AGI:1,INT:3});
  assert.deepEqual(b,{stats:{HP:115,STR:12,DEF:14,STA:100,AGI:11,INT:13},pointsRemaining:7});
  for(const bad of [{HP:6},{STR:15,INT:6},{INT:-1},{DEF:1.5},{STA:1},{STR:'2'},{AGI:Infinity},[]]){
    assert.equal(rules.allocation(bad),null);
  }
  assert.deepEqual(rules.allocationsFrom(b.stats),{HP:3,STR:2,DEF:4,AGI:1,INT:3});
});
test('host locks own stats on Ready and the selected stats alter turn order and damage', /* DOC 046 — Verify this behavior: host locks own stats on Ready and the selected stats alter turn order and damage. */() => {
  adjacent();
  const rp=/* DOC 047 — Support the test checks here by handling rp. */(id,points)=>act(id,'ready',{ready:true,weapon:'Sword',element:'Fire',points});
  denied(rp(p1,{HP:99}),/allocation/);
  assert.equal(player(p1).ready,false);
  ok(rp(p1,{HP:2,DEF:3}));
  denied(rp(p1,{DEF:1}),/Unready/);
  assert.equal(player(p1).stats.HP,110);
  assert.equal(player(p1).stats.DEF,13);
  ok(rp(p2,{STR:4,AGI:1}));
  assert.equal(battle.snapshot().currentTurn,p2);
  assert.equal(battle.snapshot().characters[p1].currentHP,110);
  assert.equal(player(p1).currentStamina,100);
  ok(act(p2,'attack'));assert.equal(player(p1).currentHP,94);
  denied(rp(p1,{STR:1}),/started/);
});

test('Air can hit without displacement and explains a blocked edge',/* DOC 048 — Verify this behavior: Air can hit without displacement and explains a blocked edge. */()=>{
  place(p1,8,0);place(p2,9,0);
  ok(ready(p1,'Sword','Air'));ok(ready(p2));
  ok(act(p1,'arm'));ok(act(p1,'attack'));
  const snapshot=battle.snapshot();
  assert.equal(player(p2).currentHP,83);
  assert.deepEqual(board.getPlayer(p2).position,{x:9,z:0});
  assert.match(snapshot.lastEvent,/Push blocked: board edge/);
  assert.equal(snapshot.cues.at(-1).landing,undefined);
});

test('Player name is applied with Ready; malformed or duplicate names do not lock setup',/* DOC 049 — Verify this behavior: Player name is applied with Ready; malformed or duplicate names do not lock setup. */()=>{
  const input={type:'ready',ready:true,weapon:'Sword',element:'Air'};
  denied(battle.act(p1,{...input,name:'Player 2'}),/already uses/);
  denied(battle.act(p1,{...input,name:'x'.repeat(17)}),/16 printable/);
  assert.equal(player(p1).ready,false);
  ok(battle.act(p1,{...input,name:'Aetherborne'}));
  assert.equal(battle.snapshot().characters[p1].name,'Aetherborne');
});

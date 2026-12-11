'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { spawn } = require('node:child_process');
const { resolve } = require('node:path');

// DOC 001 — Support the test checks here by handling start server.
function startServer(t) {
  return new Promise(/* DOC 002 — Apply the small conversion or check shown here for the surrounding code. */(accept, reject) => {
    const child = spawn(process.execPath, [resolve(__dirname, '../server/gameServer.js')], {
      env: { ...process.env, HOST: '127.0.0.1', PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    t.after(/* DOC 003 — Apply the small conversion or check shown here for the surrounding code. */() => child.kill());
    let output = '';
    child.stderr.on('data', /* DOC 004 — Apply the small conversion or check shown here for the surrounding code. */data => { output += data; });
    child.stdout.on('data', /* DOC 005 — Apply the small conversion or check shown here for the surrounding code. */data => {
      output += data;
      const match = output.match(/listening on 127\.0\.0\.1:(\d+)/);
      if (match) accept('http://127.0.0.1:' + match[1]);
    });
    child.once('error', reject);
    child.once('exit', /* DOC 006 — Apply the small conversion or check shown here for the surrounding code. */code => reject(new Error('Server exited with ' + code + ': ' + output)));
  });
}

test('two player slots share movement, combat, turns, and disconnect reset over HTTP', { timeout: 12000 }, /* DOC 007 — Verify this behavior: two player slots share movement, combat, turns, and disconnect reset over HTTP. */async t => {
  const base = await startServer(t);
  // DOC 008 — Support the test checks here by handling json.
  async function json(path, body, expected = 200) {
    const response = await fetch(base + path, body === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const data = await response.json();
    assert.equal(response.status, expected, JSON.stringify(data));
    return data;
  }
  const p1 = 'player1', p2 = 'player2';
  assert.match(await (await fetch(base)).text(), /Enter Battlefield/);
  const one = { playerId:p1, token:(await json('/join',{playerId:p1})).token };
  const two = { playerId:p2, token:(await json('/join',{playerId:p2})).token };
  await json('/join', {playerId:p1},409);
  assert.equal((await json('/state')).connected.length,2);
  assert.equal((await json('/state')).gridSize,10);
  await json('/position',{...two,x:9,z:9});
  await json('/position',{...two,x:10,z:9},409);
  const action = /* DOC 009 — Support the test checks here by handling action. */(slot, type, turnNumber, more, status) =>
    json('/action',{ ...slot, action:{ type,turnNumber,...more } },status);
  // Each client can choose either row on its side, never the other side.
  await json('/position',{ ...one, x:3,z:1 });
  await json('/position',{ ...two, x:3,z:8 });
  await json('/position',{ ...one, x:3,z:2 },409);
  await json('/position',{ ...two, x:3,z:7 },409);
  await json('/position',{ ...one, x:3,z:8 },409);
  await json('/position',{ ...two, x:3,z:1 },409);
  const ready = { ready:true,weapon:'Sword',element:'Fire' };
  await action(one,'ready',null,ready);
  await json('/position',{ ...one,x:2,z:0 },409);
  const countdown = await action(two,'ready',null,ready);
  assert.equal(countdown.battle.phase,'countdown');
  await action(one,'move',countdown.battle.turnNumber,{x:5,z:0},409);
  const delay = Math.max(0,countdown.battle.deadline - countdown.serverNow);
  await new Promise(/* DOC 010 — Apply the small conversion or check shown here for the surrounding code. */resolve => setTimeout(resolve,delay+100));
  const started = await json('/state');
  assert.equal(started.battle.phase,'battle');
  const first = started.battle.turnNumber;
  await action({ ...one, playerId:p2 },'end', first,{},403);
  await action(two,'move',first,{x:3,z:7},409);
  const moved=await action(one,'move',first,{x:3,z:4});
  assert.deepEqual(moved.players[p1],{x:3,z:4});
  assert.equal(moved.battle.characters.player1.currentStamina,70);
  await action(one,'rest',first,{},409);
  assert.equal((await json('/state')).battle.characters.player1.currentStamina,70);
  await action(one,'move',first,{x:3,z:5},409);
  await json('/position',{ ...one,x:0,z:0 },409);
  const turnTwo=(await action(one,'end',first)).battle.turnNumber;
  await action(two,'move',turnTwo,{x:3,z:7});
  const turnThree=(await action(two,'end',turnTwo)).battle.turnNumber;
  await action(one,'move',turnThree,{x:3,z:6});
  const hit=await action(one,'ability',turnThree);
  assert.ok(hit.battle.characters.player2.currentHP<=78);
  assert.equal(hit.battle.cues.at(-1).element,'Fire');
  assert.deepEqual((await json('/state')).battle,hit.battle);
  await action(one,'attack',turnThree,{},409);
  const turnFour=await action(one,'end',turnThree);
  assert.equal(turnFour.battle.currentTurn,p2);
  await action(two,'attack',turnThree,{},409);
  await action(two,'defend',turnFour.battle.turnNumber);
  await json('/heartbeat',two);
  await json('/leave',two);
  const reset = await json('/state');
  assert.equal(reset.battle.phase,'deployment');
  assert.equal(reset.battle.characters[p1].ready,false);
  assert.deepEqual(reset.players[p1],{x:4,z:0});
  assert.deepEqual(reset.players[p2],{x:5,z:9});
  assert.equal(reset.connected.length,1);
  await json('/heartbeat',two,403);
});

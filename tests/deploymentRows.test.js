'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const board=require('../src/gameplay/gameState.js');
const layout=require('../src/battlefield/layout.js');

test('both 20-tile spawn zones accept every unoccupied tile, not the third row or rival side',/* DOC 001 — Verify this behavior: both 20-tile spawn zones accept every unoccupied tile, not the third row or rival side. */()=>{
  const game=board.gameState;
  const p1=game.players.player1,p2=game.players.player2;
  game.phase='deployment';p1.character.ready=false;p2.character.ready=false;
  p1.position=board.startPosition('player1');p2.position=board.startPosition('player2');
  assert.equal(board.setObstacles(layout.referenceLayout().obstacles),true);
  for(const z of [0,1])for(let x=0;x<10;x++)assert.equal(board.deployPlayer('player1',x,z),true);
  for(const z of [8,9])for(let x=0;x<10;x++)assert.equal(board.deployPlayer('player2',x,z),true);
  assert.equal(board.deployPlayer('player1',0,2),false);
  assert.equal(board.deployPlayer('player2',0,7),false);
  assert.equal(board.deployPlayer('player1',0,9),false);
  assert.equal(board.deployPlayer('player2',0,0),false);
  assert.equal(board.deployPlayer('player1',10,0),false);
  p1.character.ready=true;assert.equal(board.deployPlayer('player1',0,0),false);
  game.phase='battle';assert.equal(board.deployPlayer('player2',0,11),false);
});

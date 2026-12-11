/* Board data and low-level tile validation. Node holds the authoritative LAN
 * copy; the browser mirrors it or uses its own copy for offline hot-seat play.
 * Turn and combat rules belong to battleRules.js, not this module.
 */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const isNode=typeof module!=='undefined'&&module.exports;
  const characters=isNode?require('../character/character.js').players:root.GameCharacters.players;
  const api=factory(characters);
  if(isNode)module.exports=api;
  else root.GameState=api;
})(typeof window!=='undefined'?window:globalThis,/* DOC 002 — Stores square coordinates, starting rows, and obstacles. */function(characters){
  'use strict';
// DOC 003 — Defines the size of the playable grid. Changing it affects gameplay and may require updating layout and camera assumptions.
  const SIZE=10;
  const LAST=SIZE-1;
  const startPosition=/* DOC 004 — Look up the default square for the requested player seat. */id=>({x:SIZE/2+(id==='player1'?-1:0),z:id==='player1'?0:LAST});
  const deploymentRows=/* DOC 005 — List the two rows on this player's side where the fighter may start. */id=>id==='player1'?[0,1]:id==='player2'?[LAST-1,LAST]:[];
  const gameState={phase:'deployment',gridSize:SIZE,currentTurn:'player1',
    players:{
      player1:{character:characters.player1,position:startPosition('player1')},
      player2:{character:characters.player2,position:startPosition('player2')}
    },obstacles:[]};
  const isInsideGrid=/* DOC 006 — Check that both coordinates are whole numbers and inside the playable board. */(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<SIZE&&z<SIZE;
  // A wall descriptor can cover two tiles. Expand it once per validation
  // so overlap and occupancy checks see both cells, not just the first.
  // Turn each wall or pillar description into a list of blocked board squares.
  // DOC 007 — Turn each wall or pillar description into a list of blocked board squares.
  function expandObstacles(obstacles){
    const cells=[];
    for(const o of obstacles){
      if(!o||typeof o!=='object')return null;
      const len=o.length===undefined?1:o.length;
      const axis=o.axis||'x';
      if(!o||!['wall','pillar'].includes(o.type)||!Number.isInteger(len)||len<1||len>2||
         (o.type==='pillar'&&len!==1)||!['x','z'].includes(axis))return null;
      for(let i=0;i<len;i++){
        const x=o.x+(axis==='x'?i:0),z=o.z+(axis==='z'?i:0);
        if(!isInsideGrid(x,z)||z===0||z===LAST)return null;
        cells.push({x,z});
      }
    }
    const keys=cells.map(/* DOC 008 — Convert each input item into the value the surrounding code needs. Applies once per item. */c=>`${c.x},${c.z}`);
    if(new Set(keys).size!==keys.length)return null;
    return cells;
  }

  // Tell the rules whether this square contains a wall or pillar.
  // DOC 009 — Tell the rules whether this square contains a wall or pillar.
  function isObstacle(x,z){
    const cells=expandObstacles(gameState.obstacles)||[];
    return cells.some(/* DOC 010 — Check whether the list meets the condition used here. */p=>p.x===x&&p.z===z);
  }

  // DOC 011 — Check whether a fighter already stands on the square, optionally ignoring one fighter.
  function isOccupied(x,z,ignoreId=null){
    return Object.entries(gameState.players).some(/* DOC 012 — Check whether the list meets the condition used here. */([id,p])=>id!==ignoreId&&p.position.x===x&&p.position.z===z);
  }

  // DOC 013 — Find which fighter owns the requested square.
  function getPlayerIdAt(x,z){
    const entry=Object.entries(gameState.players)
      .find(/* DOC 014 — Return the first entry that satisfies this condition. */([,player])=>player.position.x===x&&player.position.z===z);
    return entry?entry[0]:null;
  }

  // DOC 015 — Accept only a square inside the board that contains neither a blocker nor another fighter.
  function isTileAvailable(x,z,ignoreId=null){return isInsideGrid(x,z)&&!isObstacle(x,z)&&!isOccupied(x,z,ignoreId);}
  // Only an open square in the player's own deployment rows can be picked for the starting position.
  const canDeploy=/* DOC 016 — Keep only squares that satisfy the board rules. */(id,x,z)=>deploymentRows(id).includes(z)&&isTileAvailable(x,z,id);
  const deployPlayer=/* DOC 017 — Allow starting placement only before the match begins and before the fighter locks in. */(id,x,z)=>gameState.phase==='deployment'&&!getPlayer(id)?.character.ready&&canDeploy(id,x,z)&&setPlayerPosition(id,x,z);
  // This is placement only: turn rules, path validity, STA, and range are NOT checked here.
  // Change a fighter's coordinates only if the target square is available.
  // DOC 018 — Change a fighter's coordinates only if the target square is available.
  function setPlayerPosition(id,x,z){
    const p=gameState.players[id];
    if(!p||!isTileAvailable(x,z,id))return false;
    p.position={x,z};return true;
  }
  // Reject a bad replacement as a whole; never leave a partially updated map.
  // Validate the layout before using it as this match's set of obstacles.
  // DOC 019 — Validate the layout before using it as this match's set of obstacles.
  function setObstacles(next){
    if(!Array.isArray(next))return false;
    const cells=expandObstacles(next);
    if(!cells||cells.some(/* DOC 020 — Check whether the list meets the condition used here. */p=>isOccupied(p.x,p.z)))return false;
    gameState.obstacles=next.map(/* DOC 021 — Convert each input item into the value the surrounding code needs. Applies once per item. */o=>({...o}));return true;
  }
  const getPlayer=/* DOC 022 — Look up the board entry for a player seat. */id=>gameState.players[id]||null;
  const showGameState=/* DOC 023 — Print a readable copy of the current board for debugging. */()=>console.log(JSON.stringify(gameState,null,2));
  return {startPosition,deploymentRows,canDeploy,deployPlayer,gameState,isInsideGrid,isObstacle,isOccupied,isTileAvailable,setPlayerPosition,setObstacles,getPlayer,getPlayerIdAt,showGameState,expandObstacles};
});

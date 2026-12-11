'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {controller}=require('../src/battlefield/gameAudio');
const setup=/* DOC 001 — Support the test checks here by handling setup. */(saved)=>{
 let hidden=false; const clips=[],store=new Map(saved?[['throes.audioEnabled',saved]]:[]);
 const game=controller({url:/* DOC 002 — Build the address of the selected local audio file. */x=>x,/* DOC 003 — Create a browser audio player for a file. */makeAudio(src){const c={src,paused:true,played:0,
  // DOC 004 — Support the test checks here by handling play.
  play(){this.paused=false;this.played++;return Promise.resolve();},/* DOC 005 — Support the test checks here by handling pause. */pause(){this.paused=true;},/* DOC 006 — Support the test checks here by handling add event listener. */addEventListener(){}};
  clips.push(c);return c;
 },read:/* DOC 007 — Look up a preference stored in this browser. */k=>store.get(k),write:/* DOC 008 — Save a preference in this browser. */(k,v)=>store.set(k,v),hidden:/* DOC 009 — Report whether the browser tab is hidden. */()=>hidden});
 return {game,clips,store,/* DOC 010 — Support the test checks here by handling hide. */hide(v){hidden=v;game.visibility();}};
};
test('music waits for a gesture, swaps tracks once per phase, and pauses in hidden windows',/* DOC 011 — Verify this behavior: music waits for a gesture, swaps tracks once per phase, and pauses in hidden windows. */async()=>{
 const {game,clips,hide}=setup();
 game.setScene('menu');assert(clips[0].paused);
 game.activate();assert.equal(clips[0].played,1);await new Promise(setImmediate);
 hide(true);assert(clips[0].paused);
 hide(false);assert.equal(clips[0].played,2);
 game.setScene('battle');game.setScene('battle');assert.equal(clips.length,2);
 assert(clips[0].paused);assert.equal(clips[1].src,'battle-theme.ogg');assert(clips[1].volume<clips[0].volume);
});
test('mute persists and stops both music and a playing sound effect',/* DOC 012 — Verify this behavior: mute persists and stops both music and a playing sound effect. */()=>{
 const {game,clips,store}=setup();
 game.setScene('menu');game.activate();game.play('sword');assert.equal(clips.length,2);
 assert.equal(game.toggle(),false);assert(clips.every(/* DOC 013 — Check whether the list meets the condition used here. */c=>c.paused));assert.equal(store.get('throes.audioEnabled'),'off');
 assert.equal(setup('off').game.status(),false);
});
test('sound respects visibility, consumes muted cues and does not replay polled snapshots',/* DOC 014 — Verify this behavior: sound respects visibility, consumes muted cues and does not replay polled snapshots. */()=>{
 const {game,clips}=setup();game.activate();
 const initial={phase:'battle',currentTurn:'player2',cues:[{id:1,actor:'player1',element:'Fire'}]};
 game.update(initial,'player1',true);
 const snap={...initial,cues:[...initial.cues,{id:2,actor:'player2',element:'Air'},{id:3,actor:'player1',name:'sword'}]};
 game.update(snap,'player1',false);game.update(snap,'player1',true);
 assert.deepEqual(clips.map(/* DOC 015 — Convert each input item into the value the surrounding code needs. Applies once per item. */c=>c.src),['battle-theme.ogg','sword.wav']);
 game.toggle();const late={...snap,cues:[...snap.cues,{id:4,actor:'player1',element:'Fire'}]};
 game.update(late,'player1',true);game.toggle();game.update(late,'player1',true);
 assert.equal(clips.length,2);
});

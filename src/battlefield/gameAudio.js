/* Browser-owned after first interaction. All clips are packaged locally. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.GameAudio=factory();
})(globalThis,/* DOC 002 — Selects music, plays short cues, and observes the mute preference, browser interaction, and tab visibility. */function(){
  'use strict';
  const preference='throes.audioEnabled';
  const musicFiles={menu:['menu-theme.mp3',.44],battle:['battle-theme.ogg',.41]};
  const effectFiles={
    Fire:['fire.mp3',.73], Water:['water.mp3',.70],
    Air:['air.mp3',.72], Earth:['earth.mp3',.72],
    sword:['sword.wav',.54], staff:['staff.wav',.54],
    guard:['guard.wav',.37], turn:['turn.wav',.32], victory:['victory.wav',.67]
  };
  // Keep music, sound effects, and mute state together so the menu and battle can use the same audio logic.
  // DOC 003 — Keep music, sound effects, and mute state together so the menu and battle can use the same audio logic.
  function controller({url,makeAudio,read,write,hidden}){
    let enabled=true, activated=false, scene=null, music=null, pending=null;
    let lastCue=null,lastTurn=null,lastPhase=null;
    const effects=new Set();
    try{enabled=read(preference)!=='off';}catch{}
    // DOC 004 — Stop and forget all currently playing short clips.
    function clearEffects(){
      for(const clip of effects)clip.pause();
      effects.clear();
    }
    // Keep the right music playing for the current screen; quiet the page when it is hidden or muted.
    // DOC 005 — Keep the right music playing for the current screen; quiet the page when it is hidden or muted.
    function refresh(){
      if(!music)return;
      if(!enabled||!activated||hidden()){music.pause();return;}
      if(!music.paused||pending===music)return;
      const clip=music;
      pending=clip;
      try{Promise.resolve(clip.play()).catch(/* DOC 006 — Ignore an optional operation failure so the rest of the game can continue. */()=>{}).finally(/* DOC 007 — Handle or clean up the result of this asynchronous operation. */()=>{if(pending===clip)pending=null;});}
      catch{if(pending===clip)pending=null;}
    }
    // Play one short effect without restarting the background track.
    // DOC 008 — Play one short effect without restarting the background track.
    function play(key){
      if(!effectFiles[key]||!enabled||!activated||hidden())return;
      const [file,level]=effectFiles[key];
      const clip=makeAudio(url(file));
      clip.volume=level;
      effects.add(clip);
      const clear=/* DOC 009 — Remove a finished or failed clip from the list of active effects. */()=>effects.delete(clip);
      clip.addEventListener('ended',clear,{once:true});
      clip.addEventListener('error',clear,{once:true});
      try{Promise.resolve(clip.play()).catch(clear);}catch{clear();}
    }
    // DOC 010 — Choose the soundtrack for the menu or battle and stop the previous track.
    function setScene(next){
      if(scene===next||!musicFiles[next])return;
      scene=next;
      if(music)music.pause();
      const [file,level]=musicFiles[next];
      music=makeAudio(url(file));music.loop=true;music.volume=level;
      music.preload='metadata';
      refresh();
    }
    // Use new battle events to choose sounds instead of replaying the same effect on every state update.
    // DOC 011 — Use new battle events to choose sounds instead of replaying the same effect on every state update.
    function update(battle, id, visible){
      if(!battle)return;
      const phase=battle.phase;
      setScene(phase==='battle'||phase==='finished'?'battle':'menu');
      const first=lastCue===null;
      if(first)lastCue=0;
      for(const cue of battle.cues||[]){
        if(cue.id<=lastCue)continue;
        lastCue=cue.id;
        if(first||cue.actor!==id&&!visible)continue;
        if(cue.element)play(cue.element);
        else if(cue.name==='sword'||cue.name==='staff'||cue.name==='guard')play(cue.name);
      }
      if(phase==='battle'&&battle.currentTurn===id&&(lastPhase!=='battle'||lastTurn!==id))play('turn');
      if(phase==='finished'&&lastPhase==='battle'&&battle.winner===id)play('victory');
      lastPhase=phase;lastTurn=battle.currentTurn;
    }
    // DOC 012 — Flip the current on/off preference and refresh playback or the visible control.
    function toggle(){
      enabled=!enabled;
      activated=true;
      try{write(preference,enabled?'on':'off');}catch{}
      if(!enabled)clearEffects();
      refresh();
      return enabled;
    }
    return {toggle,setScene,update,play,status:/* DOC 013 — Report whether game audio is enabled. */()=>enabled,/* DOC 014 — Unlock audio when the player interacts with the page. */activate(){activated=true;refresh();},
      // DOC 015 — Update playback when the browser tab becomes visible or hidden.
      visibility(){if(hidden())clearEffects();refresh();},
      // DOC 016 — Pause the soundtrack and stop short effects when leaving the page.
      stop(){if(music)music.pause();clearEffects();}};
  }
  // Hook the controller up to browser audio, saved preferences, and user interaction.
  // DOC 017 — Hook the controller up to browser audio, saved preferences, and user interaction.
  function browser(){
    const controllerInstance=controller({
      url:/* DOC 018 — Build the address of the selected local audio file. */file=>new URL('audio/'+file,document.baseURI).href,
      makeAudio:/* DOC 019 — Create a browser audio player for a file. */src=>new Audio(src),read:/* DOC 020 — Look up a preference stored in this browser. */k=>localStorage.getItem(k),
      write:/* DOC 021 — Save a preference in this browser. */(k,v)=>localStorage.setItem(k,v),hidden:/* DOC 022 — Report whether the browser tab is hidden. */()=>document.hidden
    });
    // Chrome will not autoplay audible tracks on a clean browser profile.
    // Retry directly on a gesture, including the Ready click after navigation.
    for(const kind of ['click','keydown'])window.addEventListener(kind,/* DOC 023 — Apply the small conversion or check shown here for the surrounding code. */event=>{
      if(event.isTrusted)controllerInstance.activate();
    },true);
    window.addEventListener('pagehide',/* DOC 024 — Run the associated page or game update. Runs when the browser leaves the page. */()=>controllerInstance.stop());
    window.addEventListener('pageshow',/* DOC 025 — Run the associated page or game update. Runs when the browser shows the page again. */()=>controllerInstance.visibility());
    document.addEventListener('visibilitychange',/* DOC 026 — Run the associated page or game update. Runs when the tab becomes visible or hidden. */()=>controllerInstance.visibility());
    return controllerInstance;
  }
  return {controller,browser};
});

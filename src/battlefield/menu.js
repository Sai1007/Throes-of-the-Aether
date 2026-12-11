'use strict';
// Look up an HTML element by its id so this script can update it or respond to clicks.
const $=/* DOC 001 — Handle   for this part of menus and player setup. */id=>document.getElementById(id);
const host=$('host-ip'), form=$('join-form');
const elements=Object.keys(BattleRules.ABILITIES), weapons=Object.keys(BattleRules.WEAPONS);
// The build draft holds the player's choices. Browser storage can restore a saved draft the next time this menu opens.
const draftKey='throes.playerDraft.v1', cameraKey='throes.autoCamera';
const empty=/* DOC 002 — Build the starting character draft with no upgrades and its default gear. */()=>({points:{},weapon:weapons[0],element:'Fire'});
const preset=(/* DOC 003 — Read the stored settings or saved build. */()=>{try{return JSON.parse(localStorage.getItem(draftKey)??'null');}catch{return null;}})();
let draft=preset&&weapons.includes(preset.weapon)&&elements.includes(preset.element)&&BattleRules.allocation(preset.points)?preset:empty();
let seatOrigin=location.origin, cameFrom='home', joinBack='home';
const sections=[...document.querySelectorAll('[data-screen]')];
// Switch screens by hiding all sections except the requested one. Move keyboard focus to its heading.
// DOC 004 — Switch screens by hiding all sections except the requested one. Move keyboard focus to its heading.
function show(next,focus=true){
  for(const panel of sections)panel.hidden=panel.dataset.screen!==next;
  const first=sections.find(/* DOC 005 — Return the first entry that satisfies this condition. */panel=>!panel.hidden)?.querySelector('h1,h2');
  if(first&&focus){first.tabIndex=-1;first.focus();}
}
// Create each stat row from the shared list so the editor and match agree on which stats players can change.
const rows=new Map();
for(const stat of BattleRules.ALLOCATABLE){
  const row=document.createElement('div'), label=document.createElement('span'), out=document.createElement('output');
  row.className='stat-row'; label.textContent=stat;
  // Both buttons use the same rule check: plus spends a point, minus gives one back.
  const btn=/* DOC 006 — Refresh the visible control or its state. */delta=>{
    const b=document.createElement('button');b.type='button';b.textContent=delta>0?'+':'−';
    b.setAttribute('aria-label',(delta>0?'Increase ':'Decrease ')+stat);
    b.onclick=/* DOC 007 — Handle this control’s click event and update the matching screen. */()=>{
      const pts={...draft.points,[stat]:(draft.points[stat]??0)+delta};
      if(BattleRules.allocation(pts)){draft.points=pts;$('saved-feedback').textContent='';paint();}
    };return b;
  };
  const minus=btn(-1), plus=btn(1);
  row.append(label,minus,out,plus);$('menu-stats').append(row);rows.set(stat,{minus,out,plus});
}
$('menu-weapon').replaceChildren(...weapons.map(/* DOC 008 — Convert each input item into the value the surrounding code needs. Applies once per item. */name=>new Option(name,name)));
$('menu-element').replaceChildren(...elements.map(/* DOC 009 — Convert each input item into the value the surrounding code needs. Applies once per item. */name=>new Option(name,name)));
const glyphs={Sword:'⚔',Staff:'✦',Fire:'♨',Water:'◈',Air:'≋',Earth:'▲'};
// Draw the visible loadout buttons and send their choices through the same change handler as the selection fields.
// DOC 010 — Draw the visible loadout buttons and send their choices through the same change handler as the selection fields.
function chips(container,select,choices){
  for(const item of choices){
    const chip=document.createElement('button'); chip.type='button'; chip.dataset.pick=item;
    const icon=document.createElement('span');icon.textContent=glyphs[item];icon.setAttribute('aria-hidden','true');
    chip.append(icon,item);
    chip.onclick=/* DOC 011 — Handle this control’s click event and update the matching screen. */()=>{select.value=item;select.dispatchEvent(new Event('change',{bubbles:true}));};
    container.append(chip);
  }
}
chips($('weapon-choices'),$('menu-weapon'),weapons);
chips($('element-choices'),$('menu-element'),elements);
// Select the menu soundtrack. The audio controller waits for browser interaction before playing it.
const gameAudio=GameAudio.browser();
gameAudio.setScene('menu');
const sound=$('menu-sound');
// DOC 012 — Update the button label and pressed state to match the audio setting.
function paintSound(){
  const enabled=gameAudio.status();
  sound.setAttribute('aria-pressed',String(enabled));
  sound.title=enabled?'Mute music and sound effects':'Enable music and sound effects';
}
sound.onclick=/* DOC 013 — Handle this control’s click event and update the matching screen. */()=>{gameAudio.toggle();paintSound();};
paintSound();
// Refresh the on-screen numbers, disable invalid stat changes, and update the portrait overlays.
// DOC 014 — Refresh the on-screen numbers, disable invalid stat changes, and update the portrait overlays.
function paint(){
  const build=BattleRules.allocation(draft.points);
  $('menu-points').textContent=build.pointsRemaining+' / '+GameCharacters.totalPoints+' points remaining · Stamina 100';
  for(const [stat,{minus,plus,out}] of rows){
    out.value=build.stats[stat];minus.disabled=!draft.points[stat];
    plus.disabled=!BattleRules.allocation({...draft.points,[stat]:(draft.points[stat]??0)+1});
  }
  $('menu-weapon').value=draft.weapon;$('menu-element').value=draft.element;
  $('fighter-preview').style.setProperty('--element',({Fire:'#ff9f67',Water:'#62dbe1',Air:'#c9f0d0',Earth:'#deb679'})[draft.element]);
  for(const chip of document.querySelectorAll('[data-pick]'))chip.setAttribute('aria-pressed',String(chip.dataset.pick===draft.weapon||chip.dataset.pick===draft.element));
  $('fighter-loadout').textContent=draft.weapon+' · '+draft.element;
  showSelectedOverlay('data-gear', draft.weapon);
  showSelectedOverlay('data-cape-element', draft.element);
}

// Both overlays use the same rule: show only the drawing for the selected option.
// DOC 015 — Both overlays use the same rule: show only the drawing for the selected option.
function showSelectedOverlay(attribute, choice) {
  for (const overlay of document.querySelectorAll('[' + attribute + ']')) {
    overlay.toggleAttribute('hidden', overlay.getAttribute(attribute) !== choice);
  }
}

// Weapon and element change the same local draft. The saved message clears because these new choices aren't saved yet.
// DOC 016 — Weapon and element change the same local draft. The saved message clears because these new choices aren't saved yet.
function changeLoadout(field, value) {
  draft[field] = value;
  $('saved-feedback').textContent = '';
  paint();
}
$('menu-weapon').onchange = /* DOC 017 — Handle this control’s change event and update the matching screen. */event => changeLoadout('weapon', event.target.value);
$('menu-element').onchange = /* DOC 018 — Handle this control’s change event and update the matching screen. */event => changeLoadout('element', event.target.value);
$('reset-build').onclick=/* DOC 019 — Refresh the visible control or its state. */()=>{draft=empty();$('saved-feedback').textContent='Draft reset.';paint();};
// Save choices in this browser only. A failed save does not wipe out the current draft.
// DOC 020 — Save choices in this browser only. A failed save does not wipe out the current draft.
function persistDraft(){
  try{localStorage.setItem(draftKey,JSON.stringify(draft));return true;}catch{return false;}
}
$('save-build').onclick=/* DOC 021 — Refresh the visible control or its state. */()=>{$('saved-feedback').textContent=persistDraft()?'Saved on this browser.':'Browser storage is unavailable. The draft still travels to this match.';};
try {
  const val=localStorage.getItem(cameraKey);
  $('camera-option').checked=val===null?!matchMedia('(prefers-reduced-motion: reduce)').matches:val==='on';
} catch {}
$('camera-option').onchange=/* DOC 022 — Read the stored settings or saved build. */e=>{try{localStorage.setItem(cameraKey,e.target.checked?'on':'off');}catch{}};
// Interpret the Join code as a host name or IP address with an optional port.
// DOC 023 — Interpret the Join code as a host name or IP address with an optional port.
function originFor(raw){
  const text=raw.trim();
  if(!/^[a-zA-Z0-9.-]+(?::[0-9]{1,5})?$/.test(text))throw Error('Enter the host IP or hostname, optionally followed by :port.');
  if(text.toLowerCase()===location.host.toLowerCase())return location.origin;
  const [name,port=(location.port||'8080')]=text.split(':');
  if(+port<1||+port>65535)throw Error('Use a port from 1 to 65535, usually 8080.');
  return new URL('http://'+name+':'+port).origin;
}
// Remember which server this match is on, preselect a player seat, and show the seat screen.
// DOC 024 — Remember which server this match is on, preselect a player seat, and show the seat screen.
function seat(origin,slot,from){
  seatOrigin=origin;cameFrom=from;
  form.querySelector('[value="'+slot+'"]').checked=true;
  $('seat-host').textContent='Host: '+new URL(origin).host;
  show('seat');
}
// Connect the buttons to panels. Create uses this server; Join first asks for another server's address.
// Remove the old error before the player retries or backs out, including the marker used by assistive technology.
// DOC 025 — Remove the old error before the player retries or backs out, including the marker used by assistive technology.
function clearJoinError(){
  $('menu-error').textContent='';
  host.removeAttribute('aria-invalid');
}

for(const button of document.querySelectorAll('[data-go]')){
  button.onclick=/* DOC 026 — Handle this control’s click event and update the matching screen. */()=>{
    const next=button.dataset.go;
    const from=button.closest('section').dataset.screen;
    if(next==='create'){seat(location.origin,1,from);return;}
    if(next==='join'){
      joinBack=from;
      clearJoinError();
    }
    show(next);
  };
}
host.addEventListener('input',clearJoinError);
$('join-back').onclick=/* DOC 027 — Handle this control’s click event and update the matching screen. */()=>{clearJoinError();show(joinBack);};
$('host-form').onsubmit=/* DOC 028 — Refresh the visible control or its state. */e=>{
  e.preventDefault();clearJoinError();
  try{seat(originFor(host.value),2,'join');}catch(error){
    $('menu-error').textContent=error.message;
    host.setAttribute('aria-invalid','true');host.focus();
  }
};
$('seat-back').onclick=/* DOC 029 — Handle this control’s click event and update the matching screen. */()=>show(cameFrom);
// Open the battlefield at the chosen host. The player seat is in the URL and the draft travels with the page.
form.onsubmit=/* DOC 030 — Store the calculated value for the next step. */e=>{
  e.preventDefault();
  const destination=new URL('/battlefield/index.html',seatOrigin);
  destination.searchParams.set('player',new FormData(form).get('player'));
  destination.hash=new URLSearchParams({draft:JSON.stringify({...draft,name:$('player-name').value.trim()}),camera:$('camera-option').checked?'on':'off'});
  location.assign(destination);
};
paint();show('home',false);

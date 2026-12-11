/* Shared tactical rules. The LAN host owns the match; offline play uses the same engine. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('../character/character.js'));
  else root.BattleRules = factory(root.GameCharacters);
})(typeof window !== 'undefined' ? window : globalThis, /* DOC 002 — Validates player actions and updates turns, stamina, attacks, elemental effects, and victory. */function (characters) {
  'use strict';
  // One match has exactly two player slots. These constants describe this
  // playable build, not every rule proposed in the planning checklist.
  const IDS = ['player1', 'player2'];
  const TURN_MS = 30000;
  const PREPARE_MS = 3000;
  const MOVE_RANGE = 3, STAMINA_MAX = 100, TURN_RECOVERY = 30, MOVE_COST = 10;
  // Use the existing character budget and per-stat steps. Stamina is
  // intentionally fixed for this balance pass; the editor cannot raise it.
  const ALLOCATABLE=['HP','STR','DEF','AGI','INT'];
  // Turn spent points into fighter stats. Reject invalid counts, excessive stat values, or an overspent budget.
  // DOC 003 — Turn spent points into fighter stats. Reject invalid counts, excessive stat values, or an overspent budget.
  function allocation(points){
    if(!points || typeof points!=='object'||Array.isArray(points))return null;
    if(Object.keys(points).some(/* DOC 004 — Check whether the list meets the condition used here. */stat=>!ALLOCATABLE.includes(stat)))return null;
    const stats={...characters.baseStats,STA:STAMINA_MAX};
    let used=0;
    for(const stat of ALLOCATABLE){
      const n=Object.hasOwn(points,stat)?points[stat]:0;
      if(!Number.isSafeInteger(n)||n<0||n>characters.totalPoints)return null;
      const value=stats[stat]+n*characters.statIncrease[stat];
      if(value>characters.maxStats[stat])return null;
      stats[stat]=value;used+=n;
    }
    return used<=characters.totalPoints?{stats,pointsRemaining:characters.totalPoints-used}:null;
  }
  // DOC 005 — Convert actual stat values back into the points a player spent to get them.
  function allocationsFrom(stats){
    const points={};
    for(const stat of ALLOCATABLE){
      const n=((stats?.[stat]??characters.baseStats[stat])-characters.baseStats[stat])/characters.statIncrease[stat];
      if(n)points[stat]=n;
    }
    return allocation(points)?points:{};
  }
  // This table defines the reach, stamina cost, base damage, and animation for each normal weapon.
// DOC 006 — Change base power, range, or stamina cost here. This affects gameplay, not how a weapon looks.
  const WEAPONS = {
    Sword: { range: 1, cost: 20, stat: 'STR', power: 15, attackCue: 'sword', infusionCue: 'infusedSword' },
    Staff: { range: 3, cost: 30, stat: 'INT', power: 10, attackCue: 'staff', infusionCue: 'infusedStaff' }
  };
  // Both the host and HUD read the same weapon and element catalogs.
  // Entries can reuse existing effects, and weapon overrides are optional.
// DOC 007 — Change Fire, Water, Air, and Earth gameplay values here. Weapon-specific overrides sit inside the element entry.
  const ABILITIES = {
    Fire: { extraStamina: 20, powerBonus: 7, burn: {hp:5, sta:0},
      byWeapon: {Staff:{powerBonus:5, burn:{hp:8, sta:10}}},
      weaponLabels: {Sword:{name:'Blazing Slash'}, Staff:{name:'Fire Cast'}},
      description: 'Direct fire damage and a single burn; Staff burn also drains stamina.' },
    Water: { extraStamina: 10, cleanse: true, shield: .35,
      weaponLabels: {Sword:{name:'Tide Slash'}, Staff:{name:'Water Cast'}},
      description: 'Arm before acting to cleanse burn. Land the hit for a one-hit 35% shield.' },
    Air: { powerBonus: 2, air: {first:18, later:12, burnBoost:2},
      weaponLabels: {Sword:{name:'Gale Cut'}, Staff:{name:'Air Cast'}},
      description: 'Arm once for stamina. E switches between Push and Pull.' },
    Earth: { extraStamina: 20, multiplier: 1.1, guardPierce: .5, slow: [2,2,1],
      weaponLabels: {Sword:{name:'Stone Cleave'}, Staff:{name:'Earth Cast'}},
      description: '10% more damage, half shield reduction, and higher movement cost next turn.' }
  };
  // Combine the selected weapon with its element, including overrides such as Fire Staff's different burn.
  // DOC 008 — Combine the selected weapon with its element, including overrides such as Fire Staff's different burn.
  function attackRule(weapon, element) {
    if (!Object.hasOwn(WEAPONS, weapon)) return null;
    const normal = WEAPONS[weapon];
    if (element === undefined) return normal;
    if (!Object.hasOwn(ABILITIES, element)) return null;
    const spec = ABILITIES[element];
    const theme = { ...spec, ...spec.byWeapon?.[weapon] };
    const label = spec.weaponLabels?.[weapon];
    return { ...theme, ...normal, name: label?.name ?? element + ' Infusion',
      power: normal.power + (theme.powerBonus ?? 0),
      cost: normal.cost + (theme.extraStamina ?? 0) };
  }
  const neighborOffsets = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const key = /* DOC 009 — Turn a pair of board coordinates into a stable label for lookups. */(x, z) => x + ',' + z;
  const distance = /* DOC 010 — Count horizontal plus vertical squares between fighters; diagonal edges aren't single steps. */(a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
  const enemyOf = /* DOC 011 — Return the other player's seat. */id => id === 'player1' ? 'player2' : 'player1';
  const reject = /* DOC 012 — Return a failed action and its explanation without recording a successful move. */error => ({ ok: false, error });

  // Breadth-first search returns the cheapest legal paths, not just distances.
  // List reachable squares and the route to each one, limited by walls, other fighters, stamina, and three steps.
  // DOC 013 — List reachable squares and the route to each one, limited by walls, other fighters, stamina, and three steps.
  function findRoutes(api, id, {burn, slow = []} = {}) {
    const player = api.getPlayer(id);
    if (!IDS.includes(id) || !player) return [];
    const start = player.position;
    const budget = Math.max(0, player.character.currentStamina - (burn?.sta ?? 0));
    const queue = [{ ...start, cost: 0, path: [{ ...start }] }];
    const seen = new Set([key(start.x, start.z)]);
    // All steps have the same cost, so the first route we discover to each
    // tile is shortest. Save its path for the walking animation.
    for (let i = 0; i < queue.length; i++) {
      const current = queue[i];
      const steps = current.path.length - 1;
      const cost = current.cost + MOVE_COST + (slow[steps] ?? 0);
      if (steps >= MOVE_RANGE || cost > budget) continue;
      for (const [dx, dz] of neighborOffsets) {
        const x = current.x + dx, z = current.z + dz;
        const tile = key(x, z);
        if (seen.has(tile) || !api.isTileAvailable(x, z, id)) continue;
        seen.add(tile);
        queue.push({ x, z, cost, path: [...current.path, { x, z }] });
      }
    }
    return queue.slice(1);
  }

  const reachableTiles = /* DOC 014 — Give the screen the reachable squares and stamina costs without the full walking paths. */(api, id, effects) => findRoutes(api,id,effects).map(/* DOC 015 — Convert each input item into the value the surrounding code needs. Applies once per item. */({x,z,cost}) => ({x,z,cost}));

  // Walk every cell crossed by the center-to-center ray. Corner hits check both sides.
  // Check whether a wall or pillar blocks the straight line between the attacker and target.
  // DOC 016 — Check whether a wall or pillar blocks the straight line between the attacker and target.
  function clearShot(api, from, to) {
    let { x, z } = from;
    const dx = Math.abs(to.x - x), dz = Math.abs(to.z - z);
    const sx = Math.sign(to.x - x), sz = Math.sign(to.z - z);
    let ix = 0, iz = 0;
    while (ix < dx || iz < dz) {
      // Compare grid-line crossings without floating-point equality tests.
      const xTime = (2 * ix + 1) * dz;
      const zTime = (2 * iz + 1) * dx;
      if (xTime === zTime) {
        if (api.isObstacle(x + sx, z) || api.isObstacle(x, z + sz)) return false;
        x += sx; z += sz; ix++; iz++;
      } else if (xTime < zTime) {
        x += sx; ix++;
      } else {
        z += sz; iz++;
      }
      if (api.isObstacle(x, z)) return false;
    }
    return true;
  }

  // Air moves along the main axis; a diagonal tie picks the X direction.
  // DOC 017 — Air moves along the main axis; a diagonal tie picks the X direction.
  function airStep(from, to) {
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    return Math.abs(dx) >= Math.abs(dz)
      ? { x: Math.sign(dx), z: 0 }
      : { x: 0, z: Math.sign(dz) };
  }

  // Find a legal Push or Pull destination. If the target is already adjacent, Pull considers side tiles.
  // DOC 018 — Find a legal Push or Pull destination. If the target is already adjacent, Pull considers side tiles.
  function airLanding(api, actorId, mode) {
    const targetId = enemyOf(actorId);
    const a = api.getPlayer(actorId).position, b = api.getPlayer(targetId).position;
    const { x, z } = airStep(a, b);
    const free = /* DOC 019 — Check if the destination would be free when ignoring the displaced fighter's current position. */p => api.isTileAvailable(p.x,p.z,targetId);
    if (mode === 'push' || distance(a,b)>1) {
      const dir=mode==='push'?1:-1;
      const p={x:b.x+x*dir,z:b.z+z*dir};
      return free(p)?p:null;
    }
    // Left is first for stable ties. Count exits from the landing tile,
    // considering the attacked fighter's old tile as vacated.
    const sides=[{x:a.x+z,z:a.z-x},{x:a.x-z,z:a.z+x}].filter(free);
    const exits=/* DOC 020 — Count legal neighboring squares to judge which side leaves the target fewer escape routes. */p=>neighborOffsets.filter(/* DOC 021 — Keep only entries that pass this condition. */([x,z])=>free({x:p.x+x,z:p.z+z})).length;
    return sides.sort(/* DOC 022 — Compare two entries to decide their order. */(l,r)=>exits(l)-exits(r))[0]??null;
  }

  // Tests can replace the clock and random roll to check timing and critical
  // hits without waiting for 30 seconds or depending on luck.
  // Create one match engine. The host uses it online; the browser can use the same rules offline.
  // DOC 023 — Create one match engine. The host uses it online; the browser can use the same rules offline.
  function createBattle(api, { now = Date.now, random = Math.random, prepareMs = PREPARE_MS } = {}) {
    const state = api.gameState;
    let turnNumber = 0, deadline = null, moved = false, acted = false, winner = null;
    let lastEvent = 'Both players must be ready to start.';
    const guarding = { player1: 0, player2: 0 };
    const fresh = /* DOC 024 — Create a clean set of temporary effects for a fighter at the beginning of a match. */() => ({burn:null, shield:0, queuedSlow:null, slow:[], rest:false, armed:null});
    const effects = Object.fromEntries(IDS.map(/* DOC 025 — Convert each input item into the value the surrounding code needs. Applies once per item. */id=>[id,fresh()]));
    const cap = /* DOC 026 — Trim temporary stamina above the normal maximum. */player=>{player.currentStamina=Math.min(STAMINA_MAX,player.currentStamina);};
    // Apply the pending HP loss and any stamina drain, then clear the burn so it is not charged twice.
    // DOC 027 — Apply the pending HP loss and any stamina drain, then clear the burn so it is not charged twice.
    function resolveBurn(id, boost=0) {
      const status=effects[id], burn=status.burn;
      if (!burn) return '';
      status.burn=null;
      const p=api.getPlayer(id).character;
      const hp=characters.takeDamage(p,burn.hp+boost);
      const sta=Math.min(p.currentStamina,burn.sta);
      p.currentStamina-=sta;
      return id+' burned for '+hp+' HP'+(sta?' and '+sta+' stamina':'')+'. ';
    }
    // Record the winner and stop combat when the match ends.
    // DOC 028 — Record the winner and stop combat when the match ends.
    function finish(id) {
      state.phase='finished'; winner=id; deadline=null;
      IDS.forEach(/* DOC 029 — Build or update one entry at a time. */slot=>{const p=api.getPlayer(slot).character;cap(p);characters.finishBattle(p);});
      lastEvent+=' '+id+' wins.';
    }
    // Clean up turn-specific effects before the opposing fighter starts their turn.
    // DOC 030 — Clean up turn-specific effects before the opposing fighter starts their turn.
    function leaveTurn(id) {
      cap(api.getPlayer(id).character);
      effects[id].armed=null;
    }
    let cueId = 0;
    const cues = [];
    // Visual cues follow accepted actions. They never drive movement or damage.
    // Attach a visual cue to this action so the renderer can show it without deciding the outcome.
    // DOC 031 — Attach a visual cue to this action so the renderer can show it without deciding the outcome.
    function animate(actor, name, extra = {}) {
      cues.push({ id: ++cueId, actor, name, ...extra });
      if (cues.length > 12) cues.shift();
    }

    state.phase = 'deployment';
    IDS.forEach(/* DOC 032 — Build or update one entry at a time. */id=>{api.getPlayer(id).character.currentStamina=STAMINA_MAX;});

    // A new turn clears the previous action limits. The incoming player's
    // own guard expires here, after it protected them during the other turn.
    // Give the new fighter control, refresh their turn flags, and apply eligible stamina recovery.
    // DOC 033 — Give the new fighter control, refresh their turn flags, and apply eligible stamina recovery.
    function beginTurn(id, regenerate = true) {
      state.currentTurn = id;
      turnNumber++;
      deadline = now() + TURN_MS;
      moved = false;
      acted = false;
      guarding[id] = 0;
      const status=effects[id], p=api.getPlayer(id).character;
      status.shield=0;
      status.armed=null;
      status.slow=status.queuedSlow??[];
      status.queuedSlow=null;
      if (regenerate) p.currentStamina=Math.min(STAMINA_MAX,p.currentStamina+TURN_RECOVERY*(status.rest?2:1));
      status.rest=false;
    }

    // Advance the ready countdown or end a turn whose time has expired, even if the player does nothing.
    // DOC 034 — Advance the ready countdown or end a turn whose time has expired, even if the player does nothing.
    function tick() {
      if (deadline === null || now() < deadline) return false;
      if (state.phase === 'countdown') {
        state.phase = 'battle';
        beginTurn(state.currentTurn, false);
        lastEvent = 'Battle started. ' + state.currentTurn + ' goes first.';
        return true;
      }
      if (state.phase !== 'battle') return false;
      const previous = state.currentTurn;
      lastEvent = resolveBurn(previous) + previous + ' ran out of time.';
      if (!characters.isAlive(api.getPlayer(previous).character)) finish(enemyOf(previous));
      else { leaveTurn(previous); beginTurn(enemyOf(previous)); }
      return true;
    }

    // Restore the board to deployment and clear the previous match's temporary status effects.
    // DOC 035 — Restore the board to deployment and clear the previous match's temporary status effects.
    function reset() {
      state.phase = 'deployment';
      cues.length = 0;
      state.currentTurn = 'player1';
      deadline = null;
      moved = acted = false;
      winner = null;
      for (const id of IDS) {
        const player = api.getPlayer(id);
        player.character.inBattle = player.character.ready = false;
        guarding[id] = 0;
        effects[id]=fresh();
        characters.resetResources(player.character);
        player.character.currentStamina=STAMINA_MAX;
      }
      lastEvent = 'Both players must be ready to start.';
    }

    // Check the build and spawn tile before locking in. Once both players are ready, begin the countdown.
    // DOC 036 — Check the build and spawn tile before locking in. Once both players are ready, begin the countdown.
    function setReady(id, ready, weapon, element, points, name) {
      if (state.phase !== 'deployment') return reject('The match already started.');
      if (typeof ready !== 'boolean') return reject('Choose Ready or Unready.');
      const character = api.getPlayer(id).character;
      if (ready) {
        if (character.ready) return reject('Unready before changing your loadout.');
        if (typeof weapon !== 'string' || !Object.hasOwn(WEAPONS, weapon) || typeof element !== 'string' || !Object.hasOwn(ABILITIES, element)) {
          return reject('Choose a weapon (' + Object.keys(WEAPONS).join(', ') + '), and an element (' + Object.keys(ABILITIES).join(', ') + ').');
        }
        const cleanName=typeof name==='string'?name.trim():'';
        if (name!==undefined && (typeof name!=='string'||name.length>16||/[\u0000-\u001f\u007f]/u.test(name))) {
          return reject('Use up to 16 printable characters for your player name.');
        }
        if (cleanName && cleanName.toLowerCase()===api.getPlayer(enemyOf(id)).character.name.toLowerCase()) {
          return reject('The other player already uses that name.');
        }
        if (points!==undefined) {
          const build=allocation(points);
          if (!build) return reject('Invalid stat allocation. Check your points and per-stat limits.');
          character.stats=build.stats;
          character.pointsRemaining=build.pointsRemaining;
          character.currentHP=character.stats.HP;
          character.currentStamina=STAMINA_MAX;
        }
        if(cleanName)character.name=cleanName;
        character.weapon = weapon;
        character.element = element;
      }
      character.ready = ready;
      if (IDS.every(/* DOC 037 — Check whether the list meets the condition used here. */slot => api.getPlayer(slot).character.ready)) {
        const [p1, p2] = IDS.map(/* DOC 038 — Convert each input item into the value the surrounding code needs. Applies once per item. */slot => api.getPlayer(slot).character);
        IDS.forEach(/* DOC 039 — Build or update one entry at a time. */slot => {const p=api.getPlayer(slot).character;characters.startBattle(p);p.currentStamina=STAMINA_MAX;});
        const first = p2.stats.AGI > p1.stats.AGI ? 'player2' : 'player1';
        // Lock both loadouts and positions during the host's prep countdown.
        // Start a fresh 30-second turn only after the countdown ends.
        if (prepareMs > 0) {
          state.phase = 'countdown';
          state.currentTurn = first;
          deadline = now() + prepareMs;
          lastEvent = 'Both players ready. Prepare for battle.';
        } else {
          state.phase = 'battle';
          beginTurn(first, false);
          lastEvent = 'Battle started. ' + first + ' goes first.';
        }
      } else {
        lastEvent = id + (ready ? ' is ready.' : ' is not ready.');
      }
      return { ok: true };
    }

    // Central entry point for player commands. Check the phase and turn before processing a combat action.
    // DOC 040 — Central entry point for player commands. Check the phase and turn before processing a combat action.
    function act(id, input) {
      if (!IDS.includes(id) || !input || typeof input !== 'object') return reject('Invalid action.');
      if (input.type === 'ready') return setReady(id, input.ready, input.weapon, input.element, input.points, input.name);
      if (input.type === 'rematch') {
        if (state.phase !== 'finished') return reject('Finish the battle first.');
        reset();
        return { ok: true };
      }
      // A request arriving after the deadline cannot act on the expired turn.
      // turnNumber also rejects a delayed request even if it is that side's turn again.
      tick();
      if (state.phase === 'countdown') return reject('Wait for the match countdown.');
      if (state.phase !== 'battle') return reject('Both players must be ready before taking turns.');
      if (state.currentTurn !== id || input.turnNumber !== turnNumber) return reject('It is not your current turn.');
      const enemyId = enemyOf(id);
      const own = api.getPlayer(id);
      const opponent = api.getPlayer(enemyId);
      // Keep the two fighters and the active fighter's temporary effects together so each action uses the same checked turn.
      const turn = { id, enemyId, own, opponent, status: effects[id] };

      // The checks above decide who can act. This switch only chooses which action function to run.
      switch (input.type) {
        case 'arm': return armForTurn(turn);
        case 'end':
        case 'rest': return passTurn(turn, input.type);
        case 'move': return moveFighter(turn, input);
        case 'defend': return defendFighter(turn);
        case 'attack':
        case 'ability': return attackFighter(turn, input.type);
        default: return reject('Unknown action.');
      }
    }

    // Reserve stamina that will be lost when pending burn takes effect.
    // DOC 041 — Reserve stamina that will be lost when pending burn takes effect.
    function staminaAfterBurn(player, status) {
      return Math.max(0, player.currentStamina - (status.burn?.sta ?? 0));
    }

    // Special effects can happen as soon as the infusion is armed: Water clears burn, and Air gives temporary stamina.
    // DOC 042 — Special effects can happen as soon as the infusion is armed: Water clears burn, and Air gives temporary stamina.
    function armInfusion({ id, own, status }, rule) {
      const player = own.character;
      let note='';
      const cleanse=rule.cleanse && !!status.burn;
      if (cleanse && player.currentStamina<rule.extraStamina) return reject('Not enough stamina to cleanse burn.');
      // Water pays for removing burn now. Remember that payment so the later attack doesn't charge it twice.
      const paid=cleanse?rule.extraStamina:0;
      if (cleanse) {
        characters.spendStamina(player,paid);
        status.burn=null;
        note=' Burn cleansed.';
      }
      if (rule.air) {
        // Air gives more stamina before movement, but arming it first can worsen an existing burn.
        const first=!moved;
        player.currentStamina+=first?rule.air.first:rule.air.later;
        if (first) note+=' '+resolveBurn(id,rule.air.burnBoost);
        note+=' Air stamina gained.';
      }
      status.armed={mode:rule.air?'push':null, paid};
      lastEvent=id+' armed '+player.element+'.'+note;
      return {ok:true};
    }

    // A second Air press switches direction; it never grants stamina again.
    // DOC 043 — A second Air press switches direction; it never grants stamina again.
    function armForTurn(turn) {
      const { enemyId, own, status } = turn;
      if (acted) return reject('You already used your main action this turn.');
      const rule = attackRule(own.character.weapon, own.character.element);
      if (status.armed) {
        if (!rule.air) return reject('This infusion is already committed.');
        status.armed.mode=status.armed.mode==='push'?'pull':'push';
        return {ok:true};
      }
      const result=armInfusion(turn, rule);
      // Committing Air is allowed before movement; a lethal burn retains
      // its last attack only when the attack itself was already committed.
      if (result.ok && !characters.isAlive(own.character)) finish(enemyId);
      return result;
    }

    // Rest banks recovery for the next turn. Either command passes control to the other fighter.
    // DOC 044 — Rest banks recovery for the next turn. Either command passes control to the other fighter.
    function passTurn({ id, enemyId, own, status }, type) {
      if (type==='rest' && (moved || acted || status.armed)) return reject('Rest is unavailable after moving, an attack, Defend, or infusion.');
      if (type==='rest' && staminaAfterBurn(own.character, status)>=STAMINA_MAX) return reject('Stamina is already full.');
      // Burn still applies when the player passes. Saving a Rest bonus never skips pending burn.
      lastEvent=resolveBurn(id);
      if (type==='rest') {
        status.rest=characters.isAlive(own.character);
        animate(id,'rest');
        lastEvent+=id+' rested; +30 bonus at their next turn.';
      } else lastEvent+=id+' ended their turn.';
      if (!characters.isAlive(own.character)) finish(enemyId);
      else {leaveTurn(id);beginTurn(enemyId);}
      return { ok: true };
    }

    // Validate the route, commit the destination, and send the accepted path for animation.
    // DOC 045 — Validate the route, commit the destination, and send the accepted path for animation.
    function moveFighter({ id, enemyId, own, status }, input) {
      const player = own.character;
      if (moved) return reject('You already moved this turn.');
      // Look up the requested tile in the routes the game checked, rather than trusting a distance sent by the screen.
      const tile=findRoutes(api,id,status).find(/* DOC 046 — Return the first entry that satisfies this condition. */t=>t.x===input.x && t.z===input.z);
      if (!tile) return reject('No legal path within 3 steps and your remaining stamina.');
      if (!api.setPlayerPosition(id,tile.x,tile.z)) return reject('That tile is unavailable.');
      lastEvent=resolveBurn(id);
      // Pay for the accepted path, which may cost more if Earth slowed the fighter.
      characters.spendStamina(player,tile.cost);
      moved=true;
      animate(id,'walk',{path:tile.path});
      const steps=tile.path.length-1;
      lastEvent+=id+' moved '+steps+(steps===1?' step.':' steps.');
      if (!characters.isAlive(player)) finish(enemyId);
      return { ok: true };
    }

    // Use the main action to reduce incoming direct damage until the fighter’s next turn.
    // DOC 047 — Use the main action to reduce incoming direct damage until the fighter’s next turn.
    function defendFighter({ id, enemyId, own, status }) {
      if (acted || status.armed) return reject('Defend is unavailable after committing an infusion or a main action.');
      lastEvent=resolveBurn(id)+id+' is defending until their next turn.';
      // Keep this guard through the opponent's turn. beginTurn clears it when this fighter acts again.
      guarding[id]=.5;
      animate(id,'guard');
      acted=true;
      if (!characters.isAlive(own.character)) finish(enemyId);
      return { ok: true };
    }

    // Validate the hit before spending stamina. Then resolve damage, elemental effects, and victory.
    // DOC 048 — Validate the hit before spending stamina. Then resolve damage, elemental effects, and victory.
    function attackFighter(turn, type) {
      const { id, enemyId, own, opponent, status } = turn;
      const player = own.character;
      const target = opponent.character;
      const foe = effects[enemyId];
      if (acted) return reject('You already used your main action this turn.');
      const infused=!!status.armed || type==='ability';
      const action=infused?attackRule(player.weapon, player.element):attackRule(player.weapon);
      if (!action) return reject('Choose a valid weapon or infusion.');
      if (distance(own.position,opponent.position)>action.range) return reject('The other player is out of '+player.weapon.toLowerCase()+' range.');
      if (!clearShot(api,own.position,opponent.position)) return reject('An obstacle blocks the attack.');
      // A direct ability request may need to arm itself. Check its projected stamina before mutating HP, stamina, or effects.
      const beforeArm=infused&&!status.armed;
      const futureAir=beforeArm&&action.air ? (moved?action.air.later:action.air.first):0;
      const cleanses=beforeArm&&action.cleanse&&status.burn;
      const possible=cleanses?player.currentStamina:staminaAfterBurn(player, status)+futureAir;
      if (possible<action.cost-(status.armed?.paid??0)) return reject('Not enough stamina.');
      let notes='';
      if (beforeArm) {
        const result=armInfusion(turn, action);
        if (!result.ok) return result;
        if (action.air || cleanses) notes=lastEvent+' ';
      }
      // Once the hit is committed, apply pending burn and finish resolving the hit even if burn drops the attacker to zero HP.
      notes+=resolveBurn(id);
      characters.spendStamina(player,action.cost-(status.armed?.paid??0));
      // Calculate the direct hit from weapon power, fighter stats, critical chance, and the target's protection.
      const crit=random()<.15;
      const raw=Math.max(1,action.power+player.stats[action.stat]-target.stats.DEF);
      // Guard and Water do not stack. Use the stronger reduction, then consume the one-hit Water shield.
      const block=Math.max(guarding[enemyId],foe.shield);
      foe.shield=0;
      const elementMultiplier = action.multiplier ?? 1;
      const criticalMultiplier = crit ? 1.5 : 1;
      // Earth pierces part of the reduction itself, not a percentage of the opponent's total HP.
      const protectionMultiplier = 1 - block * (1 - (action.guardPierce ?? 0));
      const amount = Math.max(1, Math.round(raw * elementMultiplier * criticalMultiplier * protectionMultiplier));
      const damage=characters.takeDamage(target,amount);
      // Remember where the hit landed before Air can move the target, so the animation aims at the right square.
      const towards={...opponent.position};
      let landing=null, displacementNote='';
      // Only a surviving target can receive burn, slowed movement, or Air displacement.
      if (characters.isAlive(target)) {
        if (action.burn) foe.burn={...action.burn};
        if (action.slow) foe.queuedSlow=[...action.slow];
        if (action.air) {
          const mode=status.armed.mode;
          landing=airLanding(api,id,mode);
          if (landing) {
            api.setPlayerPosition(enemyId,landing.x,landing.z);
            displacementNote=mode==='push'?' Pushed 1 tile.':' Pulled to a new tile.';
          } else {
            const step = airStep(own.position, towards);
            const x = towards.x + step.x;
            const z = towards.z + step.z;
            const reason=mode==='push' ? (!api.isInsideGrid(x,z)?'board edge':api.isObstacle(x,z)?'wall or pillar':'occupied tile') : 'no open tile';
            displacementNote=' '+(mode==='push'?'Push':'Pull')+' blocked: '+reason+'.';
          }
        }
      }
      if (action.shield) status.shield=action.shield;
      // Send the animation its outcome and positions. The visual effect does not apply the hit a second time.
      animate(id,infused?(action.infusionCue??'infusedStaff'):(action.attackCue??'staff'),{
        ...(infused?{element:player.element}:{}),target:enemyId,from:{...own.position},toward:towards,
        knockout:!characters.isAlive(target), ...(landing?{landing}: {})
      });
      lastEvent=notes+id+' used '+(action.name||player.weapon)+' for '+damage+' damage'+(crit?' (critical hit).':'.')+displacementNote;
      acted=true;
      status.armed=null;
      // Check the target first: a legal hit can win even if the attacking fighter was also knocked out by burn.
      if (!characters.isAlive(target)) finish(id);
      else if (!characters.isAlive(player)) finish(enemyId);
      return { ok: true };
    }

    // Copy stats and cues so a caller cannot mutate the live match through
    // a snapshot. The LAN server includes this data in its board response.
    // DOC 049 — Handle snapshot for this part of combat and movement.
    function snapshot() {
      return {
        phase: state.phase, currentTurn: state.currentTurn, turnNumber, deadline, moved, acted,
        winner, lastEvent, guarding: { ...guarding }, effects: structuredClone(effects), cues: structuredClone(cues),
        characters: Object.fromEntries(IDS.map(/* DOC 050 — Convert each input item into the value the surrounding code needs. Applies once per item. */id => [id, {
          ...api.getPlayer(id).character, stats: { ...api.getPlayer(id).character.stats, STA:STAMINA_MAX }
        }]))
      };
    }
    return { act, tick, reset, snapshot };
  }
  return { createBattle, reachableTiles, clearShot, attackRule, airLanding, allocation, allocationsFrom, ALLOCATABLE, STAMINA_MAX, WEAPONS, ABILITIES, TURN_MS, PREPARE_MS };
});

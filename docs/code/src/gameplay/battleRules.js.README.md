# battleRules.js README

Validates player actions and updates turns, stamina, attacks, elemental effects, and victory. Both the LAN host and offline mode use it.

[Open the source](../../../../src/gameplay/battleRules.js) · [Back to Combat and movement](../../../areas/combat-and-movement.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Validates player actions and updates turns, stamina, attacks, elemental effects, and victory.

### 003 · `allocation`

Turn spent points into fighter stats. Reject invalid counts, excessive stat values, or an overspent budget.

### 004 · `Object.keys(points).some`

Check whether the list meets the condition used here.

### 005 · `allocationsFrom`

Convert actual stat values back into the points a player spent to get them.

### 006 · `Weapon stats`

Change base power, range, or stamina cost here. This affects gameplay, not how a weapon looks.

### 007 · `Element rules`

Change Fire, Water, Air, and Earth gameplay values here. Weapon-specific overrides sit inside the element entry.

### 008 · `attackRule`

Combine the selected weapon with its element, including overrides such as Fire Staff's different burn.

### 009 · `key`

Turn a pair of board coordinates into a stable label for lookups.

### 010 · `distance`

Count horizontal plus vertical squares between fighters; diagonal edges aren't single steps.

### 011 · `enemyOf`

Return the other player's seat.

### 012 · `reject`

Return a failed action and its explanation without recording a successful move.

### 013 · `findRoutes`

List reachable squares and the route to each one, limited by walls, other fighters, stamina, and three steps.

### 014 · `reachableTiles`

Give the screen the reachable squares and stamina costs without the full walking paths.

### 015 · `findRoutes(api,id,effects).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 016 · `clearShot`

Check whether a wall or pillar blocks the straight line between the attacker and target.

### 017 · `airStep`

Air moves along the main axis; a diagonal tie picks the X direction.

### 018 · `airLanding`

Find a legal Push or Pull destination. If the target is already adjacent, Pull considers side tiles.

### 019 · `free`

Check if the destination would be free when ignoring the displaced fighter's current position.

### 020 · `exits`

Count legal neighboring squares to judge which side leaves the target fewer escape routes.

### 021 · `neighborOffsets.filter`

Keep only entries that pass this condition.

### 022 · `sides.sort`

Compare two entries to decide their order.

### 023 · `createBattle`

Create one match engine. The host uses it online; the browser can use the same rules offline.

### 024 · `fresh`

Create a clean set of temporary effects for a fighter at the beginning of a match.

### 025 · `IDS.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 026 · `cap`

Trim temporary stamina above the normal maximum.

### 027 · `resolveBurn`

Apply the pending HP loss and any stamina drain, then clear the burn so it is not charged twice.

### 028 · `finish`

Record the winner and stop combat when the match ends.

### 029 · `IDS.forEach`

Build or update one entry at a time.

### 030 · `leaveTurn`

Clean up turn-specific effects before the opposing fighter starts their turn.

### 031 · `animate`

Attach a visual cue to this action so the renderer can show it without deciding the outcome.

### 032 · `IDS.forEach`

Build or update one entry at a time.

### 033 · `beginTurn`

Give the new fighter control, refresh their turn flags, and apply eligible stamina recovery.

### 034 · `tick`

Advance the ready countdown or end a turn whose time has expired, even if the player does nothing.

### 035 · `reset`

Restore the board to deployment and clear the previous match's temporary status effects.

### 036 · `setReady`

Check the build and spawn tile before locking in. Once both players are ready, begin the countdown.

### 037 · `IDS.every`

Check whether the list meets the condition used here.

### 038 · `IDS.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 039 · `IDS.forEach`

Build or update one entry at a time.

### 040 · `act`

Central entry point for player commands. Check the phase and turn before processing a combat action.

### 041 · `staminaAfterBurn`

Reserve stamina that will be lost when pending burn takes effect.

### 042 · `armInfusion`

Special effects can happen as soon as the infusion is armed: Water clears burn, and Air gives temporary stamina.

### 043 · `armForTurn`

A second Air press switches direction; it never grants stamina again.

### 044 · `passTurn`

Rest banks recovery for the next turn. Either command passes control to the other fighter.

### 045 · `moveFighter`

Validate the route, commit the destination, and send the accepted path for animation.

### 046 · `findRoutes(api,id,status).find`

Return the first entry that satisfies this condition.

### 047 · `defendFighter`

Use the main action to reduce incoming direct damage until the fighter’s next turn.

### 048 · `attackFighter`

Validate the hit before spending stamina. Then resolve damage, elemental effects, and victory.

### 049 · `snapshot`

Handle snapshot for this part of combat and movement.

### 050 · `IDS.map`

Convert each input item into the value the surrounding code needs. Applies once per item.


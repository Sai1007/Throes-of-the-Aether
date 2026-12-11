# character.js README

Defines fighter stats, available upgrades, and helpers that edit a fighter or change HP and stamina.

[Open the source](../../../../src/character/character.js) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `createCharacter`

Make a fresh fighter with default stats, full starting resources, and an editable build.

### 002 · `canEditCharacter`

Stop changes to a fighter once it is ready or already in battle.

### 003 · `isValidStat`

Check that a stat name belongs to the supported set.

### 004 · `setCharacterName`

4. Choose a permanent, unique name (case-insensitive)

### 005 · `Object.values(players).some`

Check whether the list meets the condition used here.

### 006 · `selectColor`

5. Choose friendly display color, weapon, and element

### 007 · `selectWeapon`

Check the requested weapon before saving the choice to this fighter.

### 008 · `selectElement`

Save a valid element while the build can still be edited.

### 009 · `increaseStat`

Spend one build point to raise the selected stat by its own step size.

### 010 · `decreaseStat`

Undo an upgrade and return one build point without dropping below the starting stat.

### 011 · `resetCharacter`

7. Reset allocation only; keep identity, weapon, element and color

### 012 · `setReady`

Lock the named fighter after the player acknowledges any unused build points.

### 013 · `unreadyCharacter`

Unlock a fighter's build before a battle starts.

### 014 · `startBattle`

Handle start battle for this part of menus and player setup.

### 015 · `finishBattle`

Mark the fighter as out of the active battle and clear its Ready flag.

### 016 · `resetResources`

Refill HP and stamina from the fighter's maximum stats for a fresh match.

### 017 · `spendStamina`

Charge an action against the current stamina without allowing a negative balance.

### 018 · `restoreStamina`

Add stamina up to the normal maximum and report how much was actually restored.

### 019 · `takeDamage`

Remove HP and return the amount actually lost, capped by the remaining health.

### 020 · `heal`

Restore HP up to the fighter's maximum and report the actual amount; a helper, not a playable action.

### 021 · `isAlive`

Check whether the fighter still has HP left.

### 022 · `showCharacter`

Print a readable copy of one fighter for debugging.


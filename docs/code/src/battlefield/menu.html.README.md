# menu.html README

Defines the Main Menu, Character, Join, seat selection, and Settings panels.

[Open the source](../../../../src/battlefield/menu.html) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Page setup`

Load shared colors and screen styles before displaying the menu.

### 002 · `Panel: home`

Show the main options for creating, joining or customizing a player.

### 003 · `Panel: character`

Show the stat editor, loadout choices, portrait and preview.

### 004 · `Stat budget`

The page leaves a slot for JavaScript to build the upgrade buttons and display points remaining.

### 005 · `Loadout controls`

The weapon and element controls share the same draft as the stat editor.

### 006 · `Fighter portrait`

The portrait is layered with a weapon and elemental cape drawing; this is not the live mesh.

### 007 · `Cape boundary`

Keep the elemental art inside the shape of the cape.

### 008 · `Cape overlays`

Define a separate pattern for each element and show only the selected one.

### 009 · `Panel: join`

Show the form for entering the host code.

### 010 · `Join form`

Enter the host address here. The menu script validates the code before opening the seat screen.

### 011 · `Panel: seat`

Show name and seat selection before entering the battle.

### 012 · `Seat form`

Choose a name and seat. menu.js uses these values to launch the battlefield.

### 013 · `Panel: settings`

Show the optional combat camera setting.

### 014 · `Script: ../character/character.js`

Load ../character/character.js so its data or functions are ready for the scripts that follow.

### 015 · `Script: characterAdapter.js`

Load characterAdapter.js so its data or functions are ready for the scripts that follow.

### 016 · `Script: ../gameplay/battleRules.js`

Load ../gameplay/battleRules.js so its data or functions are ready for the scripts that follow.

### 017 · `Script: gameAudio.js`

Load gameAudio.js so its data or functions are ready for the scripts that follow.

### 018 · `Script: menu.js`

Load menu.js so its data or functions are ready for the scripts that follow.


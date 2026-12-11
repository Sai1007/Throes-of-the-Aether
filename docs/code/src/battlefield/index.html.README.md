# index.html README

Defines the visible battle page: health and stamina bars, turn controls, canvas, deployment prompts, and control panels.

[Open the source](../../../../src/battlefield/index.html) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Base battle styling`

Sets default page dimensions, control behavior and spacing before the linked CSS overrides it.

### 002 · `Inline CSS rules`

Provide the base canvas, status, panel, and small-screen layout.

### 003 · `HP and stamina`

The text and bars display the local fighter’s latest resources.

### 004 · `Left controls`

Shows the turn timer and Rest, Defend, and End Turn buttons.

### 005 · `3D canvas`

WebGL draws the arena here; status text and buttons are ordinary HTML outside it.

### 006 · `Move confirmation`

Shows the buttons to commit or cancel a previewed route.

### 007 · `Starting squares`

Displays placement instructions, Ready, Change Position, and countdown.

### 008 · `Right controls`

Holds loadout, setup, combat actions and other settings.

### 009 · `Loadout setup`

Shows weapon, element and stats during deployment only.

### 010 · `Battle shortcuts`

Shows in-match bindings and available attacks and infusions.

### 011 · `Camera and audio`

Toggles camera and audio options without changing the shared match.

### 012 · `Match end`

Prompts players to rematch or return to the menu.

### 013 · `Script: ../character/character.js`

Load ../character/character.js so its data or functions are ready for the scripts that follow.

### 014 · `Script: characterAdapter.js`

Load characterAdapter.js so its data or functions are ready for the scripts that follow.

### 015 · `Script: ../gameplay/gameState.js`

Load ../gameplay/gameState.js so its data or functions are ready for the scripts that follow.

### 016 · `Script: ../gameplay/battleRules.js`

Load ../gameplay/battleRules.js so its data or functions are ready for the scripts that follow.

### 017 · `Script: layout.js`

Load layout.js so its data or functions are ready for the scripts that follow.

### 018 · `Script: multiplayer.js`

Load multiplayer.js so its data or functions are ready for the scripts that follow.

### 019 · `Script: characterRig.js`

Load characterRig.js so its data or functions are ready for the scripts that follow.

### 020 · `Script: art/characterAppearance.js`

Load art/characterAppearance.js so its data or functions are ready for the scripts that follow.

### 021 · `Script: art/fighterMesh.js`

Load art/fighterMesh.js so its data or functions are ready for the scripts that follow.

### 022 · `Script: roundVision.js`

Load roundVision.js so its data or functions are ready for the scripts that follow.

### 023 · `Script: infusionFx.js`

Load infusionFx.js so its data or functions are ready for the scripts that follow.

### 024 · `Script: battleMotionFx.js`

Load battleMotionFx.js so its data or functions are ready for the scripts that follow.

### 025 · `Script: art/ruinsBackdrop.js`

Load art/ruinsBackdrop.js so its data or functions are ready for the scripts that follow.

### 026 · `Script: art/blueprintArena.js`

Load art/blueprintArena.js so its data or functions are ready for the scripts that follow.

### 027 · `Script: battleInput.js`

Load battleInput.js so its data or functions are ready for the scripts that follow.

### 028 · `Script: combatCamera.js`

Load combatCamera.js so its data or functions are ready for the scripts that follow.

### 029 · `Script: dungeonCamera.js`

Load dungeonCamera.js so its data or functions are ready for the scripts that follow.

### 030 · `Script: gameAudio.js`

Load gameAudio.js so its data or functions are ready for the scripts that follow.

### 031 · `Script: grid.js`

Load grid.js so its data or functions are ready for the scripts that follow.


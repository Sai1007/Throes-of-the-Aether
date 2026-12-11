# grid.js README

Connects the battle page to the rules and draws each WebGL frame. Look here for shaders, camera setup, board click handling, HUD updates, and drawing order.

[Open the source](../../../../src/battlefield/grid.js) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Event handler: }`

Connects the battle page to the rules and draws each WebGL frame.

### 002 · `Vertex shader`

Places the mesh’s corners on screen after world and camera transforms.

### 003 · `Shader function: vertex main`

Move each point into its on-screen position and pass its surface direction to the lighting stage.

### 004 · `Fragment shader`

Colors each pixel: stone texture, directional illumination, torch warmth, mist, and the visibility mask.

### 005 · `Shader function: chips`

Generate a repeatable noise value from a point to give the stone grain.

### 006 · `Shader function: layers`

Blend neighboring noise values into a softer pattern for stone and moss.

### 007 · `Shader function: fragment main`

Combine the surface color, material, visibility, and lighting into the final pixel.

### 008 · `shader`

Compile a small program for the graphics card and report compilation errors.

### 009 · `Stone texture`

Loads the texture atlas used for the tile faces and masonry. Replace the atlas only if the new image keeps the expected arrangement.

### 010 · `stoneImage.onload`

Send the stone image to WebGL after the browser finishes loading it.

### 011 · `face`

Turn a four-corner surface into triangles, the pieces WebGL knows how to draw.

### 012 · `flatTriangle`

Add a triangle with one surface direction for flat shading.

### 013 · `b.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 014 · `c.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 015 · `a.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 016 · `n.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 017 · `makeFaceted`

Build a reusable faceted shape out of its profile rings.

### 018 · `profile.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 019 · `Array.from`

Build or update one entry at a time.

### 020 · `makeArmorLoft`

Build a rounded armor surface by connecting rings of points.

### 021 · `profile.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 022 · `Array.from`

Build or update one entry at a time.

### 023 · `Object.entries(CharacterAppearance.lofts).forEach`

Build or update one entry at a time.

### 024 · `bindDrawBuffer`

Tell WebGL where to read each triangle's position and surface direction.

### 025 · `mult`

These math helpers combine positions, rotations, and size changes into the matrices used to draw 3D objects.

### 026 · `model`

Build the matrix that scales and places a shape in the world.

### 027 · `rotate`

Build a matrix that rotates a shape around its axes.

### 028 · `translate`

Build a matrix or offset that moves a shape without changing its shape.

### 029 · `normalize`

Turn a vector into a direction of length one.

### 030 · `v.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 031 · `cross`

Find a direction perpendicular to two input directions.

### 032 · `dot`

Measure how closely two directions line up.

### 033 · `a.reduce`

Combine list entries into one accumulated result.

### 034 · `lookAt`

Aim the camera from its current location toward its target.

### 035 · `eye.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 036 · `ortho`

Orthographic view keeps parallel edges parallel; the perspective option makes distant objects look smaller.

### 037 · `perspective`

Build a camera projection that makes distant things appear smaller.

### 038 · `clamp`

Keep a number within the limits used by this calculation.

### 039 · `isTactical`

Check whether the camera is in its tactical view configuration.

### 040 · `tacticalDistance`

Choose the camera distance that frames the tactical scene for the current window.

### 041 · `preferredDistance`

Choose a preferred camera distance for the active view.

### 042 · `fitDistance`

Calculate how far back the camera needs to be to fit the view.

### 043 · `cameraEye`

Calculate the camera's 3D location around its focus point.

### 044 · `Module setup`

Read the stored settings or saved build.

### 045 · `el`

Find the page element with the given HTML id.

### 046 · `Event handler: animationend`

Apply the small conversion or check shown here for the surrounding code.

### 047 · `visionOn`

Check whether the current phase needs limited fighter visibility.

### 048 · `sightGeometry`

Work out the local fighter's sight center and obstacle mask.

### 049 · `targetIsVisible`

Decide whether to draw the other fighter from the local player's sight and obstacle positions.

### 050 · `stageSight`

Prepare the visibility image that darkens the floor beyond the player's view.

### 051 · `ownPlayer`

Get the board entry for the browser's current fighter.

### 052 · `opponentId`

Get the seat name of the opponent of the current view.

### 053 · `updateCharacterInfo`

Refresh the health, stamina, position and visible opponent details shown on screen.

### 054 · `playerModel`

Draw the fighter from its current pose, including armor, weapon, and foot shadow.

### 055 · `runeTint.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 056 · `runeTint.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 057 · `turnIsMine`

Allow active battle controls only on this fighter's turn.

### 058 · `ownEffects`

Handle own effects for this part of battlefield design.

### 059 · `armed`

Read the local fighter's currently armed infusion, if any.

### 060 · `affordableAttack`

Preview whether an attack fits the current stamina. The battle rules still check it on confirmation.

### 061 · `attackUnavailable`

Explain why a target cannot be attacked from the current square.

### 062 · `armUnavailable`

Explain what prevents arming or switching this infusion right now.

### 063 · `armInfusion`

Handle arm infusion for this part of battlefield design.

### 064 · `paintStatusEffects`

Explain the effects on this fighter without changing the match.

### 065 · `paintActionButtons`

Display allowed actions and the reason a button is disabled.

### 066 · `paintHud`

Update the timer, HP and stamina, help text, and which controls are enabled for the current phase.

### 067 · `describe`

Turn placeholders such as player1 into names the viewer can understand.

### 068 · `msg.replace`

Apply the small conversion or check shown here for the surrounding code.

### 069 · `Module setup`

Apply the small conversion or check shown here for the surrounding code.

### 070 · `Object.keys(BattleRules.WEAPONS).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 071 · `Object.keys(BattleRules.ABILITIES).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 072 · `currentPoints`

Get or initialize this fighter's unsaved points for the stat editor.

### 073 · `setPoints`

Propose a stat-point change and keep it only if it fits the shared rules.

### 074 · `button`

Build one of the labeled plus or minus buttons for a stat row.

### 075 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 076 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 077 · `paintStatEditor`

Show the draft stats and grey out buttons that would exceed the budget or edit a locked build.

### 078 · `Event handler: click`

Redraw the current values after the change. Runs when the player clicks.

### 079 · `updateLoadoutStats`

Show how the selected weapon and element change range, base power, and stamina cost.

### 080 · `loadSelection`

Read the loadout draft passed from the menu before setting up this fighter.

### 081 · `reflectOffline`

Refresh the displayed match after a local action, using the same snapshot format as multiplayer.

### 082 · `sendAction`

Send the same command to the host for LAN play or to the local rules engine for offline play.

### 083 · `apply`

Apply the small conversion or check shown here for the surrounding code.

### 084 · `apply`

Handle a command result and show feedback if the action could not be completed.

### 085 · `Event handler: change`

Run the associated page or game update. Runs when the selected value changes.

### 086 · `placeAtSpawn`

Choose a starting tile before Ready; this is separate from spending stamina to move during a turn.

### 087 · `apply`

Apply the small conversion or check shown here for the surrounding code.

### 088 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 089 · `drawInputError`

Give brief feedback on a blocked input without spending a move or ending the turn.

### 090 · `chooseTab`

Switch the active controls tab and refresh the relevant game hints.

### 091 · `document.querySelectorAll('[data-tab]').forEach`

Build or update one entry at a time.

### 092 · `canMove`

Check whether the current turn still allows a move.

### 093 · `legalMove`

Find the clicked square in the list of reachable destinations.

### 094 · `BattleRules.reachableTiles(stateApi,localPlayerId,ownEffects()).find`

Return the first entry that satisfies this condition.

### 095 · `chooseMove`

Preview a route first. This selects a destination without changing the fighter's position.

### 096 · `confirmMove`

Submit the selected tile as a real move for the rules engine to accept or reject.

### 097 · `sendAction move`

Apply the small conversion or check shown here for the surrounding code.

### 098 · `quickAttack`

Use the same attack command for the keyboard and board-click shortcuts.

### 099 · `fail`

Show brief feedback when the requested board input cannot be used.

### 100 · `cancelMove`

Forget the previewed destination without moving the fighter.

### 101 · `paintSound`

Update the button label and pressed state to match the audio setting.

### 102 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 103 · `Event handler: click`

Preview or confirm the fighter’s requested move. Runs when the player clicks.

### 104 · `setReadyFromMenu`

Send the selected loadout and Ready or Unready choice to the game.

### 105 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 106 · `Event handler: click`

Refresh the visible control or its state. Runs when the player clicks.

### 107 · `Event handler: click`

Send the selected action to the match rules. Runs when the player clicks.

### 108 · `Event handler: click`

Send the selected action to the match rules. Runs when the player clicks.

### 109 · `Event handler: click`

Send the selected action to the match rules. Runs when the player clicks.

### 110 · `setInterval`

Run the next update when the timer or browser frame fires.

### 111 · `occupiedCells`

Expand wall descriptions into the individual squares their geometry occupies.

### 112 · `layout.obstacles.flatMap`

Apply the small conversion or check shown here for the surrounding code.

### 113 · `Array.from`

Build or update one entry at a time.

### 114 · `box`

Handle box for this part of battlefield design.

### 115 · `drawShape`

Draw a chosen mesh with a transform, color and opacity.

### 116 · `tileWorld`

Convert a board coordinate into a position relative to the center of the 3D arena.

### 117 · `drawSpawnTiles`

Show the available starting squares only while the player is choosing where to deploy.

### 118 · `drawMoveableTiles`

Only highlight destinations the same rules engine can actually accept.

### 119 · `selectTile`

Cast an imaginary line from the camera through the mouse position to work out which square was clicked.

### 120 · `eye.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 121 · `backward.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 122 · `eye.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 123 · `forward.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 124 · `drawSelectedTile`

Handle draw selected tile for this part of battlefield design.

### 125 · `RuinsBackdrop.parts.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 126 · `scenery`

Draw decorative ruins and background objects, separate from the board's blocked tiles.

### 127 · `arena`

Draw the board's surfaces and other stage geometry.

### 128 · `obstacleShadow`

Draw a dark contact shape under an obstacle to ground it visually.

### 129 · `obstacleParts`

Draw the stones that make up a wall or pillar at its board position.

### 130 · `BlueprintArena.build(o).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 131 · `setTransparency`

Enable or disable blending for transparent drawing.

### 132 · `updateInfo`

Refresh descriptive game and map information.

### 133 · `Event handler: contextmenu`

Apply the small conversion or check shown here for the surrounding code.

### 134 · `Event handler: pointerdown`

Run the associated page or game update. Runs when the player presses on the battlefield.

### 135 · `Event handler: pointermove`

Apply the small conversion or check shown here for the surrounding code.

### 136 · `endDrag`

Stop adjusting the camera when the drag ends.

### 137 · `Event handler: pointerup`

Run the associated page or game update. Runs when the pointer is released.

### 138 · `Event handler: wheel`

Run the associated page or game update. Runs when the scroll wheel moves.

### 139 · `resetCamera`

Return to the default view without moving either fighter or changing the match.

### 140 · `toggleProjection`

Switch between orthographic and perspective views.

### 141 · `regenerate`

Build a new map for the offline preview and refresh the match display.

### 142 · `showCombatCameraOption`

Show whether the short automatic close-up is enabled.

### 143 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 144 · `Event handler: keydown`

Run the associated page or game update. Runs when the player presses a key.

### 145 · `document.querySelectorAll('[data-tab]').forEach`

Build or update one entry at a time.

### 146 · `Event handler: click`

Run the associated page or game update. Runs when the player clicks.

### 147 · `draw`

Draw one animation frame: update the camera, paint the arena, then show the fighters and their effects.

### 148 · `combatCamera.observe`

Apply the small conversion or check shown here for the surrounding code.

### 149 · `network.connect`

Refresh the visible control or its state.

### 150 · `Object.entries(gameState.players).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 151 · `network.connect`

Refresh the visible control or its state.


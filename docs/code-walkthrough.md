# Start here: reading the game code

You can follow this without knowing JavaScript or HTML. HTML describes what's
on screen, CSS controls how it looks, and JavaScript controls what happens
when someone uses it. Text marked as a comment in an editor is for the
reader; the browser does not run it.

| To explain this | Open this file and search for |
| --- | --- |
| Main Menu, Character, Join, and Player Select | `src/battlefield/menu.html`: search for `data-screen`. `menu.js` has `show` to switch screens. |
| How the stat editor spends points | `src/battlefield/menu.js`: find `btn=delta`. `src/gameplay/battleRules.js` has `allocation` to check the budget. |
| Turn timer, controls, and stamina bars | `src/battlefield/index.html`: look for the turn panel and vitals. `grid.js` updates them in `paintHud`. |
| Why clicking a tile doesn't move you right away | `src/battlefield/grid.js`: `selectTile` finds the square, `chooseMove` previews it, and `confirmMove` sends it. |
| How one move is accepted or rejected | `src/gameplay/battleRules.js`: search for `findRoutes` and the `input.type === 'move'` branch. |
| What the elements and weapons change | `src/gameplay/battleRules.js`: look for `WEAPONS`, `ABILITIES`, and `attackRule`. |
| Why both laptops agree on positions and HP | `src/battlefield/multiplayer.js` sends requests; `server/gameServer.js` applies the rules and returns one shared result. |
| How the battlefield and fighters are drawn | `src/battlefield/grid.js` draws the scene; `characterRig.js` moves the joints; `art/fighterMesh.js` builds the visible armor. |

## Walk through one move

1. WASD picks a direction from the camera's viewpoint, or a mouse click
   selects a square on the board.
2. The browser highlights a possible route. When the player confirms it,
   the browser sends the move to the host, or directly to local rules in
   offline play.
3. The rules check whose turn it is, that the player hasn't moved already,
   that the path is open, and that the player has enough stamina.
4. If accepted, the rules record the new tile and deduct stamina. The
   screen uses the accepted path to animate the fighter and updates the HUD.
   If refused, the fighter stays put and the screen shows feedback.

Entry points: `menu.html` is the first screen and `index.html` is the
battle screen. Start with the two HTML files and `menu.js` before reading
the longer rendering file.

## How the rules file is organized

Start with `act`: it checks the match phase and whose turn it is. The switch
then sends the command to one named function:

- `moveFighter` checks the route, spends stamina, and records the movement.
- `armForTurn` arms the infusion or changes Air's Push/Pull selection.
- `attackFighter` checks the hit, then applies damage and elemental effects.
- `defendFighter` applies protection; `passTurn` ends the turn or rests.

If you are explaining the screen instead of the rules, use `paintHud` in
`grid.js`. It delegates the status text and available buttons to
`paintStatusEffects` and `paintActionButtons`. Those helpers display the
match; they don't decide its outcome.

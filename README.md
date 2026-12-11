# Throes of the Aether

A two-player, turn-based tactics game set in a 3D ruined dungeon. Build a
fighter, choose a Sword or Staff, and equip Fire, Water, Air, or Earth.
Each match uses one host and two player seats on a 10 × 10 board.

## Find the code you want to change

Start with the README for the part you want to edit, then open its file README.
The numbered entries match comments such as `DOC 014` in that source file.
Search for the number in your editor. The numbers restart in each file.

- [Battlefield design README](docs/areas/battlefield-design.md) — Tiles, walls, pillars, lighting, camera, fighter meshes, and battle presentation.
- [Menus and player setup README](docs/areas/menus-and-player-setup.md) — Main menu, Join and Create, player-seat selection, stat editor, and character portrait.
- [Combat and movement README](docs/areas/combat-and-movement.md) — Board coordinates, legal movement, turn order, stamina, attacks, and infusions.
- [Multiplayer and launch README](docs/areas/multiplayer-and-launch.md) — Host startup, joining, player seats, and how the two screens stay in sync.
- [Audio and effects README](docs/areas/audio-and-effects.md) — Music, sound effects, dash trails, and elemental visuals.
- [Tests README](docs/areas/tests.md) — Automated checks for the rules, rendering helpers, and local multiplayer.

## Start the game

Use Node.js 20 or newer and a WebGL-capable browser such as Chrome or Edge.
Extract the full ZIP first. The server dependencies are already bundled;
there is no need to install them.

- **Two players on one Windows computer:** Run `Start_Local.cmd`. Open
  [the game menu](http://127.0.0.1:8090/battlefield/menu.html) in a normal
  browser window and in an incognito/private window. Choose **Create** in
  the first and **Join** in the second. Enter `127.0.0.1:8090` as the join code.
- **Two devices on a trusted private LAN:** Run `Start_LAN.cmd` on the host
  instead. Get the host's Wi-Fi/Ethernet IPv4 address with `ipconfig`. The
  second device opens `http://HOST_IP:8090/battlefield/menu.html` and uses
  `HOST_IP:8090` as its join code. Only the host runs a server. A local-only
  listener on `127.0.0.1` is not reachable from the second device. Do not
  expose the game host to the public internet.
- **macOS/Linux host:** From the project folder, run
  `HOST=127.0.0.1 PORT=8090 node server/gameServer.js` for same-computer play.
  Use `HOST=0.0.0.0` only for the trusted private LAN setup above.

Choose **Player 1** or **Player 2**, then enter the battlefield. Keep the
host terminal open during play; press **Ctrl+C** there to stop the server.
See [Quick Start](QUICK_START.txt) for a quick walkthrough of a match.

## Play

- In **Player**, pick a weapon, an element and optional stat upgrades.
  On the battlefield, choose a free highlighted spawn tile and click
  **Ready**. Both players must be ready to start.
- Use **WASD** or arrow keys to select a destination relative to your
  camera, then **Enter** to move. Movement uses 10 stamina per tile by
  default, up to 3 tiles. Movement and attacks share the same stamina.
- **F** or click attacks. **E** arms the infusion. With Air armed, press
  **E** again to switch Push/Pull; the HUD shows the selected mode.
- **Rest** ends the turn and banks extra stamina for the next turn. It
  cannot be used after moving or committing another action. Use **Defend**
  to reduce incoming damage, or **End Turn** to pass.
- **P** switches the camera projection. **R** recenters, and **Esc**
  clears movement selection or skips a combat camera shot.
- Music starts after browser interaction. The menu's music-note button
  and the battle controls' **Game audio** toggle control music and effects.

## Source and verification

New to the code? Open the [beginner walkthrough](docs/code-walkthrough.md).

- `src/battlefield/`: menus, WebGL rendering, HUD, camera, animation and audio.
- `src/battlefield/art/`: dungeon materials and live fighter meshes.
- `src/character/`: fighter stats, allocation and gear state.
- `src/gameplay/battleRules.js`: weapon and ability catalogs, stamina,
  turn validation, movement, attacks and status effects.
- `server/gameServer.js`: shared match state, player seats and command
  validation. One match per server process.
- `tests/` and the module test files under `src/`: automated coverage.

From the project folder, run the full suite with `node --test`. For an
unbundled source checkout, install dependencies with `npm ci --prefix server`
before running the server or tests.

The battlefield has a tactical view and optional attack close-ups.
Its soft visibility mask is a rendering effect, not server-enforced fog of
war. Use the same-computer setup as the fallback if the venue network
doesn't allow two devices to connect.

## Credits and records

- [Graphics and camera notes](src/battlefield/README.md)
- [Fighter art notes](src/battlefield/art/README.md)
- [Music and sound credits](src/battlefield/audio/CREDITS.md)
- [Team agreement (draft)](docs/TEAM_AGREEMENT.md)

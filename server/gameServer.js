'use strict';

// This Node.js process serves the game pages and keeps the shared match both browsers play on.
const express = require('express');
const path = require('node:path');
const crypto = require('node:crypto');
const board = require('../src/gameplay/gameState.js');
const { gameState, setObstacles, setPlayerPosition } = board;
const { createBattle } = require('../src/gameplay/battleRules.js');
const battle = createBattle(board);
const { generateLayout, referenceLayout } = require('../src/battlefield/layout.js');

// The startup script supplies a host address and port. The host address determines where the server accepts connections.
const app = express();
const PORT = Number(process.env.PORT ?? 8080);
const HOST = process.env.HOST || 'localhost';
const LEASE_MS = 15000;
// A slot token proves which connected player owns a command. Public board
// snapshots carry the slot names, never the tokens.
const slots = new Map();
const layout = process.env.ARENA==='random'?generateLayout():referenceLayout();
if (!setObstacles(layout.obstacles)) throw new Error('Generated layout is invalid');
let revision = 0;

// Read incoming request data and make the menu, sprites, audio, and gameplay files available to browsers.
app.use(express.json());
app.use('/battlefield', express.static(path.join(__dirname, '../src/battlefield')));
app.use('/character', express.static(path.join(__dirname, '../src/character')));
app.use('/gameplay', express.static(path.join(__dirname, '../src/gameplay')));
app.get('/', /* DOC 001 — Redirect the start address to the game menu. */(_req, res) => res.redirect('/battlefield/menu.html'));

// Release a seat when a player leaves; an unfinished match returns to setup.
// DOC 002 — Release a seat when a player leaves; an unfinished match returns to setup.
function removeSlot(id) {
  slots.delete(id);
  if (gameState.phase !== 'finished') {
    battle.reset();
    resetPositions();
  }
  revision++;
}
// DOC 003 — Return both fighters to their default starting squares without applying movement rules.
function resetPositions() {
  // Reset as a pair, so neither player can block the other's starting tile.
  gameState.players.player1.position = board.startPosition('player1');
  gameState.players.player2.position = board.startPosition('player2');
}
// A lost browser cannot keep its slot forever. A completed result remains
// visible, while an interrupted match returns both players to setup.
// DOC 004 — Handle expire slots for this part of multiplayer and launch.
function expireSlots() {
  for (const [id, slot] of slots) if (Date.now() - slot.lastSeen > LEASE_MS) removeSlot(id);
}
// Update seat expiry and the battle clock before serving the next request.
// DOC 005 — Update seat expiry and the battle clock before serving the next request.
function advance() {
  expireSlots();
  if (battle.tick()) revision++;
}
// A revision orders state changes. serverNow lets the client estimate
// remaining time without using its wall clock as the official turn timer.
// Send a current copy of the public board and battle information to a browser.
// DOC 006 — Send a current copy of the public board and battle information to a browser.
function snapshot() {
  return {
    revision,
    serverNow: Date.now(),
    connected: Array.from(slots.keys()),
    battle: battle.snapshot(),
    gridSize: gameState.gridSize,
    layout,
    players: Object.fromEntries(
      Object.entries(gameState.players).map(/* DOC 007 — Convert each input item into the value the surrounding code needs. Applies once per item. */([id, player]) => [id, { ...player.position }])
    )
  };
}
// Check that this request belongs to the browser that actually claimed the player seat.
// DOC 008 — Check that this request belongs to the browser that actually claimed the player seat.
function authorized(req, res) {
  advance();
  const { playerId, token } = req.body || {};
  const slot = slots.get(playerId);
  if (!slot || typeof token !== 'string' || slot.token !== token) {
    res.status(403).json({ error: 'Player slot expired or not owned by this client' });
    return false;
  }
  slot.lastSeen = Date.now();
  return true;
}

// Browser tabs regularly ask for this current copy of the match.
app.get('/state', /* DOC 009 — Send the latest shared board and turn state to the requesting browser. */(_req, res) => { advance(); res.json(snapshot()); });
app.get('/testconnection', /* DOC 010 — Return a simple response showing that the host is reachable. */(_req, res) => res.json({ ok: true }));

// Claim one of the two seats and give that browser a private seat token.
app.post('/join', /* DOC 011 — Reserve the requested available seat and return the starting match information. */(req, res) => {
  expireSlots();
  const { playerId } = req.body || {};
  if (!['player1', 'player2'].includes(playerId)) {
    return res.status(400).json({ error: 'Choose player1 or player2' });
  }
  if (slots.has(playerId)) return res.status(409).json({ error: `${playerId} is already connected` });
  const token = crypto.randomBytes(24).toString('hex');
  slots.set(playerId, { token, lastSeen: Date.now() });
  revision++;
  return res.json({ token, state: snapshot() });
});

// Keep the seat reserved while its browser is still connected.
app.post('/heartbeat', /* DOC 012 — Keep the claimed seat active while its browser remains connected. */(req, res) => {
  if (!authorized(req, res)) return;
  res.json({ ok: true });
});

// Make a seat available again when its browser leaves the match.
app.post('/leave', /* DOC 013 — Release the departing browser’s seat. */(req, res) => {
  if (!authorized(req, res)) return;
  removeSlot(req.body.playerId);
  res.json({ ok: true });
});

// Setup placement is separate from movement. Once ready, a player must
// use the battle rules rather than this free placement endpoint.
// Check the setup phase and starting tile before accepting a deployment.
app.post('/position', /* DOC 014 — Apply an allowed starting square choice during deployment. */(req, res) => {
  if (!authorized(req, res)) return;
  const { playerId, x, z } = req.body;
  if (gameState.phase !== 'deployment' || board.getPlayer(playerId).character.ready) {
    return res.status(409).json({ error: 'Setup placement is locked after Ready. Use a legal move on your turn.' });
  }
  if (!Number.isInteger(x) || !Number.isInteger(z)) {
    return res.status(400).json({ error: 'x and z must be integers' });
  }
  if (!board.deploymentRows(playerId).includes(z)) {
    return res.status(409).json({error:'Choose a tile in your two highlighted starting rows.'});
  }
  if (!board.deployPlayer(playerId, x, z)) {
    return res.status(409).json({error:'That starting tile is out of bounds, blocked, or occupied.'});
  }
  revision++;
  res.json(snapshot());
});

// Authorize via the existing player slot. A browser only sends an intent;
// coordinates, turn, stamina, damage and the clock are decided by the host.
// Run the shared battle rules for the requested action and reply with the resulting state.
app.post('/action', /* DOC 015 — Validate and process the requested move, attack, or other match action. */(req, res) => {
  if (!authorized(req, res)) return;
  const { playerId, action } = req.body;
  const result = battle.act(playerId, action);
  if (!result.ok) return res.status(409).json({ error: result.error });
  if (action.type === 'rematch') resetPositions();
  revision++;
  res.json(snapshot());
});

// Same local default as GAME-V2. Explicitly set HOST=0.0.0.0 for a trusted LAN.
const server = app.listen(PORT, HOST, /* DOC 016 — Report the address once the host begins accepting connections. */() => {
  console.log(`Game listening on ${HOST}:${server.address().port} · open /battlefield/menu.html`);
});
const ticker = setInterval(advance, 200);
server.on('close', /* DOC 017 — Stop the repeating update when it is no longer needed. Runs when the server closes. */() => clearInterval(ticker));

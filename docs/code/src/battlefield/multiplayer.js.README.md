# multiplayer.js README

Claims a player seat and sends player requests to the host. It keeps the newest match update for the screen.

[Open the source](../../../../src/battlefield/multiplayer.js) · [Back to Multiplayer and launch](../../../areas/multiplayer-and-launch.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Event handler: }`

Claims a player seat and sends player requests to the host.

### 002 · `onState`

Start with an empty board-update handler until the battlefield supplies a real one.

### 003 · `onStatus`

Start with an empty connection-message handler until the battlefield supplies a real one.

### 004 · `request`

Send data to the host and convert the reply back into information JavaScript can use.

### 005 · `accept`

Handle accept for this part of multiplayer and launch.

### 006 · `connect`

Claim a seat, then keep getting board updates and separately tell the host this tab is still open.

### 007 · `setInterval`

Run the next update when the timer or browser frame fires.

### 008 · `setInterval`

Run the next update when the timer or browser frame fires.

### 009 · `place`

Ask the host to place this fighter on a starting square. Do not move it locally before the host reply.

### 010 · `action`

Send a requested move, attack, or other action. Draw the host's reply, not the player's guess.

### 011 · `Event handler: pagehide`

Run the associated page or game update. Runs when the browser leaves the page.


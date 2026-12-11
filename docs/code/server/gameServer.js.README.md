# gameServer.js README

Serves the game files, tracks both player seats, and sends the shared match state to browsers.

[Open the source](../../../server/gameServer.js) · [Back to Multiplayer and launch](../../areas/multiplayer-and-launch.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `app.get /`

Redirect the start address to the game menu.

### 002 · `removeSlot`

Release a seat when a player leaves; an unfinished match returns to setup.

### 003 · `resetPositions`

Return both fighters to their default starting squares without applying movement rules.

### 004 · `expireSlots`

Handle expire slots for this part of multiplayer and launch.

### 005 · `advance`

Update seat expiry and the battle clock before serving the next request.

### 006 · `snapshot`

Send a current copy of the public board and battle information to a browser.

### 007 · `Object.entries(gameState.players).map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 008 · `authorized`

Check that this request belongs to the browser that actually claimed the player seat.

### 009 · `app.get /state`

Send the latest shared board and turn state to the requesting browser.

### 010 · `app.get /testconnection`

Return a simple response showing that the host is reachable.

### 011 · `app.post /join`

Reserve the requested available seat and return the starting match information.

### 012 · `app.post /heartbeat`

Keep the claimed seat active while its browser remains connected.

### 013 · `app.post /leave`

Release the departing browser’s seat.

### 014 · `app.post /position`

Apply an allowed starting square choice during deployment.

### 015 · `app.post /action`

Validate and process the requested move, attack, or other match action.

### 016 · `app.listen`

Report the address once the host begins accepting connections.

### 017 · `server.on close`

Stop the repeating update when it is no longer needed. Runs when the server closes.


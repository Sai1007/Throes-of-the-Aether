# Start_LAN.cmd README

Starts the Windows host so another device on a trusted private network can join.

[Open the source](../../Start_LAN.cmd) · [Back to Multiplayer and launch](../areas/multiplayer-and-launch.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Check Node.js`

Look for Node before trying to run the game.

### 002 · `Server folder`

Switch to the server folder inside this extracted copy.

### 003 · `Network interface`

Listen on the network interfaces of this host. Use only on a trusted local network.

### 004 · `Port`

Set the number both browser windows use in the game address.

### 005 · `Launch`

Start the game host. Keep the terminal running during the match.


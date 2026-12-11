# Multiplayer and launch README

Host startup, joining, player seats, and how the two screens stay in sync.

[Back to the main README](../../README.md)

## What do you want to change?

- **Change the port for the Windows LAN host:** [Start_LAN.cmd README](../code/Start_LAN.cmd.README.md), `DOC 004`. Update the address players type into their browsers too. Start_Local.cmd is the separate one-computer launcher.
- **Change how the host handles a player action:** [gameServer.js README](../code/server/gameServer.js.README.md), `DOC 015`. The route calls shared battle rules; that is where damage and movement limits are decided.
- **Change how clients receive updates:** [multiplayer.js README](../code/src/battlefield/multiplayer.js.README.md), `DOC 006`. The client polls for updates; the host remains the source of truth for the match.

## All files in this part

- [.gitignore](../code/.gitignore.README.md) — Keeps installed dependencies, npm debug logs, and local environment settings out of Git.
- [Start_LAN.cmd](../code/Start_LAN.cmd.README.md) — Starts the Windows host so another device on a trusted private network can join.
- [Start_Local.cmd](../code/Start_Local.cmd.README.md) — Starts the Windows host for two browser windows on this computer only.
- [server/gameServer.js](../code/server/gameServer.js.README.md) — Serves the game files, tracks both player seats, and sends the shared match state to browsers.
- [server/package-lock.json](../code/server/package-lock.json.README.md) — Pins the exact dependency versions that npm installs. Update it with npm when dependencies intentionally change; do not hand-edit it.
- [server/package.json](../code/server/package.json.README.md) — Declares the Express dependency used to serve the game and accept requests.
- [src/battlefield/multiplayer.js](../code/src/battlefield/multiplayer.js.README.md) — Claims a player seat and sends player requests to the host. It keeps the newest match update for the screen.

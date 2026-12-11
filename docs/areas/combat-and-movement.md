# Combat and movement README

Board coordinates, legal movement, turn order, stamina, attacks, and infusions.

[Back to the main README](../../README.md)

## What do you want to change?

- **Adjust weapon range, stamina cost, or base damage:** [battleRules.js README](../code/src/gameplay/battleRules.js.README.md), `DOC 006`. Does not change the look of a weapon.
- **Change the effects of an infusion:** [battleRules.js README](../code/src/gameplay/battleRules.js.README.md), `DOC 007`. Adjust visuals separately in the Audio and effects guide.
- **Change movement validation:** [battleRules.js README](../code/src/gameplay/battleRules.js.README.md), `DOC 013`. The browser previews the route, but the shared rules decide if movement is legal.
- **Change keyboard movement direction:** [battleInput.js README](../code/src/battlefield/battleInput.js.README.md), `DOC 003`. Translates a key into a board direction while leaving costs and legal paths unchanged.

## All files in this part

- [src/battlefield/battleInput.js](../code/src/battlefield/battleInput.js.README.md) — Translates keyboard input into camera-relative directions and tests whether a mouse click would hit a fighter.
- [src/gameplay/battleRules.js](../code/src/gameplay/battleRules.js.README.md) — Validates player actions and updates turns, stamina, attacks, elemental effects, and victory. Both the LAN host and offline mode use it.
- [src/gameplay/gameState.js](../code/src/gameplay/gameState.js.README.md) — Stores square coordinates, starting rows, and obstacles. It decides whether a board square can be occupied.

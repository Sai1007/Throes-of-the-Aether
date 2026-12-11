# Menus and player setup README

Main menu, Join and Create, player-seat selection, stat editor, and character portrait.

[Back to the main README](../../README.md)

## What do you want to change?

- **Change the Main Menu layout:** [menu.html README](../code/src/battlefield/menu.html.README.md), `DOC 002`. Use `main-menu-reference.css` for styling; use menu.js for what the buttons do.
- **Change the character portrait or cape:** [menu.html README](../code/src/battlefield/menu.html.README.md), `DOC 006`. This is separate from the live fighter drawn in the arena.
- **Change how upgrade points are spent:** [battleRules.js README](../code/src/gameplay/battleRules.js.README.md), `DOC 003`. The Character screen displays the draft, but the shared rules decide whether the budget is valid.
- **Change Join or Create navigation:** [menu.js README](../code/src/battlefield/menu.js.README.md), `DOC 024`. The Join screen passes the host address and then asks for the player seat.

## All files in this part

- [src/battlefield/aether-theme.css](../code/src/battlefield/aether-theme.css.README.md) — Defines shared menu colors, gradients, frame shapes, and decorative details.
- [src/battlefield/character-screen.css](../code/src/battlefield/character-screen.css.README.md) — Styles the Character screen, stat editor, cape overlay, and gear preview.
- [src/battlefield/characterAdapter.js](../code/src/battlefield/characterAdapter.js.README.md) — Makes the character helpers available to the browser scripts that follow it.
- [src/battlefield/join-screen.css](../code/src/battlefield/join-screen.css.README.md) — Styles the host-code form, background, and validation message.
- [src/battlefield/main-menu-reference.css](../code/src/battlefield/main-menu-reference.css.README.md) — Styles the full-window title screen and its main buttons.
- [src/battlefield/menu.css](../code/src/battlefield/menu.css.README.md) — Sets the basic menu layout, form appearance, visibility, and shared button rules.
- [src/battlefield/menu.html](../code/src/battlefield/menu.html.README.md) — Defines the Main Menu, Character, Join, seat selection, and Settings panels.
- [src/battlefield/menu.js](../code/src/battlefield/menu.js.README.md) — Switches those panels, edits and saves the fighter draft, and opens the battle page on the selected host.
- [src/battlefield/seat-screen.css](../code/src/battlefield/seat-screen.css.README.md) — Styles the player name field, seat buttons, and confirmation screen.
- [src/character/character.js](../code/src/character/character.js.README.md) — Defines fighter stats, available upgrades, and helpers that edit a fighter or change HP and stamina.

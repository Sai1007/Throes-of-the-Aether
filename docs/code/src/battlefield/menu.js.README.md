# menu.js README

Switches those panels, edits and saves the fighter draft, and opens the battle page on the selected host.

[Open the source](../../../../src/battlefield/menu.js) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `$`

Handle   for this part of menus and player setup.

### 002 · `empty`

Build the starting character draft with no upgrades and its default gear.

### 003 · `()=>{try{return JSON.parse(localStorage.getItem(draftKey)??'null');}catch{return null;}}`

Read the stored settings or saved build.

### 004 · `show`

Switch screens by hiding all sections except the requested one. Move keyboard focus to its heading.

### 005 · `sections.find`

Return the first entry that satisfies this condition.

### 006 · `btn`

Refresh the visible control or its state.

### 007 · `b.onclick`

Handle this control’s click event and update the matching screen.

### 008 · `weapons.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 009 · `elements.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 010 · `chips`

Draw the visible loadout buttons and send their choices through the same change handler as the selection fields.

### 011 · `chip.onclick`

Handle this control’s click event and update the matching screen.

### 012 · `paintSound`

Update the button label and pressed state to match the audio setting.

### 013 · `sound.onclick`

Handle this control’s click event and update the matching screen.

### 014 · `paint`

Refresh the on-screen numbers, disable invalid stat changes, and update the portrait overlays.

### 015 · `showSelectedOverlay`

Both overlays use the same rule: show only the drawing for the selected option.

### 016 · `changeLoadout`

Weapon and element change the same local draft. The saved message clears because these new choices aren't saved yet.

### 017 · `$('menu-weapon').onchange`

Handle this control’s change event and update the matching screen.

### 018 · `$('menu-element').onchange`

Handle this control’s change event and update the matching screen.

### 019 · `$('reset-build').onclick`

Refresh the visible control or its state.

### 020 · `persistDraft`

Save choices in this browser only. A failed save does not wipe out the current draft.

### 021 · `$('save-build').onclick`

Refresh the visible control or its state.

### 022 · `$('camera-option').onchange`

Read the stored settings or saved build.

### 023 · `originFor`

Interpret the Join code as a host name or IP address with an optional port.

### 024 · `seat`

Remember which server this match is on, preselect a player seat, and show the seat screen.

### 025 · `clearJoinError`

Remove the old error before the player retries or backs out, including the marker used by assistive technology.

### 026 · `button.onclick`

Handle this control’s click event and update the matching screen.

### 027 · `$('join-back').onclick`

Handle this control’s click event and update the matching screen.

### 028 · `$('host-form').onsubmit`

Refresh the visible control or its state.

### 029 · `$('seat-back').onclick`

Handle this control’s click event and update the matching screen.

### 030 · `form.onsubmit`

Store the calculated value for the next step.


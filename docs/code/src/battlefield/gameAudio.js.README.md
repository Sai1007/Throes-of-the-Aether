# gameAudio.js README

Selects music, plays short cues, and observes the mute preference, browser interaction, and tab visibility.

[Open the source](../../../../src/battlefield/gameAudio.js) · [Back to Audio and effects](../../../areas/audio-and-effects.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `Module setup`

Expose the same helpers in the browser or to Node tests.

### 002 · `Module setup`

Selects music, plays short cues, and observes the mute preference, browser interaction, and tab visibility.

### 003 · `controller`

Keep music, sound effects, and mute state together so the menu and battle can use the same audio logic.

### 004 · `clearEffects`

Stop and forget all currently playing short clips.

### 005 · `refresh`

Keep the right music playing for the current screen; quiet the page when it is hidden or muted.

### 006 · `Promise.resolve(clip.play()).catch`

Ignore an optional operation failure so the rest of the game can continue.

### 007 · `Promise.resolve(clip.play()).catch(()=>{}).finally`

Handle or clean up the result of this asynchronous operation.

### 008 · `play`

Play one short effect without restarting the background track.

### 009 · `clear`

Remove a finished or failed clip from the list of active effects.

### 010 · `setScene`

Choose the soundtrack for the menu or battle and stop the previous track.

### 011 · `update`

Use new battle events to choose sounds instead of replaying the same effect on every state update.

### 012 · `toggle`

Flip the current on/off preference and refresh playback or the visible control.

### 013 · `status`

Report whether game audio is enabled.

### 014 · `activate`

Unlock audio when the player interacts with the page.

### 015 · `visibility`

Update playback when the browser tab becomes visible or hidden.

### 016 · `stop`

Pause the soundtrack and stop short effects when leaving the page.

### 017 · `browser`

Hook the controller up to browser audio, saved preferences, and user interaction.

### 018 · `url`

Build the address of the selected local audio file.

### 019 · `makeAudio`

Create a browser audio player for a file.

### 020 · `read`

Look up a preference stored in this browser.

### 021 · `write`

Save a preference in this browser.

### 022 · `hidden`

Report whether the browser tab is hidden.

### 023 · `Event handler`

Apply the small conversion or check shown here for the surrounding code.

### 024 · `Event handler: pagehide`

Run the associated page or game update. Runs when the browser leaves the page.

### 025 · `Event handler: pageshow`

Run the associated page or game update. Runs when the browser shows the page again.

### 026 · `Event handler: visibilitychange`

Run the associated page or game update. Runs when the tab becomes visible or hidden.


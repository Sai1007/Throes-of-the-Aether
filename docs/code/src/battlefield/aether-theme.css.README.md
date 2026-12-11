# aether-theme.css README

Defines shared menu colors, gradients, frame shapes, and decorative details.

[Open the source](../../../../src/battlefield/aether-theme.css) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `:root`

Set shared style values that rules lower in the file can reuse.

### 002 · `body`

Style the matching screen elements: color, background, or visibility.

### 003 · `.sr-only`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 004 · `main:has(>section[data-screen])`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 005 · `main:has(>section[data-screen=character]:not([hidden]))`

Style the matching screen elements: size and spacing.

### 006 · `section[data-screen]`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 007 · `section[data-screen=home],section[data-screen=join],section[data-screen=seat]`

Style the matching screen elements: color, background, or visibility.

### 008 · `section[data-screen=home]`

Style the matching screen elements: size and spacing.

### 009 · `.title-mark`

Style the matching screen elements: layout and placement; size and spacing.

### 010 · `.title-mark svg`

Style the matching screen elements: layout and placement; size and spacing.

### 011 · `.title-mark h1`

Style the matching screen elements: size and spacing; text appearance.

### 012 · `h1 small`

Style the matching screen elements: text appearance.

### 013 · `nav[aria-label="Main menu"]`

Style the matching screen elements: size and spacing.

### 014 · `button,.player-choice`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 015 · `button:hover:not(:disabled),.player-choice:hover`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 016 · `button.primary,.chips button[aria-pressed=true],.player-choice:has(input:checked),#arm-infusion:not(:disabled),.shell[data-local-turn="true"] #turn-label`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 017 · `button:focus-visible,summary:focus-visible`

Style the matching screen elements: border, shape, or shadow.

### 018 · `section h2,section nav button,section .row button,.turn-actions button,.turn-rail .top,.panel-header h1`

Style the matching screen elements: text appearance.

### 019 · `section nav button,.turn-actions button`

Style the matching screen elements: text appearance.

### 020 · `.icon-button`

Style the matching screen elements: size and spacing; border, shape, or shadow.

### 021 · `.icon-button svg,.timer-face svg`

Style the matching screen elements: size and spacing.

### 022 · `.icon-button[aria-pressed=true]`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 023 · `.utilities`

Style the matching screen elements: size and spacing.

### 024 · `.ornament`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing.

### 025 · `.ornament i`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow; visual movement.

### 026 · `.character-head`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 027 · `.character-head h2`

Style the matching screen elements: size and spacing; text appearance.

### 028 · `.character-head .row`

Style the matching screen elements: size and spacing.

### 029 · `.character-head .row button`

Style the matching screen elements using the declarations in this block.

### 030 · `.character`

Style the matching screen elements: layout and placement; size and spacing.

### 031 · `.stat-card`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 032 · `.stat-row`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 033 · `.stat-row>span`

Style the matching screen elements: text appearance.

### 034 · `.stat-row button`

Style the matching screen elements: size and spacing; text appearance.

### 035 · `#menu-points`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 036 · `.loadout`

Style the matching screen elements: layout and placement; size and spacing.

### 037 · `.chips`

Style the matching screen elements: layout and placement; size and spacing.

### 038 · `.chips button`

Style the matching screen elements: size and spacing; text appearance.

### 039 · `.chips button span`

Style the matching screen elements: color, background, or visibility; size and spacing.

### 040 · `#fighter-preview`

Style the matching screen elements: size and spacing; text appearance.

### 041 · `#fighter-preview img`

Style the matching screen elements: layout and placement; size and spacing.

### 042 · `#fighter-preview figcaption`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 043 · `nav.character-nav`

Style the matching screen elements: size and spacing.

### 044 · `#saved-feedback`

Style the matching screen elements: size and spacing.

### 045 · `#fighter-preview img[src]`

Style the matching screen elements using the declarations in this block.

### 046 · `body:has(.shell)`

Style the matching screen elements: color, background, or visibility.

### 047 · `.shell`

Style the matching screen elements: border, shape, or shadow.

### 048 · `.vitals,.turn-rail,.side-rail`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 049 · `.vitals`

Style the matching screen elements: border, shape, or shadow.

### 050 · `.meter .bar`

Style the matching screen elements: size and spacing; border, shape, or shadow.

### 051 · `.meter .bar i`

Style the matching screen elements: border, shape, or shadow.

### 052 · `.top`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 053 · `#turn-label`

Style the matching screen elements: size and spacing; text appearance; border, shape, or shadow.

### 054 · `.timer-face`

Style the matching screen elements: layout and placement; size and spacing.

### 055 · `.timer-face svg`

Style the matching screen elements: size and spacing.

### 056 · `.top .timer`

Style the matching screen elements: size and spacing.

### 057 · `.turn-actions button`

Style the matching screen elements: size and spacing.

### 058 · `.scene::after`

Style the matching screen elements: layout and placement; border, shape, or shadow.

### 059 · `#battle-event,#armed-note`

Style the matching screen elements: border, shape, or shadow.

### 060 · `.panel-header h1`

Style the matching screen elements: text appearance.

### 061 · `@media(max-width:690px)`

Apply the rules inside this section only when this screen or device condition matches.


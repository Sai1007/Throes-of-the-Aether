# character-screen.css README

Styles the Character screen, stat editor, cape overlay, and gear preview.

[Open the source](../../../../src/battlefield/character-screen.css) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `body:has([data-screen=character]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing.

### 002 · `main:has(>section[data-screen=character]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 003 · `main>section.character-screen`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 004 · `.character-screen::before`

Style the matching screen elements: layout and placement; border, shape, or shadow.

### 005 · `.character-screen .character-head`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 006 · `.character-screen .character-head h2`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance; border, shape, or shadow.

### 007 · `.character-screen .character`

Style the matching screen elements: layout and placement; size and spacing.

### 008 · `.character-screen .stat-card`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 009 · `.character-screen .stat-row`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance; border, shape, or shadow.

### 010 · `.character-screen .stat-row button`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 011 · `.character-screen .stat-row button:hover:not(:disabled)`

Style the matching screen elements: color, background, or visibility.

### 012 · `.character-screen .stat-row button:disabled`

Style the matching screen elements: color, background, or visibility.

### 013 · `.character-screen #menu-points`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 014 · `.character-screen #saved-feedback`

Style the matching screen elements: text appearance.

### 015 · `.character-screen .loadout`

Style the matching screen elements: size and spacing.

### 016 · `.character-screen .chips`

Style the matching screen elements: layout and placement; size and spacing.

### 017 · `.character-screen .chips button`

Style the matching screen elements: size and spacing; text appearance.

### 018 · `.character-screen .weapon-choices button`

Style the matching screen elements: size and spacing.

### 019 · `.character-screen #fighter-preview`

Style the matching screen elements: size and spacing.

### 020 · `.character-screen .hero-silhouette`

Style the matching screen elements: layout and placement; size and spacing.

### 021 · `.character-screen #fighter-preview img`

Style the matching screen elements: layout and placement; size and spacing.

### 022 · `.character-screen .gear-preview`

Style the matching screen elements: layout and placement; size and spacing.

### 023 · `.character-screen figcaption`

Style the matching screen elements: size and spacing; text appearance.

### 024 · `.character-screen .character-nav`

Style the matching screen elements: size and spacing.

### 025 · `.character-screen .character-changes`

Style the matching screen elements: layout and placement; size and spacing.

### 026 · `.character-screen .character-changes button,.character-screen .character-nav button`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 027 · `.character-screen .character-changes button`

Style the matching screen elements: layout and placement; size and spacing.

### 028 · `.character-screen .character-changes button svg,.character-screen .character-nav button svg`

Style the matching screen elements: layout and placement; size and spacing.

### 029 · `.character-screen .character-changes button:hover,.character-screen .character-nav button:hover`

Style the matching screen elements: color, background, or visibility.

### 030 · `.character-screen #saved-feedback`

Style the matching screen elements: size and spacing.

### 031 · `@media(max-width:760px)`

Apply the rules inside this section only when this screen or device condition matches.

### 032 · `.character-screen #fighter-preview`

Style the matching screen elements: visual movement.

### 033 · `.character-screen .cape-preview`

Style the matching screen elements: layout and placement; size and spacing.

### 034 · `.cape-preview .cape-mark`

Style the matching screen elements using the declarations in this block.

### 035 · `.cape-preview .cape-flow`

Style the matching screen elements: color, background, or visibility; visual movement.

### 036 · `.cape-preview .cape-fine`

Style the matching screen elements: color, background, or visibility.

### 037 · `.cape-preview :is(.air-mark,.water-mark) .cape-flow`

Style the matching screen elements using the declarations in this block.

### 038 · `.cape-preview .fire-mark .cape-flow`

Style the matching screen elements: visual movement.

### 039 · `.cape-preview .earth-mark .cape-flow`

Style the matching screen elements: visual movement.

### 040 · `.gear-preview .staff-core`

Style the matching screen elements using the declarations in this block.

### 041 · `@keyframes cape-flow`

Define the stages of this animation; other style rules choose when to play it.

### 042 · `@media(max-width:760px)`

Apply the rules inside this section only when this screen or device condition matches.

### 043 · `@media(max-height:590px) and (min-width:761px)`

Apply the rules inside this section only when this screen or device condition matches.

### 044 · `@media(prefers-reduced-motion:reduce)`

Apply the rules inside this section only when this screen or device condition matches.


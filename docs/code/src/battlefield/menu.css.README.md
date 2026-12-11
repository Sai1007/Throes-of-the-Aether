# menu.css README

Sets the basic menu layout, form appearance, visibility, and shared button rules.

[Open the source](../../../../src/battlefield/menu.css) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `:root`

Set shared style values that rules lower in the file can reuse.

### 002 · `*`

Style the matching screen elements using the declarations in this block.

### 003 · `[hidden]`

Style the matching screen elements: layout and placement.

### 004 · `body`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance.

### 005 · `main`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 006 · `section`

Style the matching screen elements: size and spacing.

### 007 · `section:not([hidden])`

Style the matching screen elements: visual movement.

### 008 · `@keyframes enter`

Define the stages of this animation; other style rules choose when to play it.

### 009 · `h1,h2`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 010 · `h1`

Style the matching screen elements: text appearance.

### 011 · `h1 small`

Style the matching screen elements: text appearance.

### 012 · `h2`

Style the matching screen elements: text appearance.

### 013 · `.kicker`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 014 · `nav`

Style the matching screen elements: layout and placement; size and spacing.

### 015 · `.utilities`

Style the matching screen elements: layout and placement.

### 016 · `.utilities button`

Style the matching screen elements: size and spacing; text appearance.

### 017 · `form`

Style the matching screen elements: layout and placement; size and spacing.

### 018 · `label`

Style the matching screen elements: layout and placement; text appearance.

### 019 · `label>input:not([type=radio],[type=checkbox]),select`

Style the matching screen elements: layout and placement; size and spacing.

### 020 · `button,input,select,.player-choice`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 021 · `button,.player-choice`

Style the matching screen elements: size and spacing.

### 022 · `button:hover:not(:disabled),.player-choice:hover`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 023 · `button:disabled`

Style the matching screen elements: color, background, or visibility.

### 024 · `.primary,.player-choice:has(input:checked)`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 025 · `:focus-visible`

Style the matching screen elements: border, shape, or shadow.

### 026 · `fieldset`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 027 · `.player-choice`

Style the matching screen elements: layout and placement; size and spacing.

### 028 · `.player-choice small`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing.

### 029 · `.player-choice input`

Style the matching screen elements: size and spacing.

### 030 · `.character`

Style the matching screen elements: layout and placement; size and spacing.

### 031 · `#fighter-preview`

Style the matching screen elements: size and spacing.

### 032 · `.stat-row`

Style the matching screen elements: layout and placement; size and spacing.

### 033 · `.stat-row button`

Style the matching screen elements: size and spacing.

### 034 · `.stat-row output`

Style the matching screen elements: text appearance.

### 035 · `.loadout,.row`

Style the matching screen elements: layout and placement; size and spacing.

### 036 · `.loadout>* ,.row>*`

Style the matching screen elements: layout and placement; size and spacing.

### 037 · `.quiet`

Style the matching screen elements: color, background, or visibility; text appearance.

### 038 · `.live`

Style the matching screen elements: color, background, or visibility; size and spacing.

### 039 · `.check`

Style the matching screen elements: size and spacing; border, shape, or shadow.

### 040 · `.check input`

Style the matching screen elements using the declarations in this block.

### 041 · `@media(prefers-reduced-motion:reduce)`

Apply the rules inside this section only when this screen or device condition matches.

### 042 · `main`

Style the matching screen elements: color, background, or visibility.

### 043 · `body`

Style the matching screen elements: color, background, or visibility.


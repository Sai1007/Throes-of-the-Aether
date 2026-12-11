# main-menu-reference.css README

Styles the full-window title screen and its main buttons.

[Open the source](../../../../src/battlefield/main-menu-reference.css) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `body:has([data-screen=home]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing.

### 002 · `main:has(>[data-screen=home]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 003 · `main > [data-screen=home].reference-home`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow; visual movement.

### 004 · `.reference-home::after`

Style the matching screen elements: layout and placement; border, shape, or shadow.

### 005 · `.reference-home .home-content`

Style the matching screen elements: layout and placement; size and spacing.

### 006 · `.reference-home .home-tools`

Style the matching screen elements: layout and placement; size and spacing.

### 007 · `.reference-home .home-tools button, .reference-home .home-actions button`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 008 · `.reference-home .home-tools button`

Style the matching screen elements: size and spacing.

### 009 · `.reference-home svg`

Style the matching screen elements: layout and placement; size and spacing.

### 010 · `.reference-home .home-title`

Style the matching screen elements: layout and placement; size and spacing.

### 011 · `.reference-home .home-seal`

Style the matching screen elements: layout and placement; size and spacing.

### 012 · `.reference-home h1`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 013 · `.reference-home h1 span`

Style the matching screen elements: text appearance.

### 014 · `.reference-home nav.home-actions`

Style the matching screen elements: layout and placement; size and spacing.

### 015 · `.reference-home .home-actions button`

Style the matching screen elements: size and spacing.

### 016 · `.reference-home .home-tools button:hover:not(:disabled), .reference-home .home-actions button:hover:not(:disabled)`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 017 · `.reference-home button:focus-visible`

Style the matching screen elements: border, shape, or shadow.

### 018 · `.reference-home #menu-sound[aria-pressed=true]`

Style the matching screen elements: border, shape, or shadow.

### 019 · `@media (max-height:530px) and (min-width:600px)`

Apply the rules inside this section only when this screen or device condition matches.


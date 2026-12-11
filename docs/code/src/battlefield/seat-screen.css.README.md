# seat-screen.css README

Styles the player name field, seat buttons, and confirmation screen.

[Open the source](../../../../src/battlefield/seat-screen.css) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `body:has(section[data-screen=seat]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing.

### 002 · `main:has(>section[data-screen=seat]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 003 · `main>section.seat-screen`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 004 · `.seat-screen::before`

Style the matching screen elements: layout and placement; border, shape, or shadow.

### 005 · `.seat-screen .seat-back`

Style the matching screen elements: color, background, or visibility; layout and placement; text appearance.

### 006 · `.seat-screen .seat-back span`

Style the matching screen elements: size and spacing; text appearance.

### 007 · `.seat-screen .seat-content`

Style the matching screen elements: size and spacing.

### 008 · `.seat-screen #join-form`

Style the matching screen elements: layout and placement; size and spacing.

### 009 · `.seat-screen :is(.name-caption,legend)`

Style the matching screen elements: color, background, or visibility; text appearance.

### 010 · `.seat-screen #player-name`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 011 · `.seat-screen #player-name::placeholder`

Style the matching screen elements: color, background, or visibility.

### 012 · `.seat-screen .ornament`

Style the matching screen elements: size and spacing.

### 013 · `.seat-screen fieldset`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 014 · `.seat-screen legend`

Style the matching screen elements: size and spacing.

### 015 · `.seat-screen .player-choice`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance.

### 016 · `.seat-screen .player-choice:has(input:checked)`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 017 · `.seat-screen .player-choice:has(input:focus-visible)`

Style the matching screen elements: border, shape, or shadow.

### 018 · `.seat-screen .seat-enter`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 019 · `.seat-screen .seat-enter svg`

Style the matching screen elements: layout and placement; size and spacing.

### 020 · `.seat-screen .seat-enter:hover:not(:disabled)`

Style the matching screen elements: color, background, or visibility.

### 021 · `.seat-screen #seat-host`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 022 · `@media(max-height:520px)`

Apply the rules inside this section only when this screen or device condition matches.


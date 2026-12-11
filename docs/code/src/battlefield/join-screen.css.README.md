# join-screen.css README

Styles the host-code form, background, and validation message.

[Open the source](../../../../src/battlefield/join-screen.css) · [Back to Menus and player setup](../../../areas/menus-and-player-setup.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `body:has(section[data-screen=join]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing.

### 002 · `main:has(>section[data-screen=join]:not([hidden]))`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 003 · `main>section.join-screen`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 004 · `.join-screen::before`

Style the matching screen elements: layout and placement; border, shape, or shadow.

### 005 · `.join-screen .join-content`

Style the matching screen elements: size and spacing.

### 006 · `.join-screen h2`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 007 · `.join-screen .ornament`

Style the matching screen elements: size and spacing.

### 008 · `.join-screen #host-form`

Style the matching screen elements: layout and placement; size and spacing.

### 009 · `.join-screen label`

Style the matching screen elements: size and spacing; text appearance.

### 010 · `.join-screen #host-ip`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 011 · `.join-screen #host-ip::placeholder`

Style the matching screen elements: color, background, or visibility.

### 012 · `.join-screen #host-ip[aria-invalid=true]`

Style the matching screen elements: border, shape, or shadow.

### 013 · `.join-screen #host-help`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 014 · `.join-screen #menu-error`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 015 · `.join-screen .join-back`

Style the matching screen elements: color, background, or visibility; layout and placement; text appearance.

### 016 · `.join-screen .join-back span`

Style the matching screen elements: size and spacing; text appearance.

### 017 · `.join-screen .join-play`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 018 · `.join-screen .join-play svg`

Style the matching screen elements: layout and placement; size and spacing.

### 019 · `.join-screen .join-play:hover:not(:disabled)`

Style the matching screen elements: color, background, or visibility.

### 020 · `@media(max-height:500px)`

Apply the rules inside this section only when this screen or device condition matches.

### 021 · `@media(max-width:420px)`

Apply the rules inside this section only when this screen or device condition matches.


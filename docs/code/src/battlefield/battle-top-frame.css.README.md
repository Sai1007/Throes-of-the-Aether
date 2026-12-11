# battle-top-frame.css README

Positions the live HP and stamina bars and the decorative top plaque.

[Open the source](../../../../src/battlefield/battle-top-frame.css) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `.shell[data-phase=battle]`

Style the matching screen elements: border, shape, or shadow.

### 002 · `.shell[data-phase=battle] .vitals`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 003 · `.shell[data-phase=battle] .vitals::before`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 004 · `.shell[data-phase=battle] .vitals .battle-plaque`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance; border, shape, or shadow.

### 005 · `.shell[data-phase=battle] .vitals .battle-plaque::before`

Style the matching screen elements using the declarations in this block.

### 006 · `.shell[data-phase=battle] .vitals .meter`

Style the matching screen elements: size and spacing.

### 007 · `.shell[data-phase=battle] .vitals .meter .stat span:first-child`

Style the matching screen elements: color, background, or visibility; text appearance.

### 008 · `.shell[data-phase=battle] .vitals .meter .stat span:nth-child(2)`

Style the matching screen elements: color, background, or visibility; text appearance.

### 009 · `.shell[data-phase=battle] .vitals .meter .bar`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 010 · `.shell[data-phase=battle] .vitals .meter .bar i`

Style the matching screen elements: color, background, or visibility; layout and placement; border, shape, or shadow.

### 011 · `.shell[data-phase=battle] .vitals .meter .bar.stamina i`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 012 · `@media(max-width:700px)`

Apply the rules inside this section only when this screen or device condition matches.

### 013 · `@media(max-height:490px) and (min-width:701px)`

Apply the rules inside this section only when this screen or device condition matches.


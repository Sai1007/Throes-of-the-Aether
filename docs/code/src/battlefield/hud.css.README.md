# hud.css README

Lays out the battle screen: status bars, panels, buttons, deployment prompts, and feedback.

[Open the source](../../../../src/battlefield/hud.css) · [Back to Battlefield design](../../../areas/battlefield-design.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `:root`

Set shared style values that rules lower in the file can reuse.

### 002 · `body`

Style the matching screen elements: color, background, or visibility.

### 003 · `.shell`

Style the matching screen elements: layout and placement; size and spacing.

### 004 · `.vitals`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 005 · `.crest`

Style the matching screen elements: color, background, or visibility; text appearance.

### 006 · `.crest span`

Style the matching screen elements: layout and placement; size and spacing; text appearance.

### 007 · `.meter .stat`

Style the matching screen elements: size and spacing; text appearance.

### 008 · `.meter .bar`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 009 · `.meter .bar i`

Style the matching screen elements: color, background, or visibility; visual movement.

### 010 · `.meter .bar.stamina i`

Style the matching screen elements: color, background, or visibility.

### 011 · `.scene`

Style the matching screen elements: color, background, or visibility; layout and placement.

### 012 · `.scene-title`

Style the matching screen elements: layout and placement.

### 013 · `.scene .status`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance; border, shape, or shadow.

### 014 · `.turn-rail,.side-rail`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 015 · `.turn-rail`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 016 · `.side-rail`

Style the matching screen elements: layout and placement.

### 017 · `.top`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 018 · `.top .timer`

Style the matching screen elements: color, background, or visibility; text appearance.

### 019 · `#turn-label`

Style the matching screen elements: text appearance.

### 020 · `.shell[data-local-turn="true"] #turn-label`

Style the matching screen elements: color, background, or visibility.

### 021 · `.turn-hint`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance.

### 022 · `.turn-actions`

Style the matching screen elements: layout and placement; size and spacing.

### 023 · `.muted,.control,.subtitle`

Style the matching screen elements: color, background, or visibility.

### 024 · `.kicker`

Style the matching screen elements: color, background, or visibility.

### 025 · `.panel-header,.footer,.section`

Style the matching screen elements: border, shape, or shadow.

### 026 · `.panel-header`

Style the matching screen elements: size and spacing.

### 027 · `h1`

Style the matching screen elements: size and spacing; text appearance.

### 028 · `.content`

Style the matching screen elements: size and spacing.

### 029 · `button,.end`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow; visual movement.

### 030 · `button:not(:disabled):active`

Style the matching screen elements: visual movement.

### 031 · `button:not(:disabled):hover`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 032 · `button:disabled`

Style the matching screen elements: color, background, or visibility.

### 033 · `.tabs`

Style the matching screen elements: size and spacing.

### 034 · `.tabs button.active,#arm-infusion:not(:disabled)`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 035 · `.note,#armed-note`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 036 · `#battle-shortcuts`

Style the matching screen elements: layout and placement; size and spacing.

### 037 · `#attack-hint`

Style the matching screen elements: size and spacing.

### 038 · `.shortcut-list`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing.

### 039 · `kbd`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 040 · `.scene-feedback`

Style the matching screen elements: layout and placement; size and spacing.

### 041 · `.scene-feedback .note,.scene-feedback p:not(:empty)`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance; border, shape, or shadow.

### 042 · `.scene-feedback p:empty`

Style the matching screen elements: layout and placement.

### 043 · `.shell[data-phase="battle"] #tab-content,.shell[data-phase="battle"] .tabs`

Style the matching screen elements: layout and placement.

### 044 · `.footer`

Style the matching screen elements: size and spacing.

### 045 · `.footer .end`

Style the matching screen elements: size and spacing.

### 046 · `select,input`

Style the matching screen elements using the declarations in this block.

### 047 · `@media(max-width:740px)`

Apply the rules inside this section only when this screen or device condition matches.

### 048 · `@media(prefers-reduced-motion:reduce)`

Apply the rules inside this section only when this screen or device condition matches.

### 049 · `.side-rail summary`

Style the matching screen elements: color, background, or visibility; text appearance.

### 050 · `.side-rail details[open]>summary`

Style the matching screen elements: size and spacing.

### 051 · `.shell[data-phase="battle"] #move-controls`

Style the matching screen elements: layout and placement; size and spacing.

### 052 · `.shell[data-phase="battle"] #move-controls .wide`

Style the matching screen elements: text appearance.

### 053 · `.shell[data-phase=battle] .scene-feedback`

Style the matching screen elements: layout and placement; size and spacing.

### 054 · `.shell[data-phase=battle] .scene-feedback .note`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 055 · `.shell[data-phase=battle] .scene .status`

Style the matching screen elements: layout and placement.

### 056 · `.shell[data-phase=battle][data-connection-lost=true] .scene .status`

Style the matching screen elements: layout and placement.

### 057 · `.battle-sr-only`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 058 · `.shell[data-phase=battle] .side-rail .panel-header`

Style the matching screen elements: size and spacing.

### 059 · `.shell[data-phase=battle] #battle-shortcuts`

Style the matching screen elements: layout and placement; size and spacing.

### 060 · `.shell[data-phase=battle] .shortcut-list`

Style the matching screen elements: size and spacing; text appearance.

### 061 · `.shell[data-phase=battle] .battle-actions`

Style the matching screen elements: layout and placement; size and spacing; border, shape, or shadow.

### 062 · `.shell[data-phase=battle] .battle-actions button`

Style the matching screen elements: layout and placement; size and spacing; text appearance.

### 063 · `.shell[data-phase=battle] .battle-actions button[disabled]`

Style the matching screen elements using the declarations in this block.

### 064 · `.shell[data-phase=battle] #armed-note`

Style the matching screen elements: color, background, or visibility; size and spacing; text appearance; border, shape, or shadow.

### 065 · `.shell[data-phase=battle] :is(#attack-hint,#combat-status)`

Style the matching screen elements: size and spacing; text appearance.

### 066 · `.shell[data-phase=battle] #attack-hint:empty`

Style the matching screen elements: layout and placement.

### 067 · `.shell[data-phase=battle] .other-controls`

Style the matching screen elements: size and spacing.

### 068 · `.other-controls .shortcut-list`

Style the matching screen elements: size and spacing.

### 069 · `.other-controls .control`

Style the matching screen elements: size and spacing.

### 070 · `.shell[data-phase=battle] .turn-hint`

Style the matching screen elements: size and spacing.

### 071 · `.shell[data-phase=battle] .scene-feedback`

Style the matching screen elements: layout and placement; size and spacing.

### 072 · `.move-confirmation`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 073 · `.move-confirmation button`

Style the matching screen elements: size and spacing; text appearance.

### 074 · `.move-confirmation #confirm-board-move`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 075 · `.shell[data-phase=battle] .vitals`

Style the matching screen elements: layout and placement; size and spacing.

### 076 · `.shell[data-phase=battle] .crest`

Style the matching screen elements: layout and placement.

### 077 · `.shell[data-phase=battle] .meter`

Style the matching screen elements: layout and placement; size and spacing.

### 078 · `.shell[data-phase=battle] .meter .stat`

Style the matching screen elements: layout and placement.

### 079 · `.shell[data-phase=battle] .meter .stat span:first-child`

Style the matching screen elements: layout and placement; text appearance.

### 080 · `.shell[data-phase=battle] .meter .stat span:nth-child(2)`

Style the matching screen elements: layout and placement; text appearance.

### 081 · `.shell[data-phase=battle] .meter .bar`

Style the matching screen elements: layout and placement; size and spacing.

### 082 · `#rest-hint:not(:empty)`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance.

### 083 · `#rest-hint:empty`

Style the matching screen elements: layout and placement.

### 084 · `.shell[data-phase=battle] :is(.vitals,.turn-rail,.side-rail)`

Style the matching screen elements: color, background, or visibility.

### 085 · `.shell[data-phase=battle] .scene::after`

Style the matching screen elements: border, shape, or shadow.

### 086 · `.shell[data-phase=battle] .turn-actions button, .shell[data-phase=battle] .battle-actions button`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 087 · `.shell[data-phase=battle] #arm-infusion:not(:disabled)`

Style the matching screen elements: color, background, or visibility; border, shape, or shadow.

### 088 · `.shell[data-phase=battle] :is(.turn-actions,.battle-actions) button:not(:disabled):hover`

Style the matching screen elements using the declarations in this block.

### 089 · `.turn-actions .turn-symbol,.turn-actions .shield-mark`

Style the matching screen elements: color, background, or visibility.

### 090 · `.turn-actions .shield-mark`

Style the matching screen elements: layout and placement; size and spacing.

### 091 · `.setup-periphery`

Style the matching screen elements: layout and placement.

### 092 · `.shell[data-online=true]:is([data-phase=deployment],[data-phase=countdown])`

Style the matching screen elements: layout and placement.

### 093 · `.shell[data-online=true]:is([data-phase=deployment],[data-phase=countdown]) :is(.vitals,.turn-rail,.side-rail)`

Style the matching screen elements: layout and placement.

### 094 · `.shell[data-online=true]:is([data-phase=deployment],[data-phase=countdown]) .setup-periphery`

Style the matching screen elements: color, background, or visibility; layout and placement.

### 095 · `.shell[data-online=true]:is([data-phase=deployment],[data-phase=countdown]) .scene-feedback`

Style the matching screen elements: layout and placement.

### 096 · `.shell[data-online=true]:is([data-phase=deployment],[data-phase=countdown]) .scene-feedback #battle-event`

Style the matching screen elements: layout and placement.

### 097 · `.shell[data-online=true]:is([data-phase=deployment],[data-phase=countdown])[data-connection-lost=false] .scene .status`

Style the matching screen elements: layout and placement.

### 098 · `#spawn-overlay`

Style the matching screen elements: layout and placement; size and spacing; text appearance; visual movement.

### 099 · `#spawn-prompt`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; text appearance; border, shape, or shadow.

### 100 · `#spawn-options`

Style the matching screen elements: color, background, or visibility; layout and placement; size and spacing; border, shape, or shadow.

### 101 · `#spawn-options button`

Style the matching screen elements: size and spacing; text appearance.

### 102 · `#spawn-options .spawn-ready`

Style the matching screen elements: color, background, or visibility; size and spacing; border, shape, or shadow.

### 103 · `#spawn-countdown`

Style the matching screen elements: color, background, or visibility; text appearance.


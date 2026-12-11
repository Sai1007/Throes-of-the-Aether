# battleRules.test.js README

Checks legal actions, stamina, damage and turn order. These tests verify behavior; they are not part of what the player sees.

[Open the source](../../../tests/battleRules.test.js) · [Back to Tests](../../areas/tests.md)

Search the source file for `DOC NNN` (for example, `DOC 001`). Numbers are local to this file. Inline helpers and event callbacks have numbers too.

### 001 · `player`

Provide a reusable player setup for several test cases.

### 002 · `place`

Provide a reusable place setup for several test cases.

### 003 · `setWalls`

Check the expected result or report a test failure.

### 004 · `pillar`

Support the test checks here by handling pillar.

### 005 · `ready`

Provide a reusable ready setup for several test cases.

### 006 · `act`

Send the selected action to the match rules.

### 007 · `ok`

Check the expected result or report a test failure.

### 008 · `denied`

Check the expected result or report a test failure.

### 009 · `adjacent`

Support the test checks here by handling adjacent.

### 010 · `beforeEach`

Reset the test setup before each case so cases do not affect one another.

### 011 · `now`

Support the test checks here by handling now.

### 012 · `random`

Support the test checks here by handling random.

### 013 · `Test: two Ready players start a battle; higher AGI acts first`

Verify this behavior: two Ready players start a battle; higher AGI acts first.

### 014 · `Test: real paths cannot cross opponents or walls, even if the destination is close`

Verify this behavior: real paths cannot cross opponents or walls, even if the destination is close.

### 015 · `rules.reachableTiles(board,p1).some`

Check whether the list meets the condition used here.

### 016 · `rules.reachableTiles(board,p1).some`

Check whether the list meets the condition used here.

### 017 · `rules.reachableTiles(board,p1).find`

Return the first entry that satisfies this condition.

### 018 · `rules.reachableTiles(board,p1).every`

Check whether the list meets the condition used here.

### 019 · `Test: move, then attack once; invalid and repeated moves do not spend stamina`

Verify this behavior: move, then attack once; invalid and repeated moves do not spend stamina.

### 020 · `Test: moving locks Rest without spending stamina or ending the turn`

Verify this behavior: moving locks Rest without spending stamina or ending the turn.

### 021 · `Test: resting first ends the turn and applies the bonus only next turn`

Verify this behavior: resting first ends the turn and applies the bonus only next turn.

### 022 · `Test: host turn timer expires at 30 seconds and skips no extra turn`

Verify this behavior: host turn timer expires at 30 seconds and skips no extra turn.

### 023 · `Test: sword range is one tile and the shared sight check blocks stones and corners`

Verify this behavior: sword range is one tile and the shared sight check blocks stones and corners.

### 024 · `Test: defend halves critical damage and expires at defender’s next turn`

Verify this behavior: defend halves critical damage and expires at defender’s next turn.

### 025 · `Test: Water is a damaging sword skill, not healing`

Verify this behavior: Water is a damaging sword skill, not healing.

### 026 · `Test: weapon range and ability costs cannot be bypassed, and knockout ends the match`

Verify this behavior: weapon range and ability costs cannot be bypassed, and knockout ends the match.

### 027 · `Test: render cues use accepted paths and ordered actions, never invalid attempts`

Verify this behavior: render cues use accepted paths and ordered actions, never invalid attempts.

### 028 · `cues.map`

Convert each input item into the value the surrounding code needs. Applies once per item.

### 029 · `Test: preparation countdown locks actions and preserves the full first turn`

Verify this behavior: preparation countdown locks actions and preserves the full first turn.

### 030 · `now`

Support the test checks here by handling now.

### 031 · `random`

Support the test checks here by handling random.

### 032 · `test`

Apply the small conversion or check shown here for the surrounding code.

### 033 · `Test: Staff respects three-tile range and walls; rejects without spending stamina`

Verify this behavior: Staff respects three-tile range and walls; rejects without spending stamina.

### 034 · `Test: a config-only weapon and element use the shared picker catalogs and combat math`

Verify this behavior: a config-only weapon and element use the shared picker catalogs and combat math.

### 035 · `staffFireAgainst`

Support the test checks here by handling staff fire against.

### 036 · `Test: Staff Fire drains the target only when burn ticks and 60 → 20 after three tiles`

Verify this behavior: Staff Fire drains the target only when burn ticks and 60 → 20 after three tiles.

### 037 · `Test: Water commitment before moving pays only its premium; cleanses HP and stamina burn`

Verify this behavior: Water commitment before moving pays only its premium; cleanses HP and stamina burn.

### 038 · `Test: Lethal burn and committed killing Fire Sword hit grant the acting player a double-KO win`

Verify this behavior: Lethal burn and committed killing Fire Sword hit grant the acting player a double-KO win.

### 039 · `Test: Lethal timeout burn resolves without an uncommitted attack`

Verify this behavior: Lethal timeout burn resolves without an uncommitted attack.

### 040 · `Test: Air first grants 18 once, gives +2 burn, and end-of-turn discards remaining overcap`

Verify this behavior: Air first grants 18 once, gives +2 burn, and end-of-turn discards remaining overcap.

### 041 · `Test: Air after moving grants 12 immediately and spends from the new balance`

Verify this behavior: Air after moving grants 12 immediately and spends from the new balance.

### 042 · `Test: Earth pierces half of Defend and makes three steps cost 35 on the next turn`

Verify this behavior: Earth pierces half of Defend and makes three steps cost 35 on the next turn.

### 043 · `Test: Earth pierces half of Water shield and consumes its one hit`

Verify this behavior: Earth pierces half of Water shield and consumes its one hit.

### 044 · `Test: Air adjacent pull picks the side with fewer exits; range pull steps toward caster`

Verify this behavior: Air adjacent pull picks the side with fewer exits; range pull steps toward caster.

### 045 · `Test: stat editor accepts the existing point schedule and rejects illegal stat budgets`

Verify this behavior: stat editor accepts the existing point schedule and rejects illegal stat budgets.

### 046 · `Test: host locks own stats on Ready and the selected stats alter turn order and damage`

Verify this behavior: host locks own stats on Ready and the selected stats alter turn order and damage.

### 047 · `rp`

Support the test checks here by handling rp.

### 048 · `Test: Air can hit without displacement and explains a blocked edge`

Verify this behavior: Air can hit without displacement and explains a blocked edge.

### 049 · `Test: Player name is applied with Ready; malformed or duplicate names do not lock setup`

Verify this behavior: Player name is applied with Ready; malformed or duplicate names do not lock setup.


# ADR 0001: Store the ROAS target as one constant

*In plain terms:* an architecture decision record (ADR) is a short memo explaining an important choice, so future teammates know why things are the way they are.

- **Status:** Proposed (waiting for product owner sign-off)
- **Date:** 2026-12-06
- **Related issue:** "Show the ROAS target on the ROAS card"

## Context
The 3.0x target is needed in two places: the label ("Target 3.0x") and the green/red colour decision. If it's typed in two places, someone could later change one and forget the other, and the page would contradict itself.

## Decision
Store the target once, as `ROAS_TARGET = 3.0` in `src/metrics.js`, next to a small helper `meetsTarget(roas)`. Both the label and the colour read from that one value. The helper is covered by a unit test.

## Consequences
- **Good:** changing the target later is a one-line change, and the label and colours can't disagree.
- **Good:** the rule "at or above target is a pass" is written down and tested.
- **Trade-off:** there's one target for every brand. A different target per brand would need a new decision.

## AI involvement
Proposed by Claude (AI). The product owner approves or changes it in the pull request review.

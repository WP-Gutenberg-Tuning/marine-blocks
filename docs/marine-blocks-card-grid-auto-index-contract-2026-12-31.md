# Marine Blocks Card Grid — Auto-Index Contract

Date: 2026-12-31
Status: contract clarification for implementation/docs; code behavior observed on `origin/main` after commits `c6363fd`, `fbc27db`, `30d456a`.
Scope: `marine-blocks/card-grid`, `marine-blocks/card`, editorial variant, auto-index.

## Summary

Auto-index is editorial-only and direct-child-only by design.

Only a Card that satisfies both conditions receives an auto-index number:

1. Card variant is `editorial`.
2. Card is a direct child of the Card Grid.

A non-editorial Card does not display an index and does not occupy a number in the sequence. An editorial Card wrapped in `core/group` does not display an auto-index number and does not occupy a number in the sequence.

This is not a CSS counter bug. The product risk is UX silence: the editor allows mixed cards and `core/group`, while auto-index ignores some visually similar cards. The contract must be documented and surfaced in Inspector warning copy.

## Observed code behavior

- `src/card-grid/block.json` allows direct inner blocks: `marine-blocks/card`, `core/group`.
- `src/card-grid/edit.tsx` uses `useInnerBlocksProps` with `allowedBlocks: ['marine-blocks/card', 'core/group']`.
- Inspector label is `Auto index (editorial cards)`; help text says indexes show on Editorial cards only and are derived from DOM position with no stored numbers.
- `assets/css/card-chrome.css` increments the counter only on direct editorial Card children:

```css
.skvn-card-grid--auto-index {
  counter-reset: skvn-card-index;
}

.skvn-card-grid--auto-index > .skvn-card.skvn-card--editorial {
  counter-increment: skvn-card-index;
}

.skvn-card-grid--auto-index
  > .skvn-card.skvn-card--editorial
  .skvn-card__index:not(.skvn-card__index--hidden):not(.skvn-card__index--manual)::after {
  content: counter(skvn-card-index, decimal-leading-zero);
}
```

- Plan 123 §5 already states the direct-child policy: auto-index is derived data, CSS counters at Grid level, only direct Card children are counted, marker is `aria-hidden`.
- Usage guide already notes direct `.skvn-card--editorial` children only; Card wrapped in `core/group` is not counted.

## Examples

### Mixed grid

```text
[Default Card] [Editorial Card] [Editorial Card]
   no number        01               02
```

The default Card is skipped. Editorial numbering is sequence among editorial Cards, not Grid position.

### Group-wrapped editorial Card

```text
Card Grid
├─ Editorial Card        → 01
├─ core/group
│  └─ Editorial Card     → no auto-index number
└─ Editorial Card        → 02
```

The grouped editorial Card is not a direct child, so it is outside the auto-index contract.

### Hidden/manual editorial Card

Hidden editorial Card keeps its slot in the sequence but does not display the marker. Manual label displays the manual label and does not shift later auto-index numbers, per current Stage 2 contract.

## Why this can confuse users

- The editor permits `core/group` inside Card Grid, so grouping a Card looks valid.
- Hover and equal-height rules may still affect nested Cards through descendant selectors, while auto-index uses a direct-child selector.
- A grouped editorial Card can look like a normal Grid Card but lose its number silently.
- A mixed grid can produce numbers that do not match visual Grid position.

Therefore the fix for 1.4.1 is contract visibility, not counter expansion.

## Decision for 1.4.1

Keep editorial-only, direct-child-only auto-index.

Do not expand the counter to descendant Cards in 1.4.1. Descendant counting risks counting Cards nested for unrelated layout reasons and makes sequence ownership unclear.

Do not remove `core/group` from allowed blocks in 1.4.1 without a legacy-content audit. Group may exist as fallback/migration content.

Add Inspector warning when all are true:

- Grid `autoIndex` is enabled.
- Grid contains at least one direct non-editorial Card, or at least one direct `core/group`.

Warning copy should say, in user language:

```text
Auto index numbers Editorial cards that are direct children of this grid. Non-editorial cards and cards inside a Group are skipped.
```

If implementation can detect grouped editorial Cards specifically, prefer the more precise warning:

```text
Some Editorial cards are inside a Group and will not be numbered. Move them directly into the Card Grid to include them in auto index.
```

## Alternatives rejected for 1.4.1

### Count every direct Card, display only editorial

Rejected for now because it changes sequence semantics: a default Card would silently consume a number. That may be correct for process position, but it is not the current Proof Strip/editorial contract.

### Count descendant editorial Cards

Rejected for now because nested Cards may belong to a sub-layout, not the Grid sequence. It also makes duplicate/reorder behavior harder to reason about.

### Forbid `core/group`

Rejected for now until legacy usage is audited. Removing an allowed block can strand existing content or make old layouts hard to edit.

## Documentation indexing requirement for future agents

Future documentation agents must index this contract before writing Card Grid docs, usage guides, runbooks, release notes, or Inspector help text.

Indexing requirements:

1. Add this file to the Card Grid documentation index or planning index used by the repo.
2. Cross-link it from:
   - Card Grid usage guide auto-index section.
   - Stage 2 testing runbook auto-index section.
   - Plan 123 auto-index contract section or its addendum.
   - Inspector warning implementation task, if created.
3. Use these index keywords exactly:
   - `auto-index`
   - `editorial-only`
   - `direct-child-only`
   - `core/group`
   - `mixed grid`
   - `CSS counter`
   - `Inspector warning`
4. When writing docs, state the contract before examples: editorial-only, direct-child-only, non-editorial skipped, grouped Card skipped.
5. Include both examples from this file: mixed grid and group-wrapped editorial Card.
6. Do not describe auto-index as “numbers cards by position” without qualification. Correct wording: “numbers direct Editorial cards in DOM order.”
7. Do not claim grouped Cards are supported by auto-index unless code and acceptance tests change.
8. If code later expands counting, update this contract, usage guide, runbook, and Inspector help in the same change.

## Acceptance checks

1. Four direct editorial Cards with auto-index on display `01 02 03 04` in editor and frontend.
2. Mixed grid `[default, editorial, editorial]` displays editorial numbers `01 02`; Inspector warning appears.
3. Group-wrapped editorial Card displays no auto-index number; following direct editorial Card continues sequence without counting grouped Card; Inspector warning appears.
4. Hidden direct editorial Card keeps sequence slot.
5. Manual label direct editorial Card displays manual label and does not shift later auto numbers.
6. Reorder/duplicate/remove direct editorial Cards updates numbers without stored number attributes.
7. Legacy Grid without auto-index is unchanged.
8. Documentation index contains this contract and cross-links from usage guide/runbook.

## References

- WordPress InnerBlocks / allowedBlocks: https://developer.wordpress.org/block-editor/how-to-guides/block-tutorial/nested-blocks-inner-blocks/
- MDN CSS counters: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Counter_styles/Using_counters
- Repo plan: `.context/planning/123_VER_1_4_1_CARD_GRID_STAGE_2_PLAN.md`
- Repo usage guide: `docs/guides/card-grid-usage.md`
- Repo runbook: `docs/testing/card-grid-stage-2.md`

# Marine Blocks Card Grid — Density Spec

Date: 2026-12-31
Status: user chốt direction; not implemented in this document.
Scope: `marine-blocks/card-grid` + `marine-blocks/card`

## Decision

Density owns card padding and internal rhythm at Grid level.

```text
density: compact | comfortable | spacious
```

No per-element margin picker for heading, paragraph, eyebrow, index, or buttons. Card internal spacing is a component rhythm contract, not user-edited content spacing.

## Ownership

| Concern | Owner |
|---|---|
| Card padding | Density |
| Index/eyebrow/heading/body/CTA internal gaps | Density |
| Body line-height baseline inside Card | Density |
| Distance between cards | Grid `gap` |
| Legacy card padding | `inset`, legacy only |
| User explicit spacing on an inner block | WordPress block supports on that block, wins over Density default |
| Theme typography | Theme, except Card rhythm margins |

## Presets

| Density | Card padding desktop | Card padding mobile | Index/eyebrow gap | Heading gap | Body line-height | CTA gap | Intended use |
|---|---:|---:|---:|---:|---:|---:|---|
| Compact | 16px | 14px | 6px | 6px | 1.45 | 12px | Species/product cards, many cards, narrow columns |
| Comfortable | 24px | 18px | 8px | 8px | 1.55 | 16px | Proof Strip, editorial cards, default variation |
| Spacious | 32px | 20px | 12px | 12px | 1.65 | 20px | Pricing, hero band, low-content cards |

Values are starting tokens for visual acceptance, not final brand approval.

## Token model

Grid density class sets tokens; Card chrome consumes tokens.

```css
.skvn-card-grid--density-compact {
  --skvn-card-padding: 16px;
  --skvn-card-rhythm-sm: 6px;
  --skvn-card-rhythm-md: 12px;
  --skvn-card-body-line-height: 1.45;
}

.skvn-card-grid--density-comfortable {
  --skvn-card-padding: 24px;
  --skvn-card-rhythm-sm: 8px;
  --skvn-card-rhythm-md: 16px;
  --skvn-card-body-line-height: 1.55;
}

.skvn-card-grid--density-spacious {
  --skvn-card-padding: 32px;
  --skvn-card-rhythm-sm: 12px;
  --skvn-card-rhythm-md: 20px;
  --skvn-card-body-line-height: 1.65;
}
```

Mobile padding reduction is responsive CSS under the same density class; it does not change the saved attribute.

## Internal rhythm rules

- Index margin-block-end: `--skvn-card-rhythm-sm`, except watermark/inline presets keep their position contract.
- Eyebrow margin-block-end: `--skvn-card-rhythm-sm`.
- Heading margin-block: `0 var(--skvn-card-rhythm-sm)`.
- Body paragraph margin-block: `0`.
- Buttons margin-block-start: `--skvn-card-rhythm-md`, except equal-height CTA pin uses `margin-top:auto` with minimum visual gap preserved by padding/rhythm.
- Image margin-block-end: `--skvn-card-rhythm-md` for species/product cards.
- Empty index/eyebrow markers take no space and no gap.
- Selectors must be scoped to Card direct inner blocks or editorial classes; do not reset every nested paragraph/heading in user content.
- No `!important` for rhythm defaults. Explicit block-support spacing must win.

## Inset legacy contract

- Existing grids with `inset` and no `density` keep current padding/rhythm.
- New variations write `density` explicitly.
- Inspector shows Density as primary control. Inset is legacy/advanced only, or hidden when Density is set.
- If both `density` and `inset` exist, Density wins padding; inset does not create a second padding layer.
- Migration is opt-in: choosing Density in Inspector writes density attribute; merely opening/saving an old grid must not change its spacing.

## Variation defaults

| Variation | Density default |
|---|---|
| Proof Strip | Comfortable |
| Species Cards | Compact or Comfortable after visual test with real image cards |
| Process Steps | Comfortable |
| Pricing | Spacious |
| Generic Card Grid | Comfortable for new insertion if product decision confirms; legacy absent density unchanged |

## Editor requirements

- Inspector control label: `Density`.
- Options show consequence in plain language: Compact, Comfortable, Spacious.
- Summary line includes density, e.g. `4 cards · Wide · Layout 4/2/1 · Comfortable · Light · Lift + border`.
- Changing density updates editor canvas immediately.
- Editor and frontend use same card-chrome token rules.
- Density does not add/remove cards and does not change cards-per-row.

## Accessibility and layout guardrails

- CTA/button min-height remains 44–48px even in Compact.
- Compact must not reduce text contrast or line-height below readable editorial baseline.
- Equal heights and CTA pin remain valid at every density.
- Watermark index must not overflow card or cover text at Spacious/Compact.
- Mobile padding reduction must not make card content touch viewport edge; grid gutter remains separate.

## Acceptance

1. Legacy grid without density: frontend/editor spacing unchanged after open/save.
2. New Proof Strip variation: Comfortable density, padding/rhythm match token table.
3. Switch Compact/Comfortable/Spacious: editor canvas updates immediately; frontend matches.
4. Heading/paragraph margins inside Card do not change when theme blockGap changes.
5. User-set block spacing on heading/paragraph wins over Density default.
6. Density + inset both present: Density padding wins, no double padding.
7. Equal heights + CTA pin: buttons align at bottom at all densities.
8. Empty index/eyebrow: no gap at any density, including inline preset.
9. Mobile: padding reduces per token table, no horizontal overflow, CTA touch height preserved.
10. Theme inactive: density CSS still loads with plugin card chrome; no theme dependency.

## Non-goals

- No margin picker per element.
- No free padding number input.
- No per-card density in first implementation.
- No density control for grid gap; gap remains separate.
- No silent migration of legacy inset grids.

# Heading Font Scope Repair — H1–H3 vs H4

**Date:** 2026-11-25  
**Status:** IMPLEMENTED (theme slice, `4d93e93`) — full E2E: see [094](094_HEADING_FONT_SCOPE_SLIDER_INHERIT_COMPREHENSIVE_REPAIR_PLAN.md)  
**Decision:** `docs/decisions/typography-scope-and-font-loading.md` §6  
**Related:** Planning archive `029_VER_1_3_6_TYPOGRAPHY_SCOPE_ISOLATION_PLANNING.md`, test `docs/testing/typography-scope-isolation-1.3.6.md`

---

## Context

- `theme_mod` `skvn_font_heading_scope` (`h1` | `h1-h3` | `all`) saves correctly via Customizer + Theme Design (plugin → `set_theme_mod`).
- `skvn_marine_build_font_preset_css()` in `inc/customizer.php` applies `font-family: var(--skvn-font-heading)` only to in-scope tags.
- Bug: `style.css` and `theme.json` apply heading font to all `h1–h6` and `.wp-block-heading` regardless of scope → H4 stays serif when scope is `h1-h3`.

## Goal

Single owner for scoped heading `font-family` on frontend + editor canvas. H4–H6 use `--skvn-font-body` when scope is `h1-h3` or `h1`. No change to typography layer A (palette / heading scale).

## Architecture target

```text
skvn_marine_build_font_preset_css()  ← SINGLE OWNER font-family by tag level
  ├── tokens on scope root
  ├── in-scope tags  → --skvn-font-heading
  └── out-of-scope   → --skvn-font-body (when scope !== all)

style.css / theme.json → no global h1–h6 font-family
Block opt-in (.skvn-*--font-skvn-heading, .skvn-post-hero__title) → unchanged (T1)
```

## Files allowed

| File | Change |
|------|--------|
| `wp-content/themes/skvn-marine/inc/customizer.php` | Out-of-scope helper + extended CSS builder |
| `wp-content/themes/skvn-marine/style.css` | Remove `font-family` from global heading rule |
| `wp-content/themes/skvn-marine/theme.json` | Remove `elements.heading.typography.fontFamily` |
| `docs/testing/typography-scope-isolation-1.3.6.md` | Add HS-* scope tests |

## Files forbidden

- `themes/generatepress/**`
- Milestone metadata bump (unless separate human order)

## Implementation phases

### Phase 1 — `customizer.php`

- Add `skvn_marine_out_of_scope_heading_selector( $scope, $context )` → `h4,h5,h6` for `h1-h3`; `h2–h6` for `h1`; empty for `all`.
- Extend `skvn_marine_build_font_preset_css()`: append `{font-family:var(--skvn-font-body);}` on out-of-scope selectors.
- Do not use bare `.wp-block-heading` for font-family (tag selectors are sufficient).

### Phase 2 — `style.css`

- Global rule ~98–115: keep `color`, `letter-spacing`; remove `font-family: var(--skvn-font-heading)`.
- Leave component opt-in (e.g. `.skvn-post-hero__title`) as-is.

### Phase 3 — `theme.json`

- Remove `styles.elements.heading.typography.fontFamily` (keep weight/size per level).
- Keep preset `skvn-heading` in settings for manual block typography.

### Phase 4 — Verification (human)

| ID | Expected |
|----|----------|
| HS-01 | Scope H1–H3: H1 serif, H4 body on frontend |
| HS-02 | Editor canvas H3 vs H4 matches frontend |
| HS-03 | Scope H1 only: H2 body |
| HS-04 | Scope all: H4 heading |
| HS-05 | Theme Design save scope = Customizer |
| HS-06 | Regression: wp-admin chrome unchanged |

## Human decisions (locked)

| ID | Choice |
|----|--------|
| T1 | Opt-in classes / hero title keep heading font |
| T2 | Block Inspector SKVN Heading preset unchanged |
| T3 | Customizer refresh; editor reload after save |
| T4 | No milestone bump in this task |

## Acceptance checklist

- [ ] Scope `h1-h3`: H4–H6 + Heading L4–6 → body font (frontend + editor)
- [ ] Scope `all` / `h1`: per §6 table
- [ ] No admin font leak
- [ ] `php -l` on `customizer.php`
- [ ] Human HS-01–HS-06 — agent does not claim runtime PASS

## Tension

None HIGH. Layer B font scope vs static theme defaults — resolved by single PHP owner + remove static conflicts.
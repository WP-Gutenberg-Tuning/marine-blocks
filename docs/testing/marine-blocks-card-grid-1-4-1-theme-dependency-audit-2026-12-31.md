# Marine Blocks Card Grid 1.4.1 — Theme Dependency and Fix Audit

Date: 2026-12-31
Commits audited after fetch: `c6363fd`, `fbc27db`, plus `30d456a` rebuild on origin/main.
Labels: OBSERVED = read in source; INFERRED = cascade/WordPress behavior derived; UNKNOWN = runtime not measured.

## Verdict

[OBSERVED] The largest theme dependency is not visual tokens. It is stylesheet registration: `skvn-marine-card-chrome` depends on theme handle `skvn-marine-style`. The code comment says missing dependency is skipped and style still loads. That is wrong for WordPress dependency handling: an enqueued style with unregistered dependency is dropped/warned, not safely loaded.

[INFERRED] When SKVN theme is inactive or handle name changes, Card/Card Grid chrome CSS may not load at all in frontend or editor. This breaks plugin-zip independence more severely than duplicate theme rules.

## Theme-dependent items

### 1. Card chrome stylesheet dependency — critical

[OBSERVED] `wp-content/plugins/marine-blocks/marine-blocks.php` registers:

```php
wp_register_style(
  'skvn-marine-card-chrome',
  plugins_url('assets/css/card-chrome.css', __FILE__),
  array('skvn-marine-style'),
  filemtime($card_chrome_style)
);
```

Comment claims missing dep is skipped. [INFERRED] WordPress drops dependent style when dependency is not registered. Fix must not rely on comment.

Required fix options:
- Best: remove duplicate card rules from theme, register card-chrome with no theme dependency.
- Interim: conditional dependency only if `wp_style_is('skvn-marine-style','registered')` at a hook point after theme registration; otherwise empty deps.
- Acceptance: theme inactive, theme active, editor, frontend, legacy alias.

### 2. Duplicate theme card rules — cascade dependency

[OBSERVED] Theme `wp-content/themes/skvn-marine/style.css` still contains `.skvn-card` and card-grid modifier rules, including bordered card rule. Plugin card-chrome header says theme rules remain for SKVN sites and plugin file is fallback copied from theme.

[INFERRED] Hover owner unification in `c6363fd` raised Grid hover selector to `.skvn-card-grid--hover-lift-border .skvn-card:hover` specificity (0,3,0), so theme bordered rule (0,2,0) should no longer win border/shadow. But duplicate rules remain a maintenance and order dependency for base card, equal heights, content alignment, card styles.

Required fix: one owner. Theme should not ship Marine Card/Grid chrome if plugin owns it; or plugin should declare theme as required. Current halfway state is the defect.

### 3. GeneratePress Full bleed selector — compatibility dependency

[OBSERVED] `card-chrome.css` contains `body:not(.no-sidebar) .entry-content .skvn-card-grid.alignfull` to neutralize GeneratePress descendant alignfull bleed.

[INFERRED] This is not theme independence; it is a GP compatibility layer inside plugin. It may be justified, but must be named compatibility, tested in GP classic, block theme, and non-GP classic. Selector depends on GP body/entry-content classes.

### 4. Wide width token dependency

[OBSERVED] Normal grid max-width `var(--skvn-wide-width,1200px)`; alignwide `var(--wp--style--global--wide-size, var(--skvn-wide-width,1200px))`.

[INFERRED] Wide behavior depends on theme.json wideSize or SKVN token. Fallback exists, so not fatal. Risk is inconsistent width across themes and Normal legacy capped at wide width rather than content width.

### 5. Surface/token fallback dependency

[OBSERVED] Card chrome uses `--skvn-color-*`, `--skvn-shadow-*`, `--skvn-radius-card`, `--skvn-card-*` with fallbacks in many places. Editorial index/eyebrow/heading/body use card tokens with fallback/inherit.

[INFERRED] Plugin can render without theme tokens, but visual identity changes. Token map unapproved means Light/Dark are not yet a stable design contract.

### 6. Typography dependency

[OBSERVED] Editorial eyebrow/index have plugin font-size/weight; heading color token only, body color token only. Heading size/line-height still theme H3.

[INFERRED] Narrow cards can still wrap badly under themes with large H3. Editorial variant needs heading scale token or explicit font-size/line-height contract.

## Items needing fix in c6363fd/fbc27db scope

### A. Inline empty index marker gap — bug

[OBSERVED] Inline preset marker: `display:inline-block; margin:0 .5rem 0 0`. Empty-marker display none rule excludes inline/watermark. When auto-index off and no manual label, inline marker is empty inline-block with 8px right margin.

Fix: hide empty inline marker when neither auto-index nor manual label; class-gate, not `:empty` if React text node concern remains.

### B. Hover device breakpoint mismatch

[OBSERVED] Grid tablet breakpoint is `max-width:1024px`. Legacy hover desktop starts `min-width:1024px`; tablet hover is `768–1023px`.

[INFERRED] At exactly 1024px, layout is tablet but hover device is desktop. Align boundaries: desktop `min-width:1025px` or grid tablet `max-width:1023px`, with legacy impact declared.

### C. Auto-index mixed/group semantics

[OBSERVED] Counter increments only direct editorial Card children. Group-wrapped Card is not counted; non-editorial Card does not increment.

Required decision: mixed grid sequence is editorial-only by design or bug. Group wrapper must be unsupported/warned or fully supported for layout/hover/equal-height/index. Manual/hidden sequence needs fixture proof.

### D. Tablet explicit 2 ambiguity

[OBSERVED] Tablet class suppressed at default 2 to keep legacy markup unchanged; CSS `--tablet-2` exists.

[INFERRED] Explicit user choice 2 and absent legacy/default are indistinguishable in saved markup. Acceptable only if default 2 is frozen contract; document migration risk.

### E. Editorial body selector breadth

[OBSERVED] `.skvn-card--editorial p { color: var(--skvn-card-body, inherit); }`; eyebrow exempt by higher specificity.

[INFERRED] Any paragraph InnerBlock, including user-styled nested content, receives body token unless core color support wins. Narrow selector to direct body paragraph or declare override contract.

### F. Watermark stacking/overflow

[OBSERVED] Watermark absolute, 4.5rem, opacity .12, z-index 0; siblings position relative z-index 1. Card has no overflow hidden in audited rule.

[UNKNOWN] Visual overflow/contrast/mobile not measured. Acceptance needs screenshot at desktop/tablet/mobile, long heading, dark surface.

### G. Hover proof still runtime-unknown

[OBSERVED] Code mechanism is coherent: card fallback before grid owner, grid selector later, editor data attributes mirrored in summary, motion.css hover block removed.

[UNKNOWN] Computed transform/transition/border/shadow editor vs frontend, theme inactive, reduced-motion, focus-within, devices off. Do not claim editor ≡ frontend until measured.

### H. Docs commit does not fix code risk

[OBSERVED] `fbc27db` is docs/runbooks/usage only. It can define acceptance but cannot close theme dependency or inline marker bug.

## Priority order

1. Fix card-chrome dependency registration; test theme inactive.
2. Remove duplicate theme card chrome or declare theme required; no halfway.
3. Fix inline empty marker gap.
4. Align hover/layout breakpoint boundary at 1024px.
5. Decide group wrapper and mixed auto-index semantics; add Inspector warning if unsupported.
6. Approve surface token map and editorial heading scale.
7. Run computed-style hover acceptance editor/frontend, theme on/off.
8. Keep Proof Strip variation/whole-card link out of 1.4.1 done claims until Group B code exists.

## References

- WordPress wp_register_style: https://developer.wordpress.org/reference/functions/wp_register_style/
- WordPress missing dependency warning: https://developer.wordpress.org/reference/classes/wp_styles/get_dependency_warning_message/

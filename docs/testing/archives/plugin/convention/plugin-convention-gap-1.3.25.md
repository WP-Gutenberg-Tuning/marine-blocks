# Plugin convention gap — 1.3.25 onsite test runbook

Milestone: **V1 / 1.3.25**. Plan: `.context/planning/archived/plugin/convention/092_VER_1_3_25_WP1_WP5_EXECUTION_PLAN.md`.

Preconditions: human runs plugin build + `php -l` (see plan §12). WP6 (hover marker) is out of scope here.

---

## T-W1 — WP1 alignfull reset

| Field | Value |
|---|---|
| **Status** | Chưa làm |
| **Target URL (local)** | _human điền_ |
| **Target URL (onsite)** | _human điền_ |

**Setup**

- Page with Slider, Product Collection (`contentWidth=full`), Feature Showcase (align full), Category Grid (align wide).
- Prefer environment **without** `body.skvn-full-width-canvas`, or GP-only theme with GeneratePress bleed still active.

**Steps**

1. Open frontend page; vertical scrollbar visible.
2. Inspect each block wrapper listed above.
3. Run in DevTools console on wrapper: `getComputedStyle(el).marginLeft`, `getComputedStyle(el).width`.
4. Confirm `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.

**Expected**

- `marginLeft === '0px'`.
- `width` is not `calc(100% + 80px)`.
- Collection with empty `contentWidth`: no `.alignfull`/`.alignwide` on wrapper; width behavior differs from full-width blocks.

**Pass / fail**

- PASS: all four block types meet criteria + no horizontal document overflow.
- FAIL: any wrapper still shows GP bleed.

**Evidence to report**

- Screenshots per block; console output of `getComputedStyle`; page URL.

---

## T-W2 — WP2 Accordion + Card Grid chrome

| Field | Value |
|---|---|
| **Status** | Chưa làm |
| **Target URL (plugin-only)** | _human điền_ |
| **Target URL (SKVN theme)** | _human điền_ |

**Setup**

- **A:** WordPress with plugin active; theme **not** loading `skvn-marine/style.css` (default/GP child without SKVN card rules).
- **B:** Same page with SKVN Marine theme active.

**Steps**

1. Add Accordion (exercise tone/spacing/width) and Card Grid (3 columns, mobile-2).
2. Network tab: confirm `accordion.css` / `card-chrome.css` (handles `skvn-marine-accordion`, `skvn-marine-card-chrome`).
3. Visual check borders, radius, grid columns at desktop / ≤1024px / ≤640px.

**Expected**

- **A:** Chrome visible without theme SKVN.
- **B:** No regression when theme also loads duplicate rules.

**Pass / fail**

- PASS: both environments acceptable per §5.6 plan 092.

**Evidence**

- Screenshots A vs B; network list of CSS handles.

---

## T-W3 — WP3 SelectControl fallback (A5.11)

| Field | Value |
|---|---|
| **Status** | Chưa làm |

**Cases (editor)**

1. New block: controls show block.json defaults; no block invalid state.
2. Valid saved value: unchanged after reload.
3. Invalid stored string (manual attr in code view): control shows fallback; saved attr not auto-written until user changes control.

**Blocks to spot-check:** Accordion, Card Grid, Slider, Product/Post Collection.

**Evidence**

- Short note per case; optional `selectControlValue` unit test output if added later.

---

## T-W4 — WP4 heading number + PluginDocumentSettingPanel

| Field | Value |
|---|---|
| **Status** | Chưa làm |
| **Post URL** | _human điền_ |

**Heading number (frontend)**

1. Single blog post with heading numbers enabled.
2. View source / Network: stylesheet handle `skvn-heading-number` with inline rules.
3. No `<style id="skvn-heading-number">` from `wp_head`.

**PluginDocumentSettingPanel (editor, product page)**

Run in browser console:

```js
({
  editor: typeof wp.editor?.PluginDocumentSettingPanel,
  editPost: typeof wp.editPost?.PluginDocumentSettingPanel,
  components: typeof wp.components?.PluginDocumentSettingPanel,
})
```

**Expected**

- At least one property is `"function"`.
- PDP Related / Product Design panels visible when applicable.

**Evidence**

- Console output screenshot; network row for `skvn-heading-number`.
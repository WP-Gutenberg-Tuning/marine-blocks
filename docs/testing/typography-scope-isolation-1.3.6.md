# Typography Scope Isolation — Test Plan

**Target milestone:** V1 / 1.3.6  
**Planning:** `.context/planning/archived/theme/typography/029_VER_1_3_6_TYPOGRAPHY_SCOPE_ISOLATION_PLANNING.md`  
**Decision:** `docs/decisions/typography-scope-and-font-loading.md`  
**Status:** READY — implement 029 done; chờ human verify onsite/local

---

## Preconditions

- Theme `skvn-marine` active
- Plugin `skvn-marine-blocks` active
- Customizer font preset: **Instrument Serif** (hoặc preset có Google Fonts)
- SKVN Marine → Typography: đổi Primary color sang giá trị dễ nhận biết (ví dụ `#ff0000`) để verify palette scope

---

## Test 1 — wp-admin chrome không đổi font

**URL:** `/wp-admin/` (Dashboard)

**Steps:**

1. Mở Dashboard sau khi đã save font preset + typography palette.
2. Quan sát sidebar trái, top admin bar, heading "Dashboard".

**Expected:**

- Font admin UI giữ system stack WordPress (không serif Instrument / không Barlow).
- Primary color đỏ **không** xuất hiện trên admin menu hoặc Dashboard widgets.

**Fail if:** Sidebar/menu đổi sang serif hoặc custom font preset.

**Evidence:** Screenshot Dashboard full page.

---

## Test 2 — SKVN Typography admin page không leak

**URL:** `/wp-admin/admin.php?page=skvn-marine-typography`

**Steps:**

1. Mở SKVN Marine → Typography.
2. Quan sát form labels, headings, buttons.

**Expected:**

- Standard wp-admin typography only.
- Form vẫn functional; save palette thành công.

**Evidence:** Screenshot settings page.

---

## Test 3 — Block editor canvas có SKVN font

**URL:** `/wp-admin/post.php?post={ID}&action=edit` (page hoặc post có heading)

**Steps:**

1. Mở block editor.
2. So sánh font **sidebar inspector** vs font **content canvas** (heading block H1).
3. Thêm/sửa text tiếng Việt: `Sản phẩm thủy sản xuất khẩu`.

**Expected:**

- Admin chrome (sidebar Gutenberg UI, top bar): WP default font.
- Canvas `.editor-styles-wrapper`: SKVN heading/body font per preset.
- Ký tự `ă â đ ê ô ơ ư` render đúng, không tofu/box.

**Evidence:** Screenshot editor — crop chrome vs canvas riêng.

---

## Test 4 — Frontend public

**URL:** Homepage hoặc bất kỳ public page có H1

**Steps:**

1. Mở page ở incognito/logged-out.
2. Verify heading font = preset.
3. Verify body text font.
4. Verify primary color từ Typography settings (nếu đã đổi test red → đổi lại sau test).

**Expected:**

- SKVN font preset applied.
- Palette tokens visible on buttons/links/headings.
- Vietnamese text renders correctly.

**Evidence:** Screenshot frontend hero/heading.

---

## Test HS — Heading font scope (Customizer / Theme Design)

**Planning:** `.context/planning/archived/theme/typography/091_HEADING_FONT_SCOPE_H1_H3_REPAIR_PLAN.md` (theme), [094](.context/planning/094_HEADING_FONT_SCOPE_SLIDER_INHERIT_COMPREHENSIVE_REPAIR_PLAN.md) (slider + E2E)  
**Default under test:** `skvn_font_heading_scope` = `h1-h3`, preset **Instrument Serif**

### HS-01 — H4 uses body font when scope is H1–H3

**Steps:**

1. Confirm scope **H1 – H3** (Customizer or Theme Design → Publish).
2. Open a public page with H1 and H4 (or insert Heading blocks level 1 and 4 in editor, view page).
3. DevTools → Computed `font-family` on H1 vs H4.

**Expected:**

- H1 (in scope): heading preset (e.g. Instrument Serif).
- H4 (out of scope): body stack (`system-ui` / preset body), not serif heading.

**Evidence:** Screenshot + Computed panel for both elements.

### HS-02 — Editor canvas matches frontend

**Steps:** Same content in block editor canvas vs published page.

**Expected:** H3 heading font; H4 body font in `.editor-styles-wrapper`.

**Evidence:** Crop canvas only (not admin chrome).

### HS-03 — Scope “H1 only”

**Steps:** Set scope **H1 only**, publish, check H2 on frontend/canvas.

**Expected:** H2 uses body font.

### HS-04 — Scope “H1 – H6”

**Steps:** Set scope **H1 – H6**, publish, check H4.

**Expected:** H4 uses heading font.

### HS-05 — Theme Design save

**Steps:** Change scope via plugin Theme Design, save, hard-reload editor.

**Expected:** Same as Customizer (`theme_mod` `skvn_font_heading_scope`).

### HS-06 — Regression admin chrome

**Steps:** Re-run Test 1 after scope changes.

**Expected:** wp-admin UI font unchanged.

### SL-FONT-01 — Hero Slider H1 matches theme preset (plan 094)

**Pre:** Plugin build includes slider CSS fix (no hard-coded Inter on hero headings).

**Steps:**

1. Scope **H1 – H3**, preset **Instrument Serif**.
2. Compare Computed `font-family` on H1 inside `.skvn-slider--hero` vs H1 in main content (e.g. section heading).
3. Switch preset to **Barlow**, publish, repeat.

**Expected:**

- Hero H1 and core H1 use the same computed stack (theme token / preset).
- No winning rule from `.skvn-slider--hero` forcing Inter.
- Barlow: both surfaces show Barlow, not a stuck Inter.

**Evidence:** Two Computed screenshots (hero H1 + core H1) per preset.

---

## Test 5 — Customizer font preset switch

**URL:** `/wp-admin/customize.php` → Typography (SKVN Marine)

**Steps:**

1. Switch preset: Instrument → Barlow → System.
2. Publish.
3. Re-check Test 1 (admin) and Test 4 (frontend).

**Expected:**

- Admin chrome unchanged across all presets.
- Frontend font changes per preset.
- System preset: no Google Fonts network request on frontend.

**Evidence:** Screenshot frontend per preset; optional DevTools Network filter `fonts.googleapis.com`.

---

## Pass / Fail summary

| Test | Pass | Fail | Notes |
|---|---|---|---|
| 1 — Admin Dashboard | | | |
| 2 — Typography settings | | | |
| 3 — Editor canvas | | | |
| 4 — Frontend | | | |
| 5 — Preset switch | | | |

**Overall pass:** All five tests pass.

---

## Deferred

- Login page (`/wp-login.php`) — out of scope; should remain WP default.
- WooCommerce admin product edit — same rule as Test 1 unless regression reported.
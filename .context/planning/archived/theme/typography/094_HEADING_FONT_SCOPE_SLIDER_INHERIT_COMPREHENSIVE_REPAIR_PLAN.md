# 094 — Heading font scope + Slider theme inherit — Tổng hợp & plan sửa

**Date:** 2026-11-25  
**Status:** IN PROGRESS — P1 plugin source done; **P1b theme hero shim** (customizer specificity) for prod w/ legacy plugin; evidence `docs/testing/typography-vipafood-home-font-scope-investigation.md`  
**Supersedes / extends:** [091](archived/theme/typography/091_HEADING_FONT_SCOPE_H1_H3_REPAIR_PLAN.md) (theme-only slice — đã commit `4d93e93`, chưa đủ end-to-end)  
**Contracts:** `docs/decisions/typography-scope-and-font-loading.md` §6, [044](archived/plugin/slider/044_HERO_SLIDER_CONTRAST_AND_FLICKER_REPAIR_PLAN.md) §4 (theme owns typography tokens)  
**Related tension:** `TENSIONS_OPEN` Slider Inter / 4D defer 1.4.x; PCA-08 convention audit

---

## 1. Tóm tắt điều hành

**Triệu chứng (Customizer Vipafood, preset Instrument Serif, scope H1–H3):**

| Vị trí | Mong đợi | Thực tế | Đã fix 091? |
|--------|----------|---------|-------------|
| H1 core (“Why Choose Us”) | Instrument | Instrument | Có — tag in-scope |
| H1 Hero Slider | Instrument (kế thừa theme như trước) | Inter / sans | **Không** — plugin đè |
| H4 / subtitle core | Body sans | Vẫn Instrument | **Một phần** — xem §4 |

**Kết luận một dòng:** Không phải một bug duy nhất. Có **hai owner xung đột** (theme tag scope vs plugin Hero font + block typography), và commit 091 chỉ sửa **nửa theme** nên preview trông “sai quá sai”.

---

## 2. Kiến trúc typography (tại sao phải hiểu hai lớp)

| Lớp | Admin | Storage | Delivery |
|-----|-------|---------|----------|
| **A** | SKVN Marine → Typography | `skvn_typography` | `inc/typography.php` → màu, `--skvn-h*-size/weight` |
| **B** | Customizer / Theme Design | `theme_mod`: `skvn_font_preset`, `skvn_font_heading_scope` | `inc/customizer.php` → `--skvn-font-heading/body` + **tag** `font-family` |

**Invariant (decision doc):** `skvn_font_heading_scope` chỉ giới hạn **tag** `h1…h6` nhận `var(--skvn-font-heading)`.

**Slider (plan 044):** Plugin Hero chỉ **đè màu** (carrier + `inherit`) để thắng theme `color` trên heading; **font** thuộc theme — “Theme typography fallback” tầng 4, **không** patch font trong contrast repair.

```text
  THIẾT KẾ GỐC                         HIỆN TRẠNG REPO
  ─────────────────                   ─────────────────────────────
  Theme B → font trên h1..hN            Theme B → tag scope (sau 091)
       │                                     │
       └──► Slider h1 inherit              └──► Slider: font-family Inter (plugin)
```

---

## 3. Đã làm gì trong 091 — và tại sao chưa đủ

### 3.1 Thay đổi (commit `4d93e93`)

1. `customizer.php`: in-scope tags → `--skvn-font-heading`; out-of-scope → `--skvn-font-body`.
2. `style.css`: bỏ `font-family` global trên `h1–h6` / `.wp-block-heading` (giữ color/spacing).
3. `theme.json`: bỏ `elements.heading.typography.fontFamily`.

### 3.2 Tại sao làm vậy?

| Quyết định | Tại sao |
|----------|---------|
| Một owner PHP cho tag `font-family` | `style.css` + `theme.json` trước đây gán heading font **mọi** cấp → scope Customizer vô hiệu (H4 vẫn serif). |
| Gỡ font khỏi `style.css` | Tránh hai nguồn; contract §6 bắt prefix scope + tag list từ Customizer. |
| Out-of-scope ép `body` | Tag `h4–h6` không còn rule theme cũ; cần rule tích cực vì wrapper đã là body font nhưng block/global có thể thắng. |
| Không đụng plugin | 091 scoped theme-only; slider là bug tách biệt. |

### 3.3 Tại sao vẫn lệch trên site?

- **Slider:** rule plugin **mạnh hơn** `body h1` và **không** dùng token theme → H1 hero ≠ preset.
- **H4:** scope chỉ là **tag**; preset/class block hoặc CSS còn specificity cao hơn → vẫn Instrument.
- **Rủi ro phụ:** H1–h3 core **phụ thuộc 100%** inline `skvn-font-preset`; trước đây `style.css` là lưới an toàn (xem §7 Q&A).

---

## 4. Root cause chi tiết

### 4.1 RC-A — Hero Slider không inherit theme (primary cho H1 slider)

**Artifact:**

```css
/* wp-content/plugins/skvn-marine-blocks/src/slider/style.css */
@import url("https://fonts.googleapis.com/css2?family=Inter:...");

.skvn-slider { font-family: "Inter", system-ui, sans-serif; }

.skvn-slider--hero :where(h1,…,h6).wp-block-heading {
  font-family: "Inter", system-ui, sans-serif;
  /* size/weight/shadow — đúng phạm vi plugin */
}
```

**Cascade:**

| Selector | Specificity (ước lượng) | Font |
|----------|-------------------------|------|
| `body:not(.wp-admin) h1` (Customizer) | (0,1,2) | `--skvn-font-heading` |
| `.skvn-slider--hero h1.wp-block-heading` | (0,2,1) | **Inter** → thắng |

**Tại sao đây là lỗi chứ không phải “Hero sans cố ý”:**

- Human xác nhận: **ban đầu slider inherit theme**.
- Plan 044: theme own **typography**; patch Hero chỉ **color**.
- Tension PCA-08 / 4D: `@import` + Inter trong bundle là **nợ convention**, defer 1.4.x — không phải product contract vĩnh viễn.

**Tác dụng phụ @import:** FOUC / load chậm (điều tra hero trắng H3) — tách track nhưng cùng file CSS.

### 4.2 RC-B — H4 core vẫn Instrument (primary cho subtitle)

**Khả năng (cần DevTools 1 lần để chốt):**

| # | Nguyên nhân | Tại sao scope H1–H3 không cứu |
|---|-------------|-------------------------------|
| B1 | Block Heading lưu `fontFamily: skvn-heading` / class `has-*-heading*` | Block typography **cao hơn** rule tag; scope không xóa attribute DB. |
| B2 | Trước đây `elements.heading.fontFamily` trong `theme.json` → content cũ giữ class | JSON đã sửa; **saved markup** không tự đổi. |
| B3 | 091 chưa deploy / cache Customizer | Inline không có `h4 { body }`. |
| B4 | Nhầm tag (thực ra h2/h3 + size nhỏ) | Scope vẫn in-scope → serif **đúng** setting. |

**Tại sao không “chỉ sửa Customizer thêm !important”:**

- `!important` trên tag phá block editor explicit typography và vi phạm tinh thần decision doc (explicit block thắng default).
- Đúng product: **default** H4+ = body; **override** editor vẫn được chọn Heading preset.

### 4.3 RC-C — Tương tác 091 + slider (perception “sai quá sai”)

Trước 091: theme `style.css` gán **mọi** heading → slider H1 cũng có thể là Instrument **nếu** rule theme thắng Inter (hoặc user nhớ thời chưa có Inter rule).

Sau 091: core H1 = Customizer; slider H1 = Inter — **độ tương phản tăng**, dễ hiểu nhầm 091 “làm hỏng slider” dù root cause slider có từ trước.

---

## 5. Câu hỏi “Tại sao?” — FAQ kỹ thuật & product

### Tại sao scope “H1–H3” không áp cho mọi chỗ trông giống heading?

Vì setting chỉ điều khiển **HTML tag** `h1`–`h6` trên surface `body:not(.wp-admin)` / `.editor-styles-wrapper`, không điều khiển:

- CSS component (`.skvn-post-hero__title` — opt-in marketing),
- Block attribute typography,
- Plugin preset CSS (slider Inter).

### Tại sao plan 044 sửa màu slider nhưng không sửa font?

Vì bug lúc đó là **chữ tối trên nền tối** (theme gán `color` trực tiếp lên `.wp-block-heading`). Font đã đúng khi **kế thừa theme**; không cần `font-family` trong plugin. Inter thêm sau là **lệch contract**, không phải follow-up của 044.

### Tại sao gỡ `font-family` khỏi `style.css` thay vì chỉ override `h4–h6`?

Chỉ override `h4–h6` vẫn để `h1–h6` dùng heading trong static CSS → scope `h1` / `h1-h3` **vẫn sai** trên file tĩnh. Single owner = Customizer PHP (§6). Trade-off: mất fallback static cho h1–h3 nếu inline fail (§6.2 mitigation).

### Tại sao slider phải dùng `var(--skvn-font-heading)` thay vì copy chuỗi Instrument?

Token resolve theo **preset đang chọn** (Instrument, Lora, Barlow, System). Hard-code serif/Inter làm Customizer vô nghĩa trong slider và break đổi preset.

### Tại sao hero vẫn giữ rule size/weight trong plugin?

Đó là **Hero presentation** (clamp, shadow) — thuộc component, không thuộc global type scale lớp A. Chỉ **font-family** nên về theme / token.

### Tại sao không gộp fix slider vào 091?

Boundary AGENTS: convention gap vs hero — commit revert độc lập; slider cần rebuild plugin; theme commit đã xong. 094 là track đầy đủ.

### Tại sao H4 có thể vẫn serif sau khi sửa slider?

Slider fix **không** ảnh hưởng H4 core. H4 cần track B (default block / migration nhẹ nội dung) nếu evidence B1.

### Tại sao chưa gỡ hết `@import` Inter trong cùng lượt?

Có thể gỡ trong 094-P1 nếu hero không còn reference Inter; nếu preset khác vẫn cần Inter qua theme body (Lora+Inter), `@import` trên slider bundle vẫn là duplicate. **4D** = enqueue đúng owner / bỏ import — acceptance riêng (network, LCP).

---

## 6. Plan sửa — phases

### Phase 0 — Evidence gate (human, ≤15 phút)

| ID | Việc | Output |
|----|------|--------|
| E0-1 | DevTools H1 slider: rule thắng `font-family` | Screenshot — expect `.skvn-slider--hero` + Inter |
| E0-2 | DevTools H4 subtitle: tag + classes | Screenshot — B1 vs B4 |
| E0-3 | View source: có inline `skvn-font-preset` với `h4{...skvn-font-body}` | Yes/No |

**Không code** nếu E0-3 fail do deploy — deploy theme trước.

### Phase 1 — Slider restore theme font (plugin) — P0

**Goal:** Hero heading **inherit** `--skvn-font-heading` / scope qua cascade theme, không Inter cứng.

**Files allowed:**

- `wp-content/plugins/skvn-marine-blocks/src/slider/style.css`

**Forbidden:** `themes/generatepress/**`, đổi slider-render PHP (không cần cho font)

**Proposed CSS delta (concept):**

1. **Xóa** `font-family: "Inter", …` trên `.skvn-slider--hero :where(h1,…).wp-block-heading`.
2. **Xóa** hoặc đổi `.skvn-slider { font-family: Inter }` → `inherit` hoặc bỏ property (kế thừa `body` / content).
3. **Không** set `font-family` trên hero headings — để theme Customizer tag rule + preset token thắng trong component tree.
4. **Giữ** clamp, weight, shadow, color inherit chain (044).
5. **@import` Inter:**  
   - **Option 1 (khuyến nghị 094):** gỡ `@import` nếu không còn reference Inter trong file sau bước 1–2.  
   - **Option 2 (conservative):** giữ import đến 4D — ghi debt; hero vẫn đúng font nhưng vẫn tải Inter thừa.

**Tại sao không dùng `font-family: var(--skvn-font-heading)` trên hero?**

- Có thể dùng **nếu** cần thắng specificity tương đương mà không hard-code tên font — vẫn respect token.
- **Inherit/tag** đơn giản hơn nếu sau P1 không còn rule plugin đè — khớp “ban đầu inherit theme”.
- Nếu QA thấy carousel preset non-hero cần UI stack riêng → scoped **không** hero, không global `.skvn-slider`.

**Specificity check sau P1:**

- Không còn plugin rule `font-family` trên `h1.wp-block-heading` trong hero.
- Customizer `body h1` hoặc kế thừa từ parent có token → Instrument.

**Build:** Human chạy plugin build (AGENTS).

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

### Phase 2 — Theme scope hardening (optional, P1)

Chỉ khi E0-2 = B1 xác nhận.

**Goal:** Default core Heading level 4–6 trong **editor** không auto gán SKVN Heading preset cho nội dung mới.

**Files (tối đa 2–3):**

- `theme.json` — đảm bảo `elements.h4`–`h6` không kéo heading font (đã bỏ `elements.heading.fontFamily` ở 091).
- Có thể cần **không** sửa DB; document “re-save block” hoặc bulk edit ngoài scope V1.

**Tại sao không ép scope bằng `!important` trên `h4`?**

- Phá explicit editor choice; product English-first blocks thường cho phép override.

**Nội dung đã lưu:** Runbook “Clear typography preset on Heading level ≥4” — human marketing, không auto migration script trừ lệnh.

### Phase 3 — Fallback an toàn theme (optional, P2)

**Vấn đề:** 091 bỏ static `font-family` trên h1–h3.

**Option 3α (khuyến nghị nhẹ):** Trong `skvn_marine_build_font_preset_css` giữ như hiện tại — đủ nếu enqueue ổn.

**Option 3β:** Khôi phục `style.css` **chỉ** `h1,h2,h3 { font-family: var(--skvn-font-heading) }` làm fallback khi `scope >= h1-h3` — **không làm được tĩnh** khi scope `h1` only → **reject** unless PHP-only duplicate (không cần).

**Tại sao không revert 091?**

- Revert làm H4 lại sai scope. P1 slider + B1 content là đủ cho symptôm chính.

### Phase 4 — Verification & docs

| ID | Test | Pass |
|----|------|------|
| HS-01 | Scope H1–H3, H1 core vs H1 hero | Cùng computed font (Instrument) |
| HS-02 | H4 default block (no preset class) | Body font |
| HS-03–HS-06 | `docs/testing/typography-scope-isolation-1.3.6.md` | Như đã có |
| SL-FONT-01 | Hero slider, đổi preset Barlow | Hero H1 đổi theo preset, không cố định Inter |

Cập nhật:

- `docs/testing/typography-scope-isolation-1.3.6.md` — thêm SL-FONT-01.
- Pointer từ [091](archived/theme/typography/091_HEADING_FONT_SCOPE_H1_H3_REPAIR_PLAN.md) → 094 “full repair”.

---

## 7. Acceptance checklist (toàn plan 094)

- [ ] H1 Hero = cùng font với H1 core tại mọi preset Customizer
- [ ] Scope H1–H3: tag H4 without block override = body font
- [ ] Scope all: H4 = heading font
- [ ] Không regression Hero contrast (color inherit 044)
- [ ] wp-admin chrome không đổi font
- [ ] Plugin build + PHP lint pass (human)
- [ ] Không edit GeneratePress
- [ ] Commit tách: P1 plugin `feature patch:` slider font; theme chỉ nếu P2

---

## 8. Tension & milestone

| Item | Ghi chú |
|------|---------|
| Milestone | Không bump trừ lệnh human; có thể ship như patch nhỏ trên branch 1.3.25 hoặc hotfix |
| TENSION Inter / 4D | P1 gỡ Inter hero + import = bước đầu 4D; tension update khi PASS |
| MB-06 / A9 | Plugin zip vẫn hiển thị đúng hero **không** phụ thuộc theme SKVN — **suy luận:** hero font dùng **CSS variables** theme inject; plugin-only site cần default token trong `style.css` `:root` (đã có) — QA “plugin only” nếu human yêu cầu |
| 091 commit | Giữ; 094 bổ sung plugin, không revert theme scope |

---

## 9. Task format (handoff implement)

## Context
094 — H1 slider Inter đè theme; H4 scope incomplete; 091 done theme-only.

## Goal
Restore slider Hero font inherit + verify tag scope; document block override behavior.

## Files allowed to change
- `wp-content/plugins/skvn-marine-blocks/src/slider/style.css` (P1)
- `docs/testing/typography-scope-isolation-1.3.6.md` (P4)
- Optional: `theme.json` (P2)

## Files forbidden
- `themes/generatepress/**`
- `modules/slider-render/*` unless evidence requires

## Acceptance
See §7.

## Tensions
Slider Inter 4D; block preset vs scope — LOW unless human wants migration.

---

## 10. Thứ tự khuyến nghị human

1. Chạy **Phase 0** (2 screenshot) → chốt B1 hay không.  
2. Approve **Phase 1** implement + commit plugin riêng.  
3. Re-test Customizer screenshot giống ban đầu.  
4. Nếu H4 vẫn serif → **Phase 2** content/editor default, không đổn slider nữa.

**Default nếu không quyết:** Chỉ P1 (slider inherit) — conservative, khớp human “ban đầu inherit theme”.
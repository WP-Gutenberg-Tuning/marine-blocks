# Plan — Card Grid Density (compact / comfortable / spacious)

Ngày: 2026-12-31
Milestone: 1.4.1 (scope addition Card Grid — human chốt direction qua `docs/testing/marine-blocks-card-grid-density-spec-2026-12-31.md`)
Loại: Execution plan — CHƯA code, chờ duyệt.
Nguồn: density spec (user chốt) + 2 quyết human 2026-12-31: **(D1) Grid mới chèn default Comfortable**; **(D2) Inset giữ, disable khi có Density**.
Liên quan: plan 123/127/128/129, audit 2026-12-31, heading scale handoff.

## 1. Mục tiêu

Density ở **Grid level** sở hữu card padding + internal rhythm (index/eyebrow/heading/body/CTA gaps, body line-height). Không có margin picker per element. `gap` (khoảng cách giữa card) vẫn là control riêng — density không đụng.

```text
Density
  [ Compact ] [ Comfortable ] [ Spacious ]
```

## 2. Data model — `src/card-grid/block.json`

```json
"density": { "type": "string", "default": "" }
```

- Absent-safe: `''`/absent = legacy behavior (padding 1.25rem base / 24px surface, rhythm từ theme/core), **không churn markup** khi re-save.
- Class chỉ emit khi set: `skvn-card-grid--density-{compact|comfortable|spacious}`; unknown normalize về `''`.
- **D1:** hai variation hiện có (`wide` isDefault, `narrow`) thêm `"density": "comfortable"` vào `attributes` → mọi grid mới chèn có Comfortable; grid cũ không đổi.
- `inset` giữ nguyên schema — Density set thì **override** padding (D2).

## 3. Inspector — `src/card-grid/edit.tsx`

1. Type + `normalizeDensity()` (compact/comfortable/spacious, còn lại `''`).
2. **SelectControl `Density`** trong panel Layout, đặt **ngay sau Summary** (primary control theo spec). Options: Compact / Comfortable / Spacious. Help: "Card padding and internal rhythm. Grid gap stays separate."
3. **Summary line** thêm density khi set: `Wide · Desktop 4 · Mobile 1 · Comfortable`.
4. **Inset** (D2): giữ visible; khi `density` set → `disabled: true` trên SelectControl + help "Density overrides padding. Remove Density to use Inset." Khi không density → bình thường.
5. Canvas cập nhật ngay (automatic — class đổi qua attributes).

## 4. CSS — `assets/css/card-chrome.css`

### 4.1 Token blocks (đặt SAU surface token blocks — density thắng surface khi cả hai set)

```css
.skvn-card-grid--density-compact {
	--skvn-card-padding: 16px;
	--skvn-card-padding-mobile: 14px;
	--skvn-card-rhythm-sm: 6px;
	--skvn-card-rhythm-md: 12px;
	--skvn-card-body-line-height: 1.45;
}
/* comfortable: 24px/18px, 8px, 16px, 1.55 */
/* spacious:   32px/20px, 12px, 20px, 1.65 */
```

Lưu ý: surface token blocks hiện set `--skvn-card-*` màu (không set padding token) — không xung đột; padding surface là hard-coded 24px trong `:where(surface) .skvn-card`. Density rule cụ thể (0,2,0) thắng surface `:where` (0,1,0) — không cần đổi surface rule.

### 4.2 Padding (gated theo density class)

```css
.skvn-card-grid--density-compact .skvn-card,
.skvn-card-grid--density-comfortable .skvn-card,
.skvn-card-grid--density-spacious .skvn-card {
	padding: var(--skvn-card-padding);
}

@media (max-width: 640px) {
	.skvn-card-grid--density-compact .skvn-card,
	.skvn-card-grid--density-comfortable .skvn-card,
	.skvn-card-grid--density-spacious .skvn-card {
		padding: var(--skvn-card-padding-mobile);
	}
}
```

Không đụng base `.skvn-card { padding: 1.25rem }` và surface `:where(...) { padding: 24px }` + MQ 20px/18px — khi density absent chúng giữ nguyên (legacy).

### 4.3 Internal rhythm (gated; selector hẹp, không reset mọi nested heading/p)

Ba density class gộp một selector group mỗi rule (gọi `D*`):

| Rule | Selector | Đặt giá trị |
|---|---|---|
| Index gap | `D* .skvn-card--editorial:not(.skvn-card--index-inline):not(.skvn-card--index-watermark) .skvn-card__index` | `margin-block: 0 var(--skvn-card-rhythm-sm)` |
| Eyebrow gap | `D* .skvn-card--editorial .skvn-card__eyebrow` | `margin-block: 0 var(--skvn-card-rhythm-sm)` |
| Heading gap | `D* .skvn-card > .wp-block-heading` + editor path `D* .skvn-card > .block-editor-inner-blocks > .block-editor-block-list__layout > .wp-block-heading` | `margin-block: 0 var(--skvn-card-rhythm-sm)` |
| Body gap + line-height | `D* .skvn-card > p` + editor path (tương tự) | `margin-block: 0; line-height: var(--skvn-card-body-line-height)` |
| CTA gap | `D* .skvn-card > .wp-block-buttons` + editor path | `margin-block-start: var(--skvn-card-rhythm-md)` |
| Image gap | `D* .skvn-card.skvn-card--image-full-bleed > .wp-block-image:first-child`, `...--image-inset > ...` | xem 4.4 |

Watermark/inline index giữ position contract (excluded qua `:not`); hidden/manual index marker rules không đổi; eyebrow rỗng không render (đã có).

### 4.4 Image full-bleed — đụng negative margin theo padding

Hiện tại `margin: -1.25rem -1.25rem 1rem` hard-code theo padding 1.25rem legacy. Density đổi padding (16/24/32) → negative margin phải theo token:

```css
/* full-bleed (density-gated) */
margin-block-start: calc(var(--skvn-card-padding) * -1);
margin-inline: calc(var(--skvn-card-padding) * -1);
margin-block-end: var(--skvn-card-rhythm-md);
```
/* image-inset: `margin-block: 0 var(--skvn-card-rhythm-md)` (top margin hiện 0, giữ) */

Radius góc ảnh giữ như hiện (var(--skvn-radius-card)). Không đụng aspect-ratio.

### 4.5 CTA pin interplay

Equal-heights pin rule `.skvn-card-grid--equal-heights .skvn-card.skvn-card--editorial > .wp-block-buttons:last-child { margin-top: auto }` specificity (0,4,0) > density CTA rule (0,3,0) → pin thắng tự nhiên (spec: "margin-top:auto with minimum visual gap preserved by padding/rhythm"). Không cần thêm rule.

### 4.6 Không `!important`; user block-support spacing thắng

Density chỉ set qua class rule — inline style từ core spacing/typography support của user trên heading/paragraph/button thắng. Body `line-height` cũng vậy.

## 5. Nhóm B tie-in

Proof Strip variation (Nhóm B, chưa code) khi làm sẽ ghi đè: `density: 'comfortable'` trong variation attributes (spec variation defaults). Ghi vào plan 123 §6 khi làm Nhóm B.

## 6. Files cần sửa

| File | Thay đổi |
|---|---|
| `src/card-grid/block.json` | + `density` (string, default `""`); 2 variations + `density: "comfortable"` |
| `src/card-grid/edit.tsx` | type + normalize + SelectControl Density (sau Summary) + Summary line + Inset disable/help |
| `src/card-grid/save.tsx` | type + normalize + class `--density-*` (chỉ khi set), đồng bộ edit |
| `assets/css/card-chrome.css` | 3 token blocks (sau surface) + padding desktop/mobile + 6 rhythm rules (dual-path editor) |
| `docs/testing/card-grid-stage-2.md` | + section A9 Density (DENSITY-01..10) |
| `docs/guides/card-grid-usage.md` | §1.2 + Density row + inset legacy note |

Không sửa: `card/*`, `motion.css`, PHP handles, identity, GeneratePress, theme style.css.

## 7. Acceptance (map từ spec — DENSITY-01..10)

| ID | Kiểm tra |
|---|---|
| DENSITY-01 | Grid cũ không density: frontend/editor spacing không đổi sau open/save |
| DENSITY-02 | Grid mới chèn = Comfortable: padding 24px/18px mobile, rhythm 8/16, line-height 1.55 |
| DENSITY-03 | Đổi Compact/Comfortable/Spacious: canvas cập nhật ngay; frontend khớp |
| DENSITY-04 | Heading/paragraph margins trong card KHÔNG đổi khi theme blockGap đổi |
| DENSITY-05 | User set spacing trên heading/paragraph block → thắng density default |
| DENSITY-06 | Density + inset cùng set: density padding thắng, không double padding; Inset disabled trong Inspector |
| DENSITY-07 | Equal heights + CTA pin: buttons đáy ở mọi density |
| DENSITY-08 | Empty index/eyebrow: không gap ở mọi density, kể cả inline preset |
| DENSITY-09 | Mobile: padding per token (14/18/20), không tràn ngang, CTA touch height ≥44px |
| DENSITY-10 | Theme inactive: density CSS vẫn load với card chrome (không theme dependency) |

## 8. Thứ tự thực hiện

1. block.json (attr + variations) → edit.tsx → save.tsx.
2. CSS token blocks + padding + rhythm rules (dual-path) + image negative margin.
3. Runbook A9 + usage guide.
4. Build + lint (human) — gộp lượt build cuối; onsite verify DENSITY-01..10.

## 9. Out of scope (theo spec)

- Margin picker per element / free padding input.
- Per-card density (lần đầu chỉ grid-level).
- Density điều khiển grid gap.
- Silent migration legacy inset (chỉ opt-in).
- Density variants riêng cho Species/Process/Pricing variation (chưa tồn tại — gặp khi làm Nhóm B).

## Implementation log 2026-12-31

- `src/card-grid/block.json`: +`density` (string, default `""`); 2 variations thêm `density: "comfortable"` (D1 — grid mới Comfortable, legacy absent-safe).
- `src/card-grid/edit.tsx` + `save.tsx`: type + `normalizeDensity()` + class `skvn-card-grid--density-{value}` chỉ khi set; Inspector SelectControl `Density` ngay sau Summary + Summary line thêm `· {Label}` (D1); Inset disabled + help khi density set (D2). `getCardGridClassName` đồng bộ edit/save.
- `assets/css/card-chrome.css` (cuối file, sau surface/hover): 3 token blocks (padding, padding-mobile, rhythm-sm, rhythm-md, body-line-height) + padding desktop/mobile gated + rhythm rules (heading/body+line-height/buttons dual-path editor, eyebrow, index trừ watermark/inline) + image full-bleed negative margin theo `calc(var(--skvn-card-padding) * -1)` + image-inset rhythm.
- Phát hiện khi code: rule body `> p` khớp cả eyebrow `<p>` trên frontend → thêm `:not(.skvn-card__eyebrow)` để eyebrow giữ rhythm riêng, không nhận body line-height.
- Runbook: `docs/testing/card-grid-stage-2.md` + A9 (DENSITY-01..10 + 2 checks phát sinh); usage guide §1.1 Density row + token table.
- Chưa chạy build/lint; human chạy theo workflow. Acceptance DENSITY-* Chưa làm cho tới khi onsite evidence.
- Nhóm B tie-in: Proof Strip variation (khi code) sẽ ghi đè `density: 'comfortable'` trong variation attributes.

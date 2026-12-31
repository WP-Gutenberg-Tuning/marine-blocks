# Plan — Editorial Index Style Presets (CSS preset nhỏ — phương án 2)

Ngày: 2026-12-30
Milestone: 1.4.1 — scope addition trong workstream Card Grid Stage 2 Nhóm A (chờ human duyệt plan này, CHƯA code)
Nguồn: câu hỏi human 2026-12-30 về vị trí/style của auto-index; plan 123 §3 gốc loại `indexStyle` khỏi Stage 2 — **plan này ghi nhận lật scope đó với sự chấp thuận của human**.
Liên quan: review 127 (R1–R4-B, R6), plan 128 (hover owner), runbook `docs/testing/card-grid-stage-2.md`.

## 1. Mục tiêu

Cho **Editorial Card** 3 biến thể hiển thị index (auto số CSS counter hoặc manual label) qua **dropdown preset duy nhất** — không picker màu, không slider size:

```text
Index style
  [ Above heading ]  [ Watermark corner ]  [ Inline with eyebrow ]
```

- Mỗi preset là một bộ position/size/opacity/margin cố định, duyệt design một lần theo plan này.
- Màu sắc **không** cấu hình qua UI — vẫn theo token `--skvn-card-index` (đổi theo Surface Light/Dark, chốt khi token map duyệt).
- Preset áp cho cả auto-index lẫn manual `indexLabel` (cùng một marker element).

## 2. Data model — absent-safe

`src/card/block.json` thêm:

```json
"indexStyle": { "type": "string", "default": "" }
```

- `''`/absent = **Above heading** (hành vi hiện tại) — grid/card cũ không bị đổi khi re-save.
- Class chỉ render khi **khác mặc định**: `skvn-card--index-watermark`, `skvn-card--index-inline`. Mặc định không thêm class (cùng triết lý R4-B: giữ legacy markup byte-identical).
- Unknown value → normalize về `''` (không render class lạ).
- KHÔNG thêm picker/kích thước — chỉ 3 enum cố định.

## 3. Ba preset — đặc tả design (chờ duyệt)

Marker element hiện tại: `<span aria-hidden="true" class="skvn-card__index">` render trước eyebrow + heading (block flow). CSS base hiện tại: `display:block; font-size:2.25rem; font-weight:900; line-height:1; margin-block:0 0.75rem; color: var(--skvn-card-index)`.

### IDX-P1 — `above` (default, giữ nguyên hiện tại)

| Thuộc tính | Giá trị |
|---|---|
| Vị trí | Block đầu tiên, trên eyebrow + heading |
| Size | 2.25rem, weight 900, line-height 1 |
| Màu | `var(--skvn-card-index)` full opacity |
| Margin | `0 0 0.75rem` |

Không đổi gì so với Nhóm A đã code. Không render class.

### IDX-P2 — `watermark` (corner watermark — pattern `process-step` hiện có)

Số lớn, mờ, góc trên-phải, **nằm sau** nội dung (decorative không cản đọc):

| Thuộc tính | Giá trị |
|---|---|
| Vị trí | `position:absolute; inset-block-start:0.15rem; inset-inline-end:1rem` (giống `skvn-card__step-number`) |
| Size | 4.5rem, weight 900, line-height 1 |
| Màu | `var(--skvn-card-index)` + `opacity: 0.12` |
| Z-index | 0; mọi con khác của card `position:relative; z-index:1` (pattern process-step dòng 195–198, scoped `.skvn-card--editorial`) |
| Margin | 0 |
| Card yêu cầu | `.skvn-card--editorial` + modifier cần `position: relative` |
| Mobile (≤640px) | thu xuống 3.25rem để không đè heading |

Selector sketch:

```css
.skvn-card.skvn-card--editorial.skvn-card--index-watermark {
	position: relative;
}
.skvn-card.skvn-card--editorial.skvn-card--index-watermark .skvn-card__index {
	inset-block-start: 0.15rem;
	inset-inline-end: 1rem;
	font-size: 4.5rem;
	margin: 0;
	opacity: 0.12;
	pointer-events: none;
	position: absolute;
}
.skvn-card.skvn-card--editorial.skvn-card--index-watermark > *:not(.skvn-card__index) {
	position: relative;
	z-index: 1;
}
@media (max-width: 640px) {
	.skvn-card.skvn-card--editorial.skvn-card--index-watermark .skvn-card__index {
		font-size: 3.25rem;
	}
}
```

### IDX-P3 — `inline` (số đứng cạnh eyebrow)

Số nhỏ, cùng dòng với eyebrow (khi eyebrow có); khi không có eyebrow thì số đứng một dòng ngắn trên heading:

| Thuộc tính | Giá trị |
|---|---|
| Vị trí | `display:inline-block`, cùng dòng với `.skvn-card__eyebrow` (cũng `inline-block`) |
| Size | 0.8125rem, weight 900 — khớp cỡ eyebrow |
| Màu | `var(--skvn-card-index)` full |
| Kết dòng | Sau số có ký tự phân cách bằng CSS `::before` của eyebrow? **Không** — dùng margin: số `margin-inline-end: 0.5rem`; eyebrow giữ margin hiện có (điều chỉnh thành `margin-block:0`) |
| Giới hạn | Nếu eyebrow dài quá 1 dòng, số vẫn ở đầu dòng đầu (inline flow tự nhiên) |

Selector sketch:

```css
.skvn-card.skvn-card--editorial.skvn-card--index-inline .skvn-card__index {
	display: inline-block;
	font-size: 0.8125rem;
	margin: 0 0.5rem 0 0;
	vertical-align: baseline;
}
.skvn-card.skvn-card--editorial.skvn-card--index-inline .skvn-card__eyebrow {
	display: inline-block;
	margin-block: 0;
	vertical-align: baseline;
}
/* Eyebrow không có — số tự đứng một dòng (inline-block + heading block phía sau). */
```

**Trade-off đã cân nhắc, bỏ ý tưởng:** số to nằm cùng dòng heading (heading wrap lệch baseline, khó kiểm soát cross-theme) — thay bằng số nhỏ cạnh eyebrow, an toàn hơn.

## 4. Inspector UI

Trong panel **Editorial** hiện có (chỉ hiện khi `variant === 'editorial'`), dưới "Show index":

```text
Index style
  [ Above heading ▾ ]   ← SelectControl, 3 options
```

- Labels: `Above heading` / `Watermark corner` / `Inline with eyebrow`.
- Help text ngắn: "Position of the card number. Colors follow the surface preset."
- Unknown/absent → hiển thị `Above heading`.
- Không thêm control màu/size/opacity.

## 5. Class contract

```html
<!-- default: KHÔNG có class modifier (markup churn = 0) -->
<span aria-hidden="true" class="skvn-card__index">01</span>

<!-- watermark -->
<span aria-hidden="true" class="skvn-card__index skvn-card--index-…">…</span>
<!-- modifier nằm trên CARD, không trên marker: -->
<div class="skvn-card skvn-card--editorial skvn-card--index-watermark">…
	<span aria-hidden="true" class="skvn-card__index">…</span>
```

- Modifier đặt trên **card element** (qua `getCardClassName`), không trên marker — vì watermark cần style card (position/z-index các con).
- `showIndex === false` (hidden) ưu tiên cao hơn style: `--hidden` vẫn `display:none` ở mọi preset (rule `--hidden` giữ, không bị preset override — kiểm thứ tự rule khi code).
- Auto counter `::after` kế thừa style preset tự nhiên (cùng marker element).

## 6. Files cần sửa

| File | Thay đổi |
|---|---|
| `src/card/block.json` | + `indexStyle` (string, default `""`) |
| `src/card/edit.tsx` | + SelectControl "Index style" trong panel Editorial; normalize unknown; thêm vào type |
| `src/card/save.tsx` | + `indexStyle` vào type + `getCardClassName` emit modifier (chỉ khi ≠ default) |
| `assets/css/card-chrome.css` | + 2 preset block (watermark, inline) + mobile rule; đặt cạnh block editorial hiện có |
| `docs/testing/card-grid-stage-2.md` | + section verify IDX-* |

Không sửa: grid files (index style là card-level), `motion.css`, PHP handles, identity.

## 7. Tương tác với các phần khác

| Phần | Tác động |
|---|---|
| Auto-index CSS counter | Không đổi — counter vẫn trên `.skvn-card__index:where(...)::after`; preset chỉ đổi hình thức marker |
| `showIndex = false` | `--hidden` display:none thắng mọi preset (kiểm order) |
| Manual `indexLabel` | Hiển thị theo preset (literal trong marker) |
| Surface Light/Dark | Màu index vẫn theo token — không đổi |
| R4-B (suppress `--tablet-2`) | Cùng triết lý absent-safe; làm chung một đợt code nếu duyệt |
| Editor canvas | Preset preview được trong editor (card-chrome load editor; class qua useBlockProps) |
| Whole-card link D8 (Nhóm B) | Không đụng — marker `aria-hidden` + `pointer-events:none` ở watermark |

## 8. Acceptance (mới — IDX-*)

| ID | Kiểm tra | Evidence |
|---|---|---|
| IDX-01 | Preset `above` = hiện trạng, không có class modifier trong markup | Serialized markup before/after |
| IDX-02 | `watermark`: số góc phải-trên, opacity thấp, **đè sau** nội dung (heading/copy đọc bình thường), không tràn card, mobile thu 3.25rem | Screenshot desktop + mobile + computed |
| IDX-03 | `inline`: số + eyebrow cùng dòng; không eyebrow → số một dòng trên heading | Screenshot 2 case |
| IDX-04 | Đổi preset không xóa/viết lại nội dung card; Undo/Redo sạch | Editor thao tác + tree snapshot |
| IDX-05 | Auto counter (01, 02…) đúng theo preset; manual label cũng theo preset | DOM + computed |
| IDX-06 | `showIndex=false` thắng mọi preset (marker ẩn nhưng giữ sequence) | Computed + DOM |
| IDX-07 | Unknown value normalize về default, không class lạ | Fixture markup |
| IDX-08 | Legacy card (non-editorial) không bị ảnh hưởng; absent-safe re-save | Before/after fixtures |
| IDX-09 | Editor preview ≡ frontend cho cả 3 preset | 2 surfaces screenshot |

## 9. Thứ tự thực hiện (sau khi duyệt)

1. **Gộp một đợt code với R1, R2, R3, R4-B, R6** (đã duyệt/chờ duyệt cùng review 127) — chung files `card/{block.json,edit.tsx,save.tsx}` + CSS, tránh build rời rạc.
2. Thêm `indexStyle` attr + normalize + Inspector select.
3. Thêm CSS 2 preset + mobile rule; kiểm order `--hidden` vs preset.
4. Cập nhật runbook stage-2 (section IDX).
5. Build + lint (human chạy) — gộp một lượt cuối với toàn bộ đợt hôm nay.
6. Onsite verify theo runbook.

## 10. Out of scope

- Color/size/opacity picker cho index (chỉ 3 preset).
- Preset riêng cho step-number legacy (`process-step`) — không đụng.
- Index style ở card non-editorial.
- Token map surface (đang treo riêng — màu index vẫn chờ token map duyệt).

## Implementation log 2026-12-30

- `src/card/block.json`: +`indexStyle` (string, default `""`).
- `src/card/edit.tsx` + `save.tsx`: type + `normalizeIndexStyle()` (watermark/inline, còn lại `''`); `getCardClassName` emit `skvn-card--index-{watermark|inline}` **chỉ khi ≠ default** (markup churn 0 cho default/legacy); marker thêm class `skvn-card__index--manual` khi `indexLabel` non-empty (R3 class gate).
- `src/card/edit.tsx`: SelectControl "Index style" (Above heading / Watermark corner / Inline with eyebrow) trong panel Editorial; R2 — eyebrow chuyển sang canvas `PlainText` (placeholder "Eyebrow", Enter preventDefault theo D3, Inspector TextControl bỏ); R1 — template theo variant (`EDITORIAL_TEMPLATE` heading+paragraph cho editorial, template chung giữ cho variant khác).
- `assets/css/card-chrome.css`: R3 — empty-marker rules đổi `:empty` → class gate `:not(--manual):not(--hidden)`, scope chỉ preset `above` (watermark absolute, inline zero-width); counter rule đổi sang `:not(--manual)::after`, bỏ rule `:not(:empty)::after`; R6 — comment ghi chú eyebrow exempt qua specificity; + preset watermark (4.5rem/0.12 góc phải-trên, z-index pattern process-step, mobile 3.25rem) + preset inline (0.8125rem inline-block với eyebrow) + MQ 640px.
- Runbook: `docs/testing/card-grid-stage-2.md` + section A6 (IDX-01–09).
- Chưa chạy build/lint; human chạy theo workflow. Acceptance IDX-* Chưa làm cho tới khi onsite evidence.
- Lưu ý specificity đã kiểm khi code: preset marker rules có `:not(--hidden)` nên `--hidden` (display:none) thắng mọi preset; inline rule (0,4,0) set display chỉ khớp non-hidden.

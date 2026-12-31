# Plan — Card Grid Stage 2 Nhóm A: Code Review Findings (chưa sửa)

Ngày: 2026-12-30
Loại: Review findings — **chưa sửa code**, chờ human duyệt từng điểm.
Đối tượng review: source Nhóm A vừa implement (plan 123 + addendum 2026-12-30).
Files reviewed: `src/card-grid/{block.json,edit.tsx,save.tsx}`, `src/card/{block.json,edit.tsx,save.tsx}`, `assets/css/card-chrome.css`.

---

## 1. Tóm tắt

Nhóm A chạy được về logic chính, nhưng có **2 điểm lệch plan đã duyệt** (R1 template, R2 eyebrow canvas) và **1 điểm rủi ro runtime thật** (R3 `:empty` auto-index). Còn lại là điểm chốt behavior và điểm nhỏ.

| # | Mức | Loại | Quyết định |
|---|---|---|---|
| R1 | HIGH | Lệch plan 123 §4 (template editorial) | **Đã code 2026-12-30** — `EDITORIAL_TEMPLATE` heading+paragraph theo variant |
| R2 | HIGH | Lệch plan 123 D3 (eyebrow chỉ ở Inspector, không phải canvas) | **Đã code 2026-12-30** — eyebrow canvas `PlainText`, Inspector field bỏ (human "R2 ok") |
| R3 | HIGH | Rủi ro runtime: auto-index phụ thuộc CSS `:empty` | **Đã code 2026-12-30** — class gate `--manual`, bỏ phụ thuộc `:empty` (human duyệt sau giải thích) |
| R4 | MEDIUM | Legacy re-save phát thêm class `--tablet-2` (markup churn) | **B — đã code 2026-12-30**: suppress class khi = 2 (human 2026-12-30) |
| R5 | LOW | Editorial vẫn thấy option Motion `Hover lift` (D1 nói không dùng) | **Resolve bằng Option C hover-owner unification — plan 128, đã code source (human duyệt C 2026-12-30)** |
| R6 | LOW | `.skvn-card--editorial p` tô màu cả eyebrow-p nếu class rule đổi / màu mọi paragraph | **Đã code 2026-12-30** — comment ghi chú eyebrow exempt (khuyến nghị comment-only được chấp nhận ngầm trong batch) |
| R7 | LOW (mới) | Human yêu cầu cấu hình vị trí/style index | **Plan 129 — CSS preset nhỏ (3 preset: above/watermark/inline), đã code 2026-12-30 theo plan duyệt** |

## 2. Chi tiết từng điểm

### R1 — HIGH: Editorial template vẫn là template chung (image + heading + paragraph + buttons)

- **Hiện trạng:** `src/card/edit.tsx:38–43` — `TEMPLATE` duy nhất gồm `core/image`, heading, paragraph, `core/buttons`. Card editorial mới chèn nhận đủ 4 block này.
- **Plan 123 §4:** "Editorial template mặc định: Heading H3 + Paragraph"; "Không đặt placeholder Buttons mặc định để tránh nút rỗng/affordance giả"; "Không Image mặc định trong Proof Strip".
- **Việc cần sửa:** template chọn theo variant — editorial dùng `[core/heading(level 3), core/paragraph]`, các variant khác giữ template hiện tại. Template chỉ áp cho block mới chèn; block editorial đã tạo trước đó không bị xóa block tự động (an toàn).
- **Evidence:** `src/card/edit.tsx:38–43`; plan 123 §4.

### R2 — HIGH: Eyebrow đang ở Inspector, plan D3 yêu cầu sửa tại canvas

- **Hiện trạng:** `src/card/edit.tsx:151–159` — Eyebrow là `TextControl` trong Inspector panel `Editorial`; canvas chỉ render `<p>` tĩnh (dòng 257–259), không sửa được tại canvas.
- **Plan D3:** "Eyebrow dùng plain-text canvas control... sửa tại canvas". Plan revision đã duyệt (mục 5.3) cũng ghi rõ "Đặt trong canvas (trước `<InnerBlocks>`), không phải Inspector".
- **Việc cần sửa:** render `PlainText` (hoặc TextControl không border) tại canvas cho editorial, placeholder "Eyebrow"; empty → không in element ở save. Có thể giữ TextControl Inspector làm phương tiện phụ hoặc bỏ — human chốt. Khuyến nghị: canvas PlainText là control chính, bỏ Inspector field để tránh hai nơi sửa một giá trị.
- **Evidence:** `src/card/edit.tsx:151–159, 257–259`; plan 123 D3 + EDI-UX-01.

### R3 — HIGH: Auto-index dựa vào CSS `:empty` — rủi ro số không hiện / khoảng trống thừa

- **Hiện trạng:** `assets/css/card-chrome.css:289–299` — counter chỉ in khi `.skvn-card__index:empty`, manual chặn bằng `:not(:empty)`. Marker render `{ attributes.indexLabel || '' }` (`save.tsx:75`).
- **Rủi ro:** React có thể render empty text node cho `{ '' }` (behavior khác nhau giữa client render và SSR); nếu DOM có text node rỗng, `:empty` không match → **số tự động không hiển thị** (mất nguyên tính năng) hoặc marker rỗng chiếm không gian 2.25rem.
- **Việc cần sửa (khuyến nghị):** bỏ phụ thuộc `:empty`, đổi sang class gate:
  - `save.tsx`/`edit.tsx`: marker class thêm `skvn-card__index--manual` khi `indexLabel` non-empty.
  - CSS counter: `.skvn-card-grid--auto-index > .skvn-card.skvn-card--editorial .skvn-card__index:not(.skvn-card__index--hidden):not(.skvn-card__index--manual)::after { content: counter(...) }`; bỏ rule `:not(:empty)::after { content: none }`.
  - Rule ẩn marker rỗng (`css:249–257`) cũng đổi `:empty` → `:not(--manual)`.
- **Ghi chú:** sửa bây giờ an toàn vì Stage 2 chưa build/deploy, chưa có block editorial nào được lưu.
- **Evidence:** `card-chrome.css:249–257, 289–299`; `card/save.tsx:68–77`; `card/edit.tsx:247–256`.

### R4 — MEDIUM: Legacy grid re-save sẽ được thêm class `skvn-card-grid--tablet-2`

- **Hiện trạng:** `block.json` default `tabletColumns: 2` + `getCardGridClassName` luôn in `--tablet-N` (`edit.tsx:122`, `save.tsx:66`). Grid cũ (không có attr) khi mở lại và save sẽ được gắn class mới.
- **Tác động:** visual không đổi (2 cột = fallback), nhưng saved markup thay đổi so với trước → S1-TECH-01/EDI-TECH-01 "legacy trước/sau" phải ghi nhận delta markup này, hoặc tránh hẳn.
- **Hai lựa chọn (human chốt):**
  - **A (giữ hiện trạng):** luôn in class theo D5 ("render class theo giá trị đã normalize"); chấp nhận markup churn, ghi vào runbook EDI-TECH-01.
  - **B (khuyến nghị):** không in `--tablet-2` (giá trị default) — chỉ in khi khác 2 (`--tablet-1/3/4`). Fallback CSS 1024px đã cho 2 cột; legacy markup giữ byte-identical, D5 vẫn đúng về behavior.
- **Evidence:** `card-chrome.css:301–325` (fallback + class); plan 123 D5; addendum 122 (S1-TECH-01).

### R5 — LOW: Editorial vẫn có thể chọn Motion preset `Hover lift`

- **Hiện trạng:** `src/card/edit.tsx:61–66` — Motion options không lọc theo variant.
- **Plan D1:** "Editorial Card không dùng legacy `motionPreset: hover-lift` trong cùng Grid."
- **Việc cần sửa (tuỳ chọn):** khi variant editorial, ẩn/disable option `Hover lift` (hoặc tự đổi về `none` nếu đang hover-lift). Không chặn nếu human muốn để marketing tự quản.
- **Evidence:** `card/edit.tsx:61–66, 184–200`; plan 123 D1.

### R6 — LOW: Rule màu body `.skvn-card--editorial p` quét cả eyebrow `<p>`

- **Hiện trạng:** `card-chrome.css:276–278` tô màu mọi `p` trong editorial card; eyebrow cũng là `p` nhưng thắng nhờ specificity `(0,3,0)` > `(0,2,1)` — hiện không lỗi.
- **Điểm yếu:** nếu sau này eyebrow rule bị đổi/bỏ, eyebrow sẽ rơi về màu body âm thầm. Cũng tô cả paragraph có core color class (inline style vẫn thắng, không lỗi thực tế).
- **Việc cần sửa (tuỳ chọn):** thu hẹp thành `.skvn-card--editorial .wp-block-paragraph` hoặc thêm comment ghi chú eyebrow được exempt bằng specificity. Không khẩn cấp.
- **Evidence:** `card-chrome.css:263–278`.

## 3. Đã kiểm — không cần sửa

- **Block validation / legacy output:** output chỉ khác khi `variant === 'editorial'` (chưa từng tồn tại trước Stage 2) → legacy card/grid không invalid, không cần `deprecated` (trừ markup churn R4 nếu chọn giữ).
- **`showIndex` absent-safe (D2):** schema không default; `checked={ showIndex !== false }`; absent = hiện. Đúng.
- **Marker luôn render cho editorial (D4):** kể cả hidden/manual; `aria-hidden="true"`; counter-increment nằm trên `.skvn-card` nên marker ẩn không phá sequence. Đúng.
- **Manual label không lệch số card sau:** counter chỉ đếm direct editorial children; manual chỉ thay nội dung marker của chính nó. Đúng.
- **Sync edit/save `getCardGridClassName`:** hai file cùng normalize, cùng thứ tự modifier. Đúng.
- **CTA pin `:last-child`:** chỉ pin khi Buttons là phần tử cuối (D7); có rule riêng cho editor inner-blocks path; chỉ áp editorial. Đúng.
- **Tablet CSS đặt sau fallback:** class thắng tie, mobile MQ 640px chạy sau nên override tablet. Đúng.
- **Specificity eyebrow vs body-p:** không xung đột hiện tại (xem R6).
- **i18n / product language:** label tiếng Anh + textdomain `marine-blocks`. Đúng.
- **Không đụng:** `themes/generatepress/**`, theme `style.css`, `marine-blocks.php`, identity, milestone metadata.

## 4. Thứ tự sửa đề xuất (sau khi human duyệt)

1. R3 (class gate thay `:empty`) — `card/save.tsx`, `card/edit.tsx`, `card-chrome.css`.
2. R1 (template theo variant) — `card/edit.tsx`.
3. R2 (eyebrow canvas PlainText) — `card/edit.tsx` (+ bỏ/giữ Inspector field theo chốt).
4. R4 (chọn A/B) — `card-grid/edit.tsx` + `save.tsx` nếu chọn B.
5. R5, R6 (tuỳ chọn).
6. Cập nhật runbook `docs/testing/card-grid-stage-2.md` + addendum plan 123 sau khi sửa xong; build/lint do human chạy.

## 5. Câu hỏi chốt cho human

| # | Câu hỏi | Khuyến nghị |
|---|---|---|
| R1 | Editorial template bỏ image + buttons placeholder? | Sửa theo plan §4 |
| R2 | Eyebrow: canvas PlainText (plan D3) hay giữ Inspector? | Canvas PlainText, bỏ Inspector field |
| R3 | Đổi `:empty` sang class gate? | Sửa (rủi ro runtime thật) |
| R4 | `--tablet-2` in luôn (A) hay suppress (B)? | B — giữ legacy markup |
| R5 | Ẩn option Hover lift cho editorial? | Làm (rẻ, đúng D1) |
| R6 | Thu hẹp selector màu body? | Chỉ thêm comment, không đổi selector |

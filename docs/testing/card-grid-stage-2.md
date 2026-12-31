# Runbook — Card Grid Stage 2 (Editorial + Proof Strip)

Ngày tạo: 2026-12-30
Milestone: 1.4.1
Plan: `.context/planning/123_VER_1_4_1_CARD_GRID_STAGE_2_PLAN.md` (addendum 2026-12-30 A/B)
Nguồn kiểm chứng: source + build + onsite runtime (human xác nhận hoặc evidence đính kèm).

Trạng thái: **Chưa làm** (chưa build/onsite sau đợt Nhóm A).

## 0. Phạm vi đợt này

- **Nhóm A (đã code source, chưa verify):** `editorial` variant, eyebrow (plain text), auto-index (CSS counter), `tabletColumns`, CTA pin đáy (equal-heights), marker hidden/sequence.
- **Nhóm B (chưa code):** Proof Strip variation, whole-card link (D8 / LINK-01–09).
- Không kiểm: S1/AC/FX (đã PASS gate theo human 2026-12-30).

## 1. Chuẩn bị

1. Build + PHP lint (human chạy):
   ```bash
   source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
   ```
2. Deploy plugin `marine-blocks` lên site test (onsite/local runtime đã có page test).
3. Mở editor Gutenberg trên page test có Card Grid.

## 2. Nhóm A — Editorial card hoàn chỉnh

### A1. Variant editorial + eyebrow (canvas)

Setup:
- Chèn Card Grid (hoặc dùng grid có sẵn). Chọn 1 Card con → Inspector `Style` → Variant = `Editorial`.
- Trong Inspector `Editorial`, nhập Eyebrow = `Marine Supply` (plain text). Để Index label trống, Show index = on.

Steps:
1. Xác nhận canvas hiển thị marker index + eyebrow + heading + paragraph đúng thứ tự.
2. Nhập eyebrow có paste rich text (bold/link) → kỳ vọng chỉ giữ plain text.
3. Xóa trống eyebrow → eyebrow không còn render.
4. Save, reload editor → giá trị giữ nguyên.

Expected:
- Eyebrow là `<p class="skvn-card__eyebrow">` (frontend/save) / tương đương canvas.
- Không có RichText toolbar cho eyebrow.
- Empty eyebrow không in element rỗng.

Evidence: screenshot editor + view-source/DOM frontend.

### A2. Auto-index (CSS counter, derived)

Setup:
- Card Grid có 3 Card Editorial, `Auto index (editorial cards)` = on (Grid Inspector Layout).
- Các Card để Index label trống, Show index = on.

Steps:
1. Frontend: thấy `01 02 03` theo DOM order.
2. Reorder card #2 lên đầu (editor list view) → frontend cập nhật `01 02 03` theo vị trí mới, không cần sửa attr card.
3. Duplicate 1 card → index tự tăng (01–04).
4. Set card thứ 2 `Show index = off` → card 2 ẩn marker, card 3 vẫn hiển thị `03` (sequence giữ chỗ).
5. Set card thứ 2 `Index label = "A"` (manual), bật lại Show index → hiển thị `A`, card 3 vẫn `03`.

Expected:
- Không có attr `01/02/03` lưu vào Card (kiểm serialized block markup).
- Counter chỉ tính direct `.skvn-card.skvn-card--editorial` children.
- Manual label không làm lệch số card sau.
- Hidden marker vẫn chiếm sequence.

Evidence: serialized markup (code editor), DOM frontend, screenshot reorder.

### A3. Tablet columns

Setup:
- Grid 4 cột desktop (`Desktop columns = 4`, `Tablet columns = 2`, `Mobile columns = 1`).

Steps:
1. Desktop (>= 1025px): 4 cột.
2. Tablet (~800px): 2 cột (theo class `--tablet-2`, không phải fallback mù).
3. Mobile (~480px): 1 cột.
4. Đổi Tablet columns = 3 → tablet hiển thị 3 cột.
5. Kiểm grid cũ (không có `tabletColumns` attr/class) trên viewport tablet: vẫn 2 cột (fallback legacy).

Expected:
- `skvn-card-grid--tablet-N` class xuất hiện khi set.
- Không layout shift ngang / không tràn.

Evidence: screenshots 3 viewport + computed `grid-template-columns`.

### A4. Equal heights + CTA pin (Editorial)

Setup:
- Grid bật `Equal height cards`. 3 Card Editorial, card 1 có Buttons (CTA), card 2 có Buttons, card 3 không có Buttons. Nội dung dài ngắn khác nhau.

Steps:
1. Desktop: 3 card cùng chiều cao hàng.
2. Card có Buttons: nhóm nút nằm sát đáy card (margin-top auto).
3. Card không có Buttons: không lỗi layout.
4. Thêm 1 block Paragraph sau Buttons ở card 1 → Buttons **không** còn bị pin xuống đáy (selector `:last-child`).

Expected:
- CTA pin chỉ áp Editorial (`.skvn-card--editorial`) + chỉ khi Buttons là phần tử cuối.
- Legacy card (non-editorial) không bị ảnh hưởng.

Evidence: screenshot row + DOM/Computed margin-top của `.wp-block-buttons`.

### A5. Regression

- Card `process-step` vẫn hiển thị step number như cũ.
- Card pricing/featured/default không đổi markup trừ khi đổi sang editorial.
- Grid không bật `autoIndex` / không set `tabletColumns` ngoài default: hành vi legacy giữ nguyên (tablet fallback 2 cột).
- Hover/surface/align Stage 1 không hồi quy.

### A6. Index style presets (watermark / inline)

Setup:
- Card editorial trong grid, `Auto index` bật. Thử từng `Index style` trong panel Editorial.

Steps:
1. `Above heading` (default) → như hiện trạng, markup **không có** `skvn-card--index-*` (IDX-01).
2. `Watermark corner` → số 4.5rem mờ (opacity 0.12) góc phải-trên, nằm **sau** nội dung (heading/copy đọc bình thường, không tràn card); mobile ≤640px thu 3.25rem (IDX-02).
3. `Inline with eyebrow` → số nhỏ (0.8125rem) cùng dòng eyebrow; nếu eyebrow trống → số một dòng trên heading (IDX-03).
4. Đổi preset qua lại → nội dung card không mất/xào; Undo/Redo sạch (IDX-04).
5. Auto counter hiển thị 01/02/03 theo từng preset; manual `Index label` cũng theo preset (IDX-05).
6. `Show index = off` → marker ẩn **mọi preset**, sequence vẫn giữ (IDX-06).
7. Nhập giá trị lạ vào `indexStyle` qua code editor (ví dụ `"huge"`) → normalize về `Above heading`, không class lạ (IDX-07).
8. Card non-editorial + card legacy không đổi output; re-save card cũ không phát class mới (IDX-08).
9. Editor canvas ≡ frontend cho cả 3 preset (IDX-09).

Ghi chú đã biết (chấp nhận): preset `inline` với marker rỗng (không auto-index, không label, không hidden) để một khoảng 8px trước eyebrow — design trade-off của inline, không phải bug.

## 3. Nhóm B (chưa thực hiện)

- Proof Strip variation (inserter) — chạy sau khi Nhóm A PASS.
- Whole-card link (D8, LINK-01–09) — chạy sau Nhóm A PASS.

## 4. Kết quả

| ID | Trạng thái | Evidence |
|---|---|---|
| EDI-UI-01 | Chưa làm |  |
| EDI-UI-02 | Chưa làm |  |
| EDI-UI-03 | Chưa làm |  |
| EDI-UX-01 | Chưa làm |  |
| EDI-UX-02 | Chưa làm |  |
| EDI-UX-03 | Chưa làm |  |
| EDI-UX-04 | Chưa làm |  |
| EDI-TECH-01 | Chưa làm |  |
| EDI-TECH-02 | Chưa làm |  |
| EDI-TECH-03 | Chưa làm |  |
| EDI-TECH-04 | Chưa làm |  |
| EDI-TECH-05 | Chưa làm |  |
| EDI-TRACE-01 | Chưa làm |  |
| IDX-01..09 (A6 index presets) | Chưa làm |  |
| LINK-01..09 | Chưa làm (Nhóm B) |  |

Ghi chú: human PASS/fail là bằng chứng hợp lệ (đã chốt quy ước 1.4.0).

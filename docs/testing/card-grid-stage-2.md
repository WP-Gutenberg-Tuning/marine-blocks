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
10. Editorial card preset `inline` **bọc trong Group** + grid bật auto-index → marker rỗng **không hiện** (không khe trước eyebrow), đúng contract direct-child-only (IDX-10, review F3 2027-01-01).

Ghi chú đã sửa (audit 2026-12-31 mục A): marker rỗng trong preset `inline` (không auto-index, không label, không hidden) giờ bị **ẩn** — không còn khe 8px trước eyebrow; marker chỉ hiện khi có manual label hoặc grid bật auto-index. Kiểm thêm: inline + auto-index bật → số 01/02/03 hiện inline; inline + không index → eyebrow không bị đẩy.

### A2b. Inspector warning (auto-index contract 2026-12-31)

Contract: `docs/marine-blocks-card-grid-auto-index-contract-2026-12-31.md` — editorial-only, direct-child-only; **không** mở rộng counter sang descendant; **không** gỡ `core/group` khỏi allowedBlocks trong 1.4.1.

Steps:
1. Grid bật auto-index, 4 direct editorial cards → `01 02 03 04`, **không** warning.
2. Grid trộn [thường, editorial, editorial] → editorial nhận `01 02`; Inspector hiện warning generic: "Auto index numbers Editorial cards that are direct children of this grid. Non-editorial cards and cards inside a Group are skipped."
3. Editorial card bọc trong `core/group` → không số, sequence tiếp tục không đếm card đó; warning precise: "Some Editorial cards are inside a Group and will not be numbered. Move them directly into the Card Grid to include them in auto index."
4. Tắt auto-index → warning biến mất.
5. Reorder/duplicate/remove direct editorial cards → số cập nhật, không có attr số nào lưu.

### A8. Heading scale (handoff 2026-12-31)

Heading editorial card dùng plugin-owned scoped scale: desktop/tablet 1.125rem/1.25, mobile ≤640px 1.0625rem/1.3.

1. Heading editorial card hiển thị đúng scale cả editor lẫn frontend.
2. Heading H3 **ngoài** Card Grid (trang thường) không đổi.
3. User set font-size trên heading block (core typography support) → thắng plugin default.
4. Heading dài trong grid 4 cột desktop không wrap mid-word với copy Proof Strip chuẩn; mobile không overflow.

### A9. Density (spec 2026-12-31)

Spec: `docs/testing/marine-blocks-card-grid-density-spec-2026-12-31.md`. Grid-level: `density: compact | comfortable | spacious` — owns card padding + internal rhythm; `gap` riêng; không margin picker.

| Density | Padding desktop/mobile | Rhythm sm/md | Body line-height |
|---|---|---|---|
| Compact | 16px / 14px | 6 / 12 | 1.45 |
| Comfortable | 24px / 18px | 8 / 16 | 1.55 |
| Spacious | 32px / 20px | 12 / 20 | 1.65 |

Steps (map DENSITY-01..10):
1. Grid cũ không density → open/save không đổi spacing (01).
2. Grid mới chèn = Comfortable (variation default): padding 24/18, rhythm 8/16, line-height 1.55 (02).
3. Đổi 3 preset → canvas ngay + frontend khớp (03).
4. Đổi theme blockGap → margins trong card không đổi (04).
5. User set spacing trên heading/paragraph block → thắng density (05).
6. Density + inset cùng set → density padding thắng, không double padding; Inset disabled trong Inspector (06).
7. Equal heights + CTA pin → buttons đáy ở mọi density (07).
8. Empty index/eyebrow → không gap mọi density, kể cả inline preset (08).
9. Mobile → padding 14/18/20, không tràn, CTA touch ≥44px (09).
10. Theme inactive → density CSS vẫn load (10).
11. Card có image full-bleed + density → negative margin theo padding token (16/24/32), không hở viền.
12. Eyebrow p (frontend) không nhận body line-height của density — giữ rhythm riêng.
13. Grid đã set density → Inspector Density có option **Default (legacy spacing)**; chọn → class density biến mất, Inset enabled lại, padding về 1.25rem; grid legacy mở Inspector không bị ép chọn (11, review F1).
14. Card image full-bleed + density ở viewport ≤640px → negative margin theo `--skvn-card-padding-mobile` (14/18/20), ảnh không tràn mép card (15, review F2).

### A7. Theme dependency (audit 2026-12-31 mục 1) — superseded bởi one-owner dedup

Dependency vào `skvn-marine-style` **đã được xóa hẳn** cùng với rule duplicate ở theme (plan 131, runbook `docs/testing/card-grid-theme-dedup-1.4.1.md` DEDUP-08/09). Kiểm theo DEDUP-08 (không còn dependency) và DEDUP-09 (plugin-only/theme-inactive) thay cho 4 bước cũ của mục này.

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
| A2b Inspector warning | Chưa làm |  |
| A8 Heading scale | Chưa làm |  |
| DENSITY-01..10 (A9 density) | Chưa làm |  |
| LINK-01..09 | Chưa làm (Nhóm B) |  |

Ghi chú: human PASS/fail là bằng chứng hợp lệ (đã chốt quy ước 1.4.0).

# Plan — Marine Blocks Card Grid Editor UI Diagnose (E1 + E5)

Ngày: 2026-12-25
Loại: Diagnose handoff (read-only runtime; không code).
Milestone: 1.4.0.
Nguồn: `docs/ideations/cards/marine-blocks-card-grid-editor-ui-report-2026-12-25.md` + `marine-blocks-card-grid-editor-ui-fix-proposal-2026-12-25.md`.
Target site: `https://minhhaifishery.com/home/` (onsite); đối chiếu local `http://localhost:8080`.

## 1. Mục tiêu

Xác định **một root cause cụ thể** cho hai defect, không sửa source:

- **E1 (HIGH)** — editor canvas không hiển thị 4 cột khi `Desktop columns = 4`; card xếp dọc.
- **E5 (MEDIUM)** — `Hover = Lift + border` không có hiệu ứng frontend.

Kết quả là bằng chứng runtime + tên root cause, làm đầu vào cho plan fix riêng (Phase 1 canvas truth / Phase 3 hover truth của proposal).

## 2. Phạm vi

Trong scope: E1, E5.

Ngoài scope (đã có plan hoặc không thuộc diagnose này):

- E7 width contract — đã có plan 124 (align wide/full), chưa build/onsite.
- E2/E4/E6 editorial — Stage 2 plan 123.
- E3 selection affordance, E8/E9 operational — chưa plan.

## 3. Điều đã xác nhận từ source (không cần đoán lại, chỉ cần verify runtime)

| Điểm | File:line | Kết luận |
|---|---|---|
| CSS handle gắn đúng cho card-grid | `marine-blocks.php:738-740` | `style_handles` + `editor_style_handles` = `skvn-marine-card-chrome` |
| Hover rule có trong source | `assets/css/card-chrome.css:264-309` | `.skvn-card-grid--hover-lift-border .skvn-card:hover` có transform/border/shadow, gate `@media (hover:hover) and (pointer:fine)`, `prefers-reduced-motion` |
| Grid edit dùng `<InnerBlocks>` (không `useInnerBlocksProps`) | `src/card-grid/edit.tsx:238` | Editor có wrapper `.block-editor-inner-blocks` giữa grid và card → nghi vấn gốc E1 |
| Grid save dùng `<InnerBlocks.Content>` | `src/card-grid/save.tsx` | Frontend card là direct child → frontend 4 cột đúng |
| Card save phát `data-skvn-motion` khi có motion | `src/card/save.tsx:50-55` | Legacy motion có thể gate transform hover của Grid |

## 4. Giả thuyết ban đầu (để verify, không coi là kết luận)

### H1 — E1: InnerBlocks wrapper phá grid editor

Editor DOM có dạng:

```text
.skvn-card-grid (display:grid, 4 cột)
└─ .block-editor-inner-blocks          ← 1 direct child duy nhất, chiếm 1 track
   └─ .block-editor-block-list__layout
      └─ .skvn-card × N                ← xếp dọc bên trong wrapper
```

Vì `.skvn-card-grid` là grid 4 cột nhưng chỉ có 1 child là wrapper, toàn bộ card rơi vào cột 1. Frontend không có wrapper này nên đúng.

### H2 — E5: không phải lỗi CSS, mà do (a) onsite chưa deploy Stage 1, hoặc (b) saved markup thiếu class

- (a) Source có rule nhưng onsite plugin chưa cập nhật `card-chrome.css` Stage 1 → hover no-op.
- (b) Saved block trên Home thiếu `skvn-card-grid--hover-lift-border` (dù Inspector báo Lift + border) → class không được lưu/attribute không ghi.
- (c) Card có `data-skvn-motion="hover-lift"` legacy → transform bị gate (D7.1), nhưng border/shadow vẫn phải đổi; nếu border/shadow cũng không đổi thì nghi (a)/(b) hoặc specificity.

## 5. Runtime checklist — E1 (editor canvas)

Môi trường: editor Gutenberg (block iframe) tại onsite, page có Marine Card Grid đang chọn Desktop columns = 4.

| # | Kiểm tra | Cách | Cần ghi |
|---|---|---|---|
| 1 | Grid có `display:grid` + `grid-template-columns: repeat(4, minmax(0,1fr))` không | DevTools → chọn `.skvn-card-grid` → Computed | `display`, `grid-template-columns` |
| 2 | Grid có đúng 1 direct child là `.block-editor-inner-blocks` không | Elements → inspect DOM của `.skvn-card-grid` | Snapshot DOM (indent) |
| 3 | Card nằm sau bao nhiêu tầng wrapper | Mở rộng DOM `.skvn-card-grid` | Cấu trúc cây |
| 4 | `skvn-marine-card-chrome` có load trong iframe không | Network/Application → Stylesheets; hoặc `getComputedStyle` thấy `grid-template-columns` từ rule | Tên stylesheet có chứa rule |

Quyết định mở khóa: nếu #1 đúng và #2 đúng → **E1 = InnerBlocks wrapper** (fix Phase 1 = `useInnerBlocksProps`). Nếu #4 fail (CSS không vào iframe) → root cause khác là handle/editor-style, ghi riêng.

## 6. Runtime checklist — E5 (hover frontend)

Môi trường: frontend Home (desktop, pointer thật, `(hover:hover) and (pointer:fine)` thỏa).

| # | Kiểm tra | Cách | Cần ghi |
|---|---|---|---|
| 1 | `skvn-marine-card-chrome` có load frontend không | View source / Network → CSS | Tên file + có chứa `hover-lift-border` |
| 2 | Compiled CSS onsite có rule `hover-lift-border` và `@media (hover:hover) and (pointer:fine)` không | Tìm trong stylesheet đã tải | Trích đoạn rule |
| 3 | Saved markup grid có class `skvn-card-grid--hover-lift-border` không | Code editor của block / `view-source` | Class list của grid |
| 4 | Card có `data-skvn-motion` gì không (đặc biệt `hover-lift`) | Inspect `.skvn-card` | Giá trị attribute |
| 5 | Hover card: computed `transform`/`border-color`/`box-shadow` trước-sau | DevTools → force `:hover` / rê chuột thật | Ba giá trị before/after |
| 6 | Onsite plugin version so với source | `wp plugin list` (nếu có WP-CLI) hoặc so file `card-chrome.css` onsite vs repo | Diff / version |

Quyết định mở khóa:

- #2 fail → **deployment gap** (Stage 1 chưa lên onsite). Fix = deploy/build, không sửa CSS.
- #2 pass + #3 fail → **attribute/save không ghi class**. Fix = inspect `hoverPreset` save/normalize.
- #2 pass + #3 pass + #5 không đổi → **specificity/media/legacy-motion**. Fix = Phase 3 selector.

## 7. Exit criteria

- E1: nêu được đúng một root cause (tên layer + file/selector), kèm DOM snapshot.
- E5: nêu được đúng một root cause trong 3 nhánh (deploy / save / specificity), kèm evidence.
- Không sửa bất kỳ file source nào.

## 8. Evidence cần gửi lại

- DOM snapshot editor (indent) quanh `.skvn-card-grid`.
- Computed style grid (display + grid-template-columns) trong editor.
- Tên + trích đoạn CSS `hover-lift-border` ở frontend (hoặc xác nhận không có).
- Saved markup class list của grid + `data-skvn-motion` của card.
- Computed `transform`/`border-color`/`box-shadow` trước-sau hover.
- (Nếu có) version/diff onsite plugin.

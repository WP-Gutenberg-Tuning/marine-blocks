# Decision — Core Group Canvas Color (Core Control `group_canvas_color`) — đã loại bỏ

> Đã loại bỏ 2026-12-03. Source plugin đã gỡ. Thân quyết định dưới đây giữ nguyên để blame. Không implement lại từ file này.

**Status:** ACTIVE · **Milestone:** V1 / 1.4.0 (trailing sau rename P1) · **Date:** 2026-12-02
**Plan:** `.context/planning/archived/plugin/layout/111_VER_1_4_0_GROUP_CANVAS_COLOR_EXECUTION_PLAN.md`
**Spec:** `docs/ideations/skvn-canvas-color-spec.md` (gitignored; naming đích theo mục 4 plan 111)

## 1. Vấn đề

Setting Background gốc của `core/group` tô theo hộp layout: muốn nền section tràn hai mép site mà nội dung giữ Wide 1200px phải chọn Full width — chiều rộng nền và nội dung bị buộc chung một setting.

## 2. Phương án đã xem

- **A — Chọn Full width + nội dung con giữ wide (không code mới):** chật người làm nội dung, mọi Group section phải setup lại; từ chối.
- **B — Kỹ thuật `100vw` / margin `calc(50% - 50vw)`:** vi phạm css-layout-safety-contract (tràn ngang khi có scrollbar dọc); từ chối.
- **C — Attribute palette + `box-shadow` `100vmax` + `clip-path` (đã chọn):** không tham gia layout, không đổi geometry hộp.

## 3. Quyết định (Option C)

- Attribute `marineBlocksCanvasColor` (string, default `''`) lưu **slug palette**, đăng ký vô điều kiện qua `blocks.registerBlockType` (tiền lệ button-hover) — giá trị đã lưu không mất khi toggle feature.
- Editor: panel "Canvas Color" swatch-only từ palette theme (`useSetting('color.palette.theme')`), không hex/alpha/gradient (A11). Preview qua `editor.BlockListBlock` `wrapperProps` (class + CSS var trên outer wrapper).
- Frontend: filter `render_block_core/group` — sanitize slug (regex) + validate với palette runtime (`wp_get_global_settings(['color','palette'])`); slug rỗng/lạ → HTML nguyên vẹn, không enqueue. Hợp lệ → class `has-marine-blocks-canvas-color` + var trên **cùng** `.wp-block-group`; CSS qua `wp_add_inline_style` handle riêng `marine-blocks-core-group-canvas`, dep `skvn-marine-style` khi registered.

## 4. Rationale `100vmax`

`100vmax` chỉ là độ lan box-shadow và inset của clip-path — không phải chiều rộng layout của phần tử nào, không tạo tràn ngang (box-shadow không tham gia layout; clip-path không mở rộng bounding box). Audit `100vw|50vw|overflow-x` trên feature CSS: không có match. Geometry gate: `scrollWidth <= clientWidth` (runbook).

## 5. Owner

- Plugin owns: panel, attribute, PHP adapter, frontend CSS (zip plugin đủ để vẽ đúng — A13).
- Theme owns: palette (`theme.json`) và canvas full-width; không sửa `theme.json` trong task này (token xám Featured Products là task theme riêng, spec §15).

## 6. Edge cases cam kết (spec §13)

Chưa chọn màu / slug lạ → nguyên vẹn. Background + Canvas khác màu → trong hộp = core bg, hai bên = canvas. Group Full width → vô hại. Group lồng sâu có ancestor overflow/clip → ngoài cam kết, ghi trong runbook. Không cần `prefers-reduced-motion` (không animation).

## 7. Acceptance

GCC-UI-01–04, GCC-UX-01–02, GCC-TECH-01–03, GCC-GEO-01, GCC-IND-01 — chưa nghiệm thu cho tới khi có evidence runtime theo `docs/testing/core-group-canvas-color-1.4.0.md`.

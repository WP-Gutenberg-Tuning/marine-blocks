# Handoff — Core Group Canvas Color: hex + Editor UI + quyết định gradient — đã loại bỏ

> Đã loại bỏ 2026-12-03. Source plugin đã gỡ. Handoff dưới đây giữ nguyên để blame. Không làm tiếp từ file này.

Ngày: 2026-12-03 · Milestone: V1 / 1.4.0 (trailing, sau P1 rename) · Plan: `.context/planning/archived/plugin/layout/111_VER_1_4_0_GROUP_CANVAS_COLOR_EXECUTION_PLAN.md`

## 1. Bối cảnh

Feature `group_canvas_color` đã có source (E0–E2 theo plan 111): band nền tràn hai mép site cho `core/group` qua box-shadow `100vmax` + clip-path, nội dung giữ Wide/Content. Acceptance **GCC-01–11** vẫn Chưa làm (source ≠ PASS).

Phiên này human phát hiện và giao sửa: (a) panel sai convention (A5.5 — swatch tự dựng thay vì component chuẩn, A6.2 — thiếu hex), (b) sau trao đổi human chốt **Option D** cho gradient (xem §4).

## 2. Đã sửa trong phiên này (chưa build/lint, chưa test runtime)

| File | Thay đổi |
|---|---|
| `wp-content/plugins/marine-blocks/src/core-controls/group-canvas/attributes.ts` | Thêm `marineBlocksCustomCanvasColor` (hex) cạnh `marineBlocksCanvasColor` (slug) — pattern hai attribute A6.2 |
| `wp-content/plugins/marine-blocks/src/core-controls/group-canvas/index.tsx` | (1) Bỏ swatch panel tự dựng → `PanelColorGradientSettings` (lớp bọc `src/shared/panel-color-gradient-settings.tsx`); (2) panel chuyển `group="styles"`, `initialOpen: false` — cùng tab Styles với panel Hover Colors, cạnh Background gốc; (3) hooks `useSetting` gọi vô điều kiện trước check toggle (sửa vi phạm hook order khi off→on); (4) chọn palette → lưu slug + xóa custom, chọn màu tự do → lưu hex + xóa slug, Clear → cả hai rỗng; (5) `BlockListBlock` wrapperProps: paint = `var(--wp--preset--color--<slug>)` hoặc hex |
| `wp-content/plugins/marine-blocks/modules/core-control/features/group-canvas.php` | Render nhận cả hai attribute: slug ưu tiên (regex + validate palette runtime), hex qua `sanitize_hex_color`; cả hai rỗng/lạ → HTML nguyên vẹn, không enqueue |
| `docs/decisions/core-control-group-canvas-color.md` | Cập nhật quyết định hex; ghi Option D gradient |
| `docs/testing/core-group-canvas-color-1.4.0.md` | Preconditions ghi đúng đường dẫn: menu **Marine Blocks → Core Control → Core Group Canvas Color** (feature default OFF) |
| `docs/ideations/skvn-canvas-color-spec.md` | §15: note contentSize/wideSize là token theme (không phải core/GP); note Option D gradient |

## 3. Quyết định human trong phiên

1. **Hex được phép**: panel phải có chọn màu tự do, không palette-only (A5.5/A6.2). Đã implement.
2. **Gradient — Option D (chốt 2026-12-03)**: Canvas Color giữ **solid-only**; gradient nền thuộc **core Background** của Group (supports `color.gradients`, A5.8 supports thắng control tự chế). Đã ghi decision doc + spec §15.
3. Editor UI phải theo pattern nhà = pattern của feature `button-hover` (panel `group="styles"`, `PanelColorGradientSettings`).

## 4. Vấn đề còn mở — gradient band tràn (chưa quyết lại sau Option D)

Human đã phản biện đúng: Option D không giải ca **"gradient band tràn hai bên + nội dung giữ Wide"** — core Background gắn màu với layout width, muốn tràn phải Full width (vấn đề gốc của feature). Trạng thái phương án:

- **D (hiện hành)**: chấp nhận hạn chế — gradient cần tràn → Full width, content tràn theo. Ghi rõ trong docs.
- **B**: render filter chèn span absolute (`left/right: -100vmax`) vẽ gradient, group clip-path cắt → band gradient tràn thật, content giữ wide. Đổi lại phá invariant "không viewport units" (DP-12), bắt buộc geometry proof (`scrollWidth <= clientWidth` có scrollbar dọc, desktop/tablet/mobile) trước khi coi PASS.

Agent tiếp theo: **không tự chọn**. Nếu human lệnh B thì đọc `docs/standards/css-layout-safety-contract.md` trước khi viết, plan riêng cho việc phá invariant, GCC-GEO-01 mở rộng kiểm span band.

## 5. Việc cần làm tiếp

1. Human chạy build + lint:
   ```bash
   source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
   ```
2. Chạy test: `node tests/core-control-group-canvas.test.mjs` — **lưu ý test đang assert bản palette-only cũ** (mock transform, slug validation); cần cập nhật mock cho đường hex (custom hợp lệ/rỗng/hex lạ) sau khi đổi logic PHP. Kiểm file test trước khi tin kết quả PASS cũ.
3. Human onsite theo runbook `docs/testing/core-group-canvas-color-1.4.0.md` → evidence GCC-UI-01–04, GCC-UX-01–02, GCC-TECH-01–03, GCC-GEO-01, GCC-IND-01.
4. Cập nhật GCC-* trong plan 111 theo evidence; commit prefix `feature patch: core group canvas color (1.4.0 trailing)`.

## 6. Constraint bắt buộc cho agent tiếp theo

- Đọc `.context/CONVENTION.md` theo Chỉ mục: routing "thêm setting màu" → A5.4, A5.5, A6; editor UI → A5.6, A5.11, A5.12.
- Panel giữ `group="styles"` + `PanelColorGradientSettings` lớp bọc shared — không quay lại swatch tự dựng, không `ColorGradientSettingsDropdown` không tiền tố (không có trên WP 7.1.4).
- Hai attribute tách bạch slug/hex; không gộp một attribute.
- Gradient KHÔNG vào panel Canvas Color (Option D đã chốt; nếu muốn lật phải human quyết lại).
- Không `100vw`/`calc(50% - 50vw)` trong CSS feature (trừ khi human chọn Option B kèm proof).
- Cấm: `themes/generatepress/**`, `theme.json`.
- Plugin English first, text domain `marine-blocks`.

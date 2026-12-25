# Prompt — Cập nhật convention: tên control màu theo WordPress 7.1.4

**Opened:** 2026-11-27  
**Human lệnh:** đưa prompt chuyển giao để xây convention, từ danh sách file nghiên cứu đã chốt.  
**Routing:** Sửa `.context/CONVENTION.md` đúng các câu đã bị runtime bác. Không viết luật mới. Không sửa overlay, không bump, không build.

Copy khối `text` dưới sang agent làm convention.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu (một câu)

Sửa `.context/CONVENTION.md` ở những câu nêu tên component màu không còn tồn tại trên WordPress 7.1.4. Giữ nguyên luật slug tách custom, palette của theme, group color, và đường xóa.

## Không làm

- Không đọc tuyến tính hết CONVENTION.md. Đọc Chỉ mục đọc, mục 0.1–0.4, rồi chỉ các mục sắp sửa.
- Không sửa `.context/convention-appendix-snapshot-2026-11-26.md`. Đó là bản chụp Phụ lục 1–5 trước khi sửa. Diff phụ lục với bản này trước khi đụng Phụ lục.
- Không digest PITFALL. Không sửa `.context/PITFALLS.md`.
- Không sửa plan 100, không sửa `edit.tsx`, PHP, CSS, test.
- Không bump milestone, không commit, không `npm run build`.
- Không thêm luật mới. Không đổi A6.1 (supports cho màu nền và màu chữ của chính block).
- Số đo riêng (đường dẫn máy, số dòng 6961) không đưa vào câu luật. Phiên bản 7.1.4 được ghi là mốc đã đo, kèm câu phải kiểm lại khi nâng WordPress.

## Đọc trước, theo thứ tự

1. `.context/planning/100_FUTURE_CANDIDATE_WP_FSE_COLOR_PATTERN_AND_OVERLAY_REPAIR_PLANNING.md` mục 6. Đây là nghiên cứu đã chốt. Không nghiên cứu lại từ đầu. Không bịa API ngoài mục 6.
2. `.context/CONVENTION.md` các chỗ grep ra `ColorGradientSettingsDropdown` và `getColorObjectByColorSlug`: A5.5, A6.2, A6.5, mẫu JSX trong A6.2, và ví dụ Phần D trỏ A6.2.
3. `.context/PITFALLS.md` chỉ để không đụng: DP-06 và dòng `__experimentalPanelColorGradientSettings` vẫn là function. Không sửa file đó.
4. `.context/planning/archived/plugin/convention/084_VER_1_3_25_PLUGIN_CONVENTION_GAP_AUDIT.md` PCA-20: màu hover lưu hex là ngoại lệ đã ghi, không mở lại trong lượt này.
5. `wp-content/plugins/skvn-marine-blocks/src/shared/panel-color-gradient-settings.tsx` — lớp bọc đang sống: `__experimentalPanelColorGradientSettings` trước, `PanelColorGradientSettings` sau.
6. Runtime đã đo, chỉ đọc nếu mục 6 và file bọc không đủ: `D:\Github\minhhaifish\wp-includes\version.php` (`7.1.4`) và export trong `D:\Github\minhhaifish\wp-includes\js\dist\block-editor.js`.

## Sự thật đã đo trên WordPress 7.1.4 (không suy diễn thêm)

Có trên `wp.blockEditor`:

- `__experimentalPanelColorGradientSettings`
- `__experimentalColorGradientSettingsDropdown`
- `PanelColorSettings` (không tiền tố)
- `useSettings` (`useSetting` deprecated từ 6.5)
- `getColorObjectByAttributeValues`
- `getColorObjectByColorValue`
- `InspectorControls` prop `group` ( `__experimentalGroup` deprecated từ 6.2 )

Không có:

- `ColorGradientSettingsDropdown` không tiền tố
- `PanelColorGradientSettings` không tiền tố
- `getColorObjectByColorSlug`

Handbook đã mở, ghi trong mục 6.3 của plan 100. Trang block-in-the-editor vẫn ví dụ `ColorPalette` trần. Trang package block-editor không liệt kê hai tên experimental. Issue Gutenberg 42692 (youknowriad, 2026-11-02) nói `ColorGradientSettingsDropdown` nằm trong ToolsPanel và màu phần tử con đặt bằng `InspectorControls`. Hai URL source `colors/index.js` và `panel-color-gradient-settings.js` trả 404, không dùng làm chữ ký prop.

Khi handbook và runtime 7.1.4 khác tên, runtime đã đo thắng câu mẫu trong convention. Nguyên tắc slug / custom / palette / xóa về mặc định không bị runtime bác, nên giữ.

## Sửa đúng các câu sau

- A5.5 hàng màu phần tử con: bỏ tên `ColorGradientSettingsDropdown` không tiền tố. Ghi tên còn sống: lớp bọc repo hoặc `__experimentalPanelColorGradientSettings`, và `PanelColorSettings` khi cần panel không gradient.
- A6.2 mẫu import và JSX: cùng việc. Hàm giải slug đổi từ `getColorObjectByColorSlug` sang `getColorObjectByAttributeValues`. Giữ hai attribute slug và custom, `useSettings( 'color.palette' )`, `InspectorControls group="color"`, xóa thì cả hai `undefined`.
- A6.5 câu về `ColorGradientSettingsDropdown` tự tôn trọng cờ gradient: đổi sang tên component còn sống, không đổi bốn tình huống theme.
- Mọi chỗ Phần D chỉ trỏ “theo A6.2” thì sửa tên cho khớp A6.2, không viết lại phần D.
- A5.11 đã nói tên không tiền tố có thể không tồn tại. Thêm một câu trỏ ví dụ đã đo: trên WordPress 7.1.4, `ColorGradientSettingsDropdown` và `getColorObjectByColorSlug` không có trong `block-editor.js`. Không biến cả A5.11 thành bảng API.

Cuối mỗi câu đổi, ghi một dòng trong phần hồ sơ dự án của convention (Phần E hoặc chỗ hồ sơ đang trỏ A6): ngày 2026-11-27, nguồn plan 100 mục 6, runtime WordPress 7.1.4. Không chép nguyên mục 6 vào convention.

## Xong khi

- Grep `ColorGradientSettingsDropdown` và `getColorObjectByColorSlug` trong `.context/CONVENTION.md` không còn câu nào bắt agent import đúng hai tên đó. Nếu còn, câu đó phải nói rõ là tên không có trên WordPress 7.1.4.
- Bản chụp phụ lục không đổi.
- Trả lời liệt kê heading đã sửa và câu cũ / câu mới, mỗi chỗ một dòng.
```

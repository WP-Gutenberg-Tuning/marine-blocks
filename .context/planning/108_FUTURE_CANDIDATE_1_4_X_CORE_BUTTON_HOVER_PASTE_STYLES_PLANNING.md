# Core Button hover — Copy/Paste styles mang Hover Colors

**Status:** `SOURCE DONE 2026-11-30` — human báo Copy/Paste styles gần như không dùng được với hover, rồi lệnh ghi plan của phần đã làm. Chưa build, chưa runtime PASS. Không gán SemVer, không bump.  
**Recorded:** 2026-11-30.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25. Không chen 1.4.0 → 1.4.3 → Inserter. Không gán 1.4.4.

Nối [096](096_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_FILL_PLANNING.md) và [107](107_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_EASING_PLANNING.md). Không thêm kiểu animation.

## 1. Việc đã xảy ra

WordPress Copy styles / Paste styles không có filter để plugin thêm attribute. Hàm `getStyleAttributes` trong `wp-includes/js/dist/block-editor.js` (`use-paste-styles`) chỉ chép:

`align`, `borderColor`, `backgroundColor`, `textAlign`, `textColor`, `gradient`, `className`, `fontFamily`, `fontSize`, `layout`, `style`.

`skvnHoverTextColor`, `skvnHoverBgColor`, `skvnHoverBgGradient`, `skvnHoverAnimation`, `skvnHoverEasing` không nằm trong danh sách đó. Clipboard vẫn chứa cả block, nhưng lúc dán chỉ object `style` và các key ở trên được ghi vào nút đích. Hover ở lại giá trị cũ.

## 2. Cách đã làm

Hover được nhân thêm vào `style.skvnHover` để đi cùng object mà Paste styles đã chép.

| Field trong `style.skvnHover` | Attribute cũ, vẫn giữ |
|---|---|
| `text` | `skvnHoverTextColor` |
| `background` | `skvnHoverBgColor` |
| `gradient` | `skvnHoverBgGradient` |
| `animation` | `skvnHoverAnimation` (`rise` hoặc vắng) |
| `easing` | `skvnHoverEasing` (vắng nghĩa là `ease-in-out`) |

- Panel Hover Colors ghi cả attribute cũ và `style.skvnHover` trong một lần `setAttributes`.
- Nút đã lưu chỉ có attribute cũ: lúc được chọn trong editor, bản sao được ghi vào `style`. Bài có thể hiện chưa lưu sau lần chọn đó.
- Paste styles đổi `style` trước. Nếu `style.skvnHover` khác attribute cũ, editor ghi lại attribute cũ theo bản trong `style`.
- PHP `skvn_marine_blocks_hover_field_source()` và preview editor đọc `style.skvnHover` khi key đó là mảng. Không có thì đọc attribute cũ.
- Giá trị vẫn sanitize lúc render: hex, gradient, `rise`, và allowlist easing.

## 3. Giới hạn

Dán từ một nút không có hover không xóa hover của nút đích. Core không gửi tín hiệu “key này đã bị bỏ” tách khỏi nút cũ chưa có bản sao trong `style`.

## 4. File đã sửa

- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/index.tsx`
- `wp-content/plugins/skvn-marine-blocks/modules/core-control/features/button-hover.php`
- `tests/core-control-button-hover.test.mjs`

Test mocked: `style.skvnHover` thắng attribute cũ (`#ffffff` / `ease-out` thay cho `#000000`). `node tests/core-control-button-hover.test.mjs` PASS trong lượt làm. Chưa build, chưa kiểm onsite.

## 5. Không làm

- Không sửa `wp-includes` hay danh sách `STYLE_ATTRIBUTES`.
- Không thêm Pop hay easing mới.
- Không bump metadata.

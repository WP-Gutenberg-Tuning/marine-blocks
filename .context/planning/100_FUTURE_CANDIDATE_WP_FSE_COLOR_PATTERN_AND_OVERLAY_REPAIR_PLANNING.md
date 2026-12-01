# Nghiên cứu pattern FSE của WordPress, rồi sửa overlay và control màu sai convention

**Status:** Plan để nghiên cứu rồi mới sửa. Bản chụp phụ lục đã lưu. Chưa sửa convention. Chưa sửa overlay. SemVer chưa gán.  
**Recorded:** 2026-11-26. Human: không thấy overlay đổi; subagent không theo convention, nhất là setting màu đã có tài liệu WordPress; lập plan để subagent nghiên cứu pattern FSE mới nhất; lưu phụ lục convention trước khi sửa convention; chỉ sửa cái sai với convention và cái không chạy như overlay hiện tại.  
**Current giữ:** V1 / 1.3.25. Không bump.

## 0. Đã lưu trước khi sửa

Bản chụp Phụ lục 1–5 và mục Nguồn tham khảo:

`.context/convention-appendix-snapshot-2026-11-26.md`

Luật còn hiệu lực vẫn là `.context/CONVENTION.md`. Không sửa file gốc và không sửa bản chụp trong lượt nghiên cứu. Muốn sửa một câu trong convention thì diff với bản chụp, ghi câu cũ và câu mới, chờ human duyệt. Tài liệu gốc WordPress thắng convention khi hai bên khác nhau (mục Nguồn tham khảo).

## 1. Việc subagent phải nghiên cứu trước khi đụng code

Mỗi kết luận phải kèm phiên bản và URL handbook đúng major đang chạy trên site đích, không dùng trí nhớ.

Đọc bắt buộc, theo chỉ mục convention, không đọc hết file:

- L0: chỉ mục đọc, 0.1–0.4.
- Hàng “Thêm setting màu, chữ, khoảng cách”: A5.4, A5.5, A6. Overlay là màu của lớp con, không phải nền của cả block, nên đọc A6.2–A6.6 và Recipe 3.
- Hàng “Sửa block đã phát hành”: A5.2, A5.10.
- A5.11: tên component phải tồn tại trong bản `wp.components` / `@wordpress/block-editor` của site đích. Convention ghi dự án nguồn gặp WordPress 7.1 chỉ có một số tên dạng `__experimental*`.

Đối chiếu handbook, đúng phiên bản site đích:

- [The block in the Editor](https://developer.wordpress.org/block-editor/getting-started/fundamentals/block-in-the-editor/) — supports trước control tay, chỗ đặt Inspector.
- [Theme.json living reference](https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/) — palette, `--wp--preset--color--*`, cờ `color.custom`.
- Trang component của `@wordpress/block-editor` cho `ColorGradientSettingsDropdown`, `__experimentalPanelColorGradientSettings`, `useSettings`, `getColorObjectByColorSlug`, và group `InspectorControls` `color`. Ghi prop nào còn, prop nào đã bỏ, ở version package `@wordpress/block-editor` mà plugin đang build.

Trong repo, control màu đã có một lớp bọc: `src/shared/panel-color-gradient-settings.tsx` chọn `__experimentalPanelColorGradientSettings` rồi mới tới tên không tiền tố. Progress bar của Step Slider và Custom fill của Step Slide dùng lớp này. Overlay color không dùng.

Kết quả nghiên cứu ghi vào cuối plan này, mục 6, trước khi sửa một dòng `edit.tsx`. Thiếu phiên bản site đích hoặc thiếu URL thì chưa được sửa.

## 2. Chỉ được sửa hai thứ

### 2.1. Overlay không đổi trên màn hình

Human 2026-11-26: không thấy overlay thay đổi. Chưa kết luận CSS sai. Làm lần lượt, dừng ở bước đầu tiên giải thích được:

1. Editor có đang load bundle chứa **Overlay color**, **Text side**, **Far side** không. Control nằm trên block **Step Slide**, nhóm **Background**. Không có trên block Step Slider. Không có trong HTML PHP.
2. Đổi **Far side** hoặc màu trong editor: canvas có đổi không. `editor.css` chỉ áp khi build xong và enqueue đúng handle.
3. Trang xuất bản: view-source của step có `--skvn-step-overlay-color` không. Không có thì PHP mới chưa lên site đó. Ghi “chưa deploy”, không sửa thêm CSS.
4. Có biến mà hình không đổi: đo `getComputedStyle` của span overlay. `color-mix` không tính được trên trình duyệt đó thì ghi phiên bản trình duyệt, không đổi công thức trước khi human thấy số đo.

Chỉ sửa khâu nào bước trên chứng minh là gãy. Không đổi Text Column, focal, fill preset, lớp đáy 60%, hay hướng dải.

### 2.2. Control màu overlay sai convention đang có

Quan sát trong `src/step-slide/edit.tsx`: **Overlay color** là `<input type="color">` trong `PanelBody` **Background**. Attribute `overlayColor` là một chuỗi hex. Không slug, không attribute custom tách riêng, không palette theme, không nút xóa, không `InspectorControls group="color"`.

Luật hiện hành, A6.2 và Phụ lục 1: màu phần tử con lưu slug và custom tách nhau, đọc palette theme, có đường xóa, dùng control màu của core trong group `color`. A5.11: tên component phải có thật trên runtime đích.

Sửa control này cho khớp luật sau khi mục 6 đã điền. Ưu tiên lớp bọc `PanelColorGradientSettings` đã có trong repo nếu nghiên cứu xác nhận đó là API còn sống trên site đích. Không thêm `<input type="color">` thứ hai. Không đụng control màu của block khác trong lượt này, trừ khi mục 6 chứng minh overlay dùng chung một hàm và hàm đó đang gãy overlay.

Hai mức **Text side** và **Far side** là opacity, không phải màu. Giữ `RangeControl`. Không biến chúng thành setting màu.

## 3. Không làm

- Không sửa `.context/CONVENTION.md` trong lượt nghiên cứu.
- Không sửa bản chụp phụ lục.
- Không digest pitfall. Chưa có lệnh digest.
- Không bump version, không commit trừ khi human bảo.
- Không triển khai plan 097 (palette footer).
- Không đổi công thức dải của plan 098/099 khi bước 2.1 chưa chỉ ra khâu gãy.

## 4. File được phép khi đã có mục 6

Chỉ file mà bước 2.1 và 2.2 chỉ đích danh. Dự kiến, nếu nghiên cứu không phát hiện thêm:

- `src/step-slide/edit.tsx` — thay ô màu thô.
- `src/step-slide/block.json` — tách slug và custom nếu A6.2 vẫn là luật sau nghiên cứu. Đổi attribute đã phát hành thì thêm bản `deprecated`, không sửa bản deprecated cũ.
- `src/step-slide/overlay-preset.ts`, `save.tsx`, `modules/step-slider-render/step-slider-render.php` — chỉ nếu đường đọc màu đổi theo attribute mới. Giữ mặc định nhìn thấy `#040c14`, text 84, far 0 khi chưa chọn gì.
- Test `tools/tests/step-slide-save-contract.test.mjs` và `tools/tests/step-slide-overlay-php.test.php` cập nhật theo đường đọc mới.

Muốn sửa file khác: ghi tension, không sửa.

## 5. Xong khi

- Mục 6 có phiên bản WordPress đích, phiên bản `@wordpress/block-editor`, và URL đã đọc.
- Overlay đổi thấy được trên đúng bề mặt bước 2.1 xác định, hoặc đã ghi “chưa deploy” kèm bằng chứng view-source.
- **Overlay color** không còn `<input type="color">`. Có chọn preset, màu tự do khi theme cho phép, và xóa về mặc định.
- Slide cũ chưa có attribute mới vẫn ra dải mặc định, không báo invalid.

## 6. Kết quả nghiên cứu

Điền 2026-11-26, trước khi sửa `edit.tsx`. Không sửa `.context/CONVENTION.md` và không sửa bản chụp phụ lục.

### 6.1. Phiên bản nhìn thấy trong repo và runtime local

- Header plugin `wp-content/plugins/skvn-marine-blocks/skvn-marine-blocks.php`: `Requires at least: 6.5`, `Requires PHP: 7.4`. Không có dòng `Tested up to`. Không thấy `readme.txt` nào trong repo có `Tested up to`.
- `package.json`: `@wordpress/scripts` `^30.6.0`. `package-lock.json` resolve `@wordpress/scripts` **30.27.0** (`https://registry.npmjs.org/@wordpress/scripts/-/scripts-30.27.0.tgz`).
- `package-lock.json` không có mục `@wordpress/block-editor`. Không có `node_modules/@wordpress/block-editor`. Plugin không bundle package này; webpack để `wp.blockEditor` là external của WordPress đang chạy.
- Runtime local `D:\Github\minhhaifish\wp-includes\version.php`: `$wp_version = '7.1.4'`. Đây là bản WordPress đọc được trên máy. Không mở được HTML của minhhaifishery.com từ repo, nên không ghi phiên bản site live.

### 6.2. A5.11 và tên component trên WordPress 7.1.4

Convention A5.11: dự án nguồn gặp WordPress 7.1 chỉ có một số tên dạng `__experimental*`; tên không tiền tố không có ở runtime. Đối chiếu export trong `wp-includes/js/dist/block-editor.js` của bản 7.1.4 (object export khoảng dòng 6961–7042):

| Tên | Có trên `wp.blockEditor` của WP 7.1.4 |
|---|---|
| `ColorGradientSettingsDropdown` | Không |
| `__experimentalColorGradientSettingsDropdown` | Có |
| `PanelColorGradientSettings` | Không |
| `__experimentalPanelColorGradientSettings` | Có |
| `PanelColorSettings` | Có (không tiền tố). Bọc panel gradient, đặt `gradients: []` và `disableCustomGradients: true` |
| `useSettings` | Có. `useSetting` bị đánh dấu deprecated từ 6.5, thay bằng `useSettings` |
| `getColorObjectByColorSlug` | Không có trong file này |
| `getColorObjectByAttributeValues` | Có. `(colors, definedColor, customColor)` — slug thì trả object palette, không thì `{ color: customColor }` |
| `getColorObjectByColorValue` | Có |

Lớp bọc `src/shared/panel-color-gradient-settings.tsx` thử `__experimentalPanelColorGradientSettings` trước, rồi `PanelColorGradientSettings`. Trên WP 7.1.4 tên experimental có thật, tên không tiền tố không có. Lớp bọc này là API còn sống cho bản build đang chạy. Không import `ColorGradientSettingsDropdown` không tiền tố.

Prop còn trên hàm `PanelColorGradientSettings` trong file 7.1.4: `className`, `colors`, `gradients`, `disableCustomColors`, `disableCustomGradients`, `children`, `settings`, `title`, `showTitle` (mặc định true), `__experimentalIsRenderedInSidebar`, `enableAlpha`. Mỗi phần tử `settings`: `colorValue`, `gradientValue`, `onColorChange`, `onGradientChange`, `label`, `clearable` (spread từ setting, mặc định control là `clearable: false` rồi bị setting ghi đè). `resetAll` gọi `onColorChange()` không tham số khi đang có `colorValue`.

Nếu không truyền đủ bốn khóa `colors`, `disableCustomColors`, `gradients`, `disableCustomGradients`, component tự gọi `useMultipleOriginColorsAndGradients()`, đọc `color.palette.theme` / `default` / `custom`, `color.custom`, `color.customGradient`. Truyền `gradients: []` và `disableCustomGradients: true` mà không truyền `colors` / `disableCustomColors` thì palette và cờ màu tự do của theme vẫn được giữ, tab gradient tắt. Overlay là một màu, không phải gradient.

`InspectorControls`: prop `group` là tên ổn định. `__experimentalGroup` deprecated since 6.2, alternative `group` (trong cùng file 7.1.4). Slot `group: "color"` được core dùng. Handbook README InspectorControls (trunk, đã mở) không liệt kê prop `group`; bằng chứng prop nằm ở source 7.1.4 và ở A6.2.

### 6.3. URL đã mở

- https://developer.wordpress.org/block-editor/getting-started/fundamentals/block-in-the-editor/ — mở được. Last updated 2026-10-14. Supports trước control tay. Inspector là `InspectorControls`. Ví dụ trên trang vẫn là `ColorPalette` trần, không nêu `ColorGradientSettingsDropdown` hay `PanelColorGradientSettings`.
- https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/ — mở được. theme.json v3, WordPress 6.6 trở lên. Last updated 2026-11-25. `settings.color.palette` là mảng `{ name, slug, color }`. `settings.color.custom` mặc định `true`. Settings sinh CSS custom properties dạng `--wp--preset--color--*`.
- https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/ — mở được. Last updated 2026-11-20. Có `useSettings`, `getColorObjectByAttributeValues`, `getColorObjectByColorValue`, `getColorClassName`, `PanelColorSettings` (undocumented). Không có mục `getColorObjectByColorSlug`, `ColorGradientSettingsDropdown`, hay `__experimentalPanelColorGradientSettings`.
- https://raw.githubusercontent.com/WordPress/gutenberg/trunk/packages/block-editor/src/components/inspector-controls/README.md — mở được. Mô tả `InspectorControls` và `InspectorAdvancedControls`. Không có prop `group`.
- https://github.com/WordPress/gutenberg/issues/42692 — mở được. Bình luận youknowriad 2026-11-02: `ColorGradientSettingsDropdown` nằm trong ToolsPanel; panel riêng dùng `PanelColorSettings`; màu của phần tử con đặt cùng panel Color bằng `InspectorControls`, như Social Links. JSX trong comment bị trang gỡ, không chép prop từ đó.
- https://github.com/WordPress/gutenberg/blob/trunk/packages/block-editor/src/components/panel-color-settings/README.md — mở URL, phần source trả về rỗng. Không dùng trang đó làm chữ ký prop.
- https://raw.githubusercontent.com/WordPress/gutenberg/trunk/packages/block-editor/src/components/colors/index.js — 404.
- https://raw.githubusercontent.com/WordPress/gutenberg/trunk/packages/block-editor/src/components/colors-gradients/panel-color-gradient-settings.js — 404.

Không bịa API từ trí nhớ. Chữ ký prop lấy từ `block-editor.js` của WordPress 7.1.4 trên máy này. A6.2 viết `ColorGradientSettingsDropdown` và `getColorObjectByColorSlug`; hai tên đó không có trên runtime 7.1.4. Tên còn sống tương ứng: lớp bọc `__experimentalPanelColorGradientSettings`, và `getColorObjectByAttributeValues`.

### 6.4. Luật áp vào overlay

Overlay là màu của lớp con, không phải nền cả block. Supports `color` của block không quản lớp này. A6.2 vẫn là luật sau khi đối chiếu handbook: slug và custom tách nhau, palette từ editor settings, xóa được, control màu của core trong `InspectorControls` `group="color"`.

Ngoại lệ có chủ đích, lấy từ plan này chứ không phải từ A6.6: khi chưa chọn gì, màu nhìn thấy vẫn `#040c14`, text 84, far 0. Không để lớp kế thừa trong suốt. Attribute không đặt default hex. Đường đọc trả `#040c14` khi không có custom hợp lệ, không có hex cũ, và không có slug hợp lệ.

Text side và Far side là opacity. Giữ `RangeControl`.

### 6.5. Bước 2.1 — overlay không đổi trên màn hình

Dừng trước công thức CSS. Không đổi dải của plan 098/099.

1. `build/index.ts.js` có chuỗi `Overlay color`, `Text side`, và `Far side` (mỗi chuỗi một lần). Cùng file có `--skvn-step-overlay-color`. Control không thiếu trong bundle editor của repo này.
2. `src/step-slider/editor.css` và `build/index.ts.css` dùng `var(--skvn-step-overlay-color, #040c14)` trong `color-mix`. `edit.tsx` gắn style đó lên span overlay khi slide có ảnh. `src/step-slider/style.css` và `build/style-frontend.ts.css` cùng công thức, selector `[style*="--skvn-step-overlay-color"]`. PHP `skvn_marine_blocks_resolve_step_overlay()` in ba biến đó.
3. Không mở được view-source của minhhaifishery.com. Không có file local nào chứng minh HTML live thiếu biến. Nếu trang đang chạy không có biến, đó là bản PHP/CSS chưa lên site, không phải công thức trong repo sai.
4. Không đo `getComputedStyle` trên trình duyệt của site đó. Không ghi `color-mix` là hỏng. Không sửa công thức.

Quan sát thêm, không sửa trong lượt này: editor chỉ dựng span overlay khi có ảnh nền; PHP in span khi hai stop không cùng bằng 0, kể cả khi không có ảnh. Đó không phải bằng chứng view-source, và không phải lý do đổi dải.

Kết luận 2.1: source và bundle trong repo đã nối biến. Không phải “thiếu trong `build/index.ts.js`”. Phần chưa chứng minh được là trang live đã nhận đúng bundle/PHP này. Không sửa CSS.

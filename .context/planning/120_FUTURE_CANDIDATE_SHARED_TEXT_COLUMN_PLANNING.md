# Hộp chữ chung — Hero và Step Slider

**Status:** SOURCE WRITTEN 2026-12-12. Human giao làm trong 1.4.0. Chưa build, chưa đo trang, chưa PASS.  
**Recorded:** 2026-12-11. Lệnh code: 2026-12-12.  
**SemVer:** làm trong **1.4.0**, không bump metadata. Không thay MB-01–MB-09. Current giữ **V1 / 1.4.0 — Marine Blocks Migration**.  
**Nối:** plan 095 (Text column Full screen / Contained trên step slider), plan 106 (padding contained khớp header SKVN Marine), casebook 012 (header Ipsum `alignfull` kéo logo ra mép).

## Đã đọc

CONVENTION: không đọc hết. Hàng CSS frontend đã dùng khi đối chiếu hộp wide. Review contract `docs/standards/block-ui-editor-ux-technical-review-contract.md` mục 1–3 cho bảng acceptance. Không đọc hết file đó.

## 1. Vấn đề

Ảnh phủ hết slide. Heading, đoạn và nút là một hộp. Khi căn trái, mép trái hộp cần trùng mép trái logo. Hai theme không dùng cùng một inset.

Step slider đã có setting **Text column**. Contained đưa hộp vào `--wp--style--global--wide-size` (SKVN Marine 1200px, Wave Tuning 1280px; fallback `1200px` chỉ khi biến vắng) rồi đệm cứng `1rem`, từ 768px là `1.5rem`. Hai số đó trùng `.inside-header` của SKVN Marine. Trên Wave Tuning, header là hàng `alignwide` đệm spacing 40 (`clamp(24px, 2.33vw, 32px)`). Step slider contained trên theme đó đã rộng đúng 1280px nhưng vẫn đệm 24px từ 768px.

Hero không có attribute. Slide đệm `clamp(1.5rem, 5vw, 4rem)`. Hộp chữ `max-width: 72rem`, căn giữa. Trên DOM https://toihoc.whyschools.org/ slide rộng 1903px, chữ tính được khoảng 376px từ mép màn hình, logo khoảng 344px. Chưa đo `getBoundingClientRect` vì trang trả lỗi WordPress.

## 2. Đã chốt

Một hợp đồng cho cả hai block. Block chỉ chọn Full screen hoặc Contained. Theme khai inset. Plugin không lưu pixel.

| Việc | Quyết định |
|---|---|
| Giá trị | `fullscreen`, `contained`. Thiếu hoặc sai = Full screen của block đó |
| Attribute | `textColumn`. Hero thêm mới, default `fullscreen`. Step slider giữ attribute sẵn có |
| Class | `is-text-contained` trên root block, chỉ khi giá trị đúng `contained` |
| Hero nhận class | Preset đã normalize là `hero`. Product showcase và card carousel không nhận class |
| Chiều rộng hộp | `min(100%, var(--wp--style--global--wide-size, 1200px))`, căn giữa, `box-sizing: border-box` |
| Inset | `var(--skvn-text-column-inset, 1rem)`. Từ 768px: `var(--skvn-text-column-inset, 1.5rem)`. Theme đã gán token thì cả hai mốc dùng giá trị theme |
| Wave Tuning | `body { --skvn-text-column-inset: var(--wp--preset--spacing--40); }`. Không selector slider trong theme |
| SKVN Marine | Không khai token. Fallback giữ hành vi contained hiện tại |
| Bài hero đã lưu | Không có key = không class = hình hiện tại (clamp và `72rem`) |
| Canvas | Không gắn `is-text-contained`. Giống step slider hôm nay |
| Ảnh, mũi tên, pagination | Không đổi |
| GeneratePress | Không sửa `themes/generatepress/` |
| Group full-width background | Ngoài plan |

Bác, không làm lại: chép `1rem` / `1.5rem` vào mọi hero; sửa riêng CSS Wave Tuning bằng selector slider; đổi hộp hero mặc định khi chưa có attribute; ưu tiên `--skvn-wide-width` (Wave Tuning không có token này).

## 3. Editor

Hero. Panel **Presentation**, ngay dưới **Slider height**. Một `SelectControl`. Chỉ render khi preset là `hero`.

| | |
|---|---|
| Label | Text column |
| Help | Places the heading, text, and button in the page column. The image still covers the whole slide. |
| Options | Full screen, Contained |
| Lưu | `fullscreen` hoặc `contained` |

Step slider giữ control trong panel **Layout**, dưới Height và Step tab height. Cùng label, cùng hai giá trị, cùng help. Không thêm control, không đổi `edit.tsx` của step slider.

Không ô pixel, không ô wide, không ô padding.

Canvas không gắn class. Step slider đổi Text column chỉ đổi dòng trạng thái `Text Column: Contained`. Hero không thêm dòng trạng thái. Căn trái, giữa, phải giữ control cũ: hero trên từng block con, step slide qua `textPosition`.

## 4. Backend

`src/slider/block.json`: thêm `textColumn`, string, enum `fullscreen` | `contained`, default `fullscreen`. Không migration.

`modules/slider-render/slider-render.php`, chỗ ráp `$class_name` sau class preset: nếu preset là `hero` và attribute đúng chuỗi `contained`, nối `is-text-contained`. Luật normalize giống `marine_blocks_normalize_step_text_column`: chỉ đúng `contained`. Viết hàm cục bộ trong slider render, không gọi sang module step slider. Không ghi width hay padding vào `style`. Không đọc header.

Step slider PHP và `save()` đã gắn class. Không đổi điều kiện, không đổi attribute, không đổi hàm normalize.

## 5. Front

Cổng: `.skvn-slider--hero.is-text-contained` và `.skvn-step-slider.is-text-contained`.

Hero contained, trong `src/slider/style.css`:

- `.skvn-slider--hero.is-text-contained .skvn-slide`: `padding-inline: 0`. Rule này phải thắng `.skvn-slider--hero .skvn-slide` (`clamp(1.5rem, 5vw, 4rem)`), nếu không chữ thụt hai lần. `min-height` và padding dọc của slide giữ.
- `.skvn-slider--hero.is-text-contained .skvn-slide__content`: hộp wide như mục 2, thay `max-width: 72rem`.
- Con trực tiếp giữ `max-width: 48rem`, `margin-inline: 0`. Nút giữ `width: fit-content`. Rule căn giữa và căn phải sẵn có giữ.

Step slider contained, trong `src/step-slider/style.css`: chỉ đổi `padding-inline: 1rem` và nhánh 768px `1.5rem` sang token mục 2. Giữ width wide, `max-width: min(46rem, 100%)` trên con, padding dọc `clamp(4.5rem, 11vh, 7.5rem)`.

Full screen không thêm rule. Hero thiếu class giữ clamp và `72rem`. Step slider thiếu class giữ `clamp(1.25rem, 5vw, 4.5rem)`.

## 6. Theme

`wp-content/themes/wave-tuning/style.css`, một khai báo trên `body`:

`--skvn-text-column-inset: var(--wp--preset--spacing--40)`

Spacing 40 của Ipsum là `clamp(24px, 2.33vw, 32px)`. Theme không viết selector `.skvn-slider` hay `.skvn-step-slider`.

SKVN Marine không sửa.

## 7. Pixel sẽ dịch

| Trường hợp | Kết quả |
|---|---|
| Hero đã lưu, không có `textColumn` | Không đổi |
| Preset khác `hero` | Không đổi, dù attribute có mặt |
| Hero + Contained, Wave Tuning, slide 1903px, wide 1280 | Mép trái heading = mép trái logo: cột 1280 căn giữa, cộng spacing 40 (32px ở bề rộng này). Tính từ DOM: chữ khoảng 376px, logo khoảng 344px. Chưa đo trên trang |
| Hero + Contained, SKVN Marine, từ 768px | Hộp 1200, đệm 1.5rem. Khớp logo khi `--skvn-wide-width` vẫn bằng wide của `theme.json` |
| Step slider Full screen | Không đổi |
| Step slider Contained, SKVN Marine | Không đổi. Token vắng, fallback là số đang chạy |
| Step slider Contained, Wave Tuning | Đệm từ 1.5rem (24px) sang spacing 40 |

Nếu header sống của toihoc vẫn `alignfull` như casebook 012, logo không nằm trên cột 1280. Hàng acceptance Wave Tuning khi đó FAIL. Source header trong repo hiện là `alignwide`. Phải đo trước khi gọi PASS.

## 8. File được sửa khi có lệnh làm

- `wp-content/plugins/marine-blocks/src/slider/block.json`
- `wp-content/plugins/marine-blocks/src/slider/edit.tsx`
- `wp-content/plugins/marine-blocks/modules/slider-render/slider-render.php`
- `wp-content/plugins/marine-blocks/src/slider/style.css`
- `wp-content/plugins/marine-blocks/src/step-slider/style.css`
- `wp-content/themes/wave-tuning/style.css`

Không sửa `src/step-slider/edit.tsx`, `src/step-slider/block.json`, `modules/step-slider-render/step-slider-render.php`, theme SKVN Marine, `themes/generatepress/`, Group full-width background.

## 9. Ngoài phạm vi

- Ô nhập pixel, wide, padding.
- Editor canvas vẽ hộp contained.
- Group, product showcase, card carousel.
- Đo và sửa header toihoc. Plan này giả định hàng header là `alignwide` như source Wave Tuning.
- Đổi `--skvn-wide-width` hay `wideSize` của theme.

## 10. Acceptance

Source viết 2026-12-12. Mọi dòng dưới là **Đã có source / Chờ kiểm chứng**. Không có dòng nào PASS. TC-UI-01 vẫn cần đo trên trang sau khi build.

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Việc cần sửa | Cách kiểm | Evidence |
|---|---|---|---|---|---|---|
| TC-UX-01 | Editor UX | Hero preset `hero` có Text column, Full screen / Contained, không có ô số | Chưa làm. Hero không có control | Select trong Presentation, dưới Slider height | Mở hero, thấy control. Đổi preset sang showcase, control biến mất. Save, reload, giá trị còn | Chưa có |
| TC-UX-02 | Editor UX | Canvas không nhích khi đổi Text column. Step slider giữ hành vi này | Đã có source trên step slider. Hero chưa có setting | Hero không gắn class trên canvas. Không sửa editor step slider | Đổi Contained, hộp trong canvas giữ hình Full screen. Dòng trạng thái step slider vẫn đổi chữ | Chưa kiểm hero |
| TC-UI-01 | Block UI | Hero Contained, chữ trái, Wave Tuning: mép trái heading trùng mép trái logo | FAIL tính từ DOM 1903px, lệch khoảng 32px. Chưa đo sống | Class contained, hộp wide, inset spacing 40, tắt padding slide | `getBoundingClientRect().left` của logo và của `h2`. Desktop có wide 1280 | Chưa đo. Trang toihoc lỗi. Header `alignfull` làm dòng này FAIL |
| TC-UI-02 | Block UI | Hero đã lưu không có `textColumn` giữ clamp và `72rem` | Đã có source của hình hiện tại | Không gắn class khi thiếu key | Trang hero cũ, computed `padding-inline` của slide vẫn là clamp, `max-width` hộp vẫn `72rem` | Chưa kiểm sau khi có source mới |
| TC-UI-03 | Block UI | Preset không phải hero không đổi | Đã có source, chưa có attribute | PHP không gắn class | Showcase hoặc card carousel, root không có `is-text-contained` | Chưa kiểm |
| TC-UI-04 | Block UI | Step slider Contained trên SKVN Marine không đổi pixel | Đã có source `1rem` / `1.5rem` | Token vắng thì fallback đúng hai số đó | Computed `padding-inline` dưới 768px là `1rem`, từ 768px là `1.5rem`. Width vẫn là wide 1200 | Chưa kiểm lại sau khi đổi sang token |
| TC-UI-05 | Block UI | Step slider Contained trên Wave Tuning đệm bằng spacing 40 | Đã có source nhưng đệm `1.5rem` từ 768px | Cùng token với hero | Computed `padding-inline` bằng spacing 40, không phải 24px | Chưa kiểm |
| TC-UI-06 | Block UI | Full screen cả hai block giữ rule cũ | Đã có source | Không thêm rule cho trạng thái thiếu class | Hero: clamp và `72rem`. Step slider: `clamp(1.25rem, 5vw, 4.5rem)` | Chưa kiểm hồi quy |
| TC-UI-07 | Block UI | Ảnh, mũi tên, pagination không đổi chỗ | Đã có source ngoài hộp chữ | Selector contained không đụng các phần đó | So vị trí cụm điều khiển trước và sau, hero Contained, mũi tên bottom-center | Chưa kiểm |
| TC-TECH-01 | Technical | Chỉ chuỗi `contained` gắn class. Thiếu, rỗng, chuỗi khác: không class | Step slider đã có source. Hero chưa | Hàm normalize ở slider render, cùng luật | Render với thiếu key, `fullscreen`, `Contained`, `wide`. Chỉ `contained` có class | Chưa có test hero |
| TC-TECH-02 | Technical | HTML không có width hay padding inline từ setting này | Chưa làm ở hero | Không ghi `style` cho hai số đó | View source root slider Contained | Chưa kiểm |
| TC-TECH-03 | Technical | Fallback `1200px` chỉ khi `--wp--style--global--wide-size` vắng | Step slider đã đọc biến. Hero chưa | Cùng biểu thức trên hero contained | Wave Tuning computed width hộp 1280. SKVN 1200 | Chưa kiểm hero |

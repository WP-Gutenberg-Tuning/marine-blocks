# Font size 6XL / 7XL — thêm bậc trước, custom size để 1.4.x

**Status:** Source đã viết 2026-11-27 (lệnh “ok bám plan và làm”). Acceptance FS-UI-01/02, FS-UX-01, FS-TECH-01/02 vẫn **Chưa làm** / chờ kiểm chứng trên editor — không phải runtime PASS. Chưa gán SemVer, không bump metadata.  
**Recorded:** 2026-11-27. Human: thêm 6xl và 7xl vào list preset trước; `customFontSize` sửa trong **1.4.x**.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25 (convention gap, DP-12, hover marker 089/090).

## Đã đọc

CONVENTION: Chỉ mục đọc, A5.4, A5.5 (hàng “Thêm setting màu, chữ, khoảng cách”). Không đọc hết CONVENTION. Không thêm control Inspector.

## 1. Việc plan này làm

Font size của Heading và Paragraph trên canvas là control core. `theme.json` có 9 preset. Core chỉ vẽ hàng nút khi có tối đa 5 cỡ, nên UI thành một select đổ cả list. Thứ tự list không theo kích thước: Display `4rem` nằm giữa XL `1.25rem` và 2XL `1.5rem`. Trần giá trị thực là Display `4rem`, nhưng dòng cuối dropdown là 5XL `3rem`.

Đợt này thêm hai bậc lớn hơn Display và sắp lại list theo size tăng dần. Chọn dòng dưới là chữ lớn hơn. Không bật ô số tự do.

## 2. Đã chốt — không hỏi lại lúc code

| Slug | Tên | Size | Vai trò |
|---|---|---|---|
| `6xl` | 6XL | `4.5rem` (72px) | Một bậc trên Display `4rem` |
| `7xl` | 7XL | `6rem` (96px) | Bậc trên 6XL |
| `8xl` | 8XL | `8rem` (128px) | Bậc trên 7XL, cho mặt chữ thanh kiểu Playfair. Thêm 2026-11-28. H1/H2 không đổi |

Không dùng thang Tailwind `3.75rem` / `4.5rem` cho cặp này. `3.75rem` nhỏ hơn Display `4rem` nên không nâng trần.

Thứ tự dropdown sau khi sửa, từ nhỏ tới lớn:

| Tên | Size | Slug giữ nguyên |
|---|---|---|
| Small | 0.875rem | `sm` |
| Base | 1rem | `base` |
| Large | 1.125rem | `lg` |
| XL | 1.25rem | `xl` |
| 2XL | 1.5rem | `2xl` |
| 3XL | 1.875rem | `3xl` |
| 4XL | 2.25rem | `4xl` |
| 5XL | 3rem | `5xl` |
| Display | 4rem | `display` |
| 6XL | 4.5rem | `6xl` |
| 7XL | 6rem | `7xl` |

Slug và size của chín preset cũ không đổi. Bài đã lưu `has-5xl-font-size` hoặc `var:preset|font-size|display` giữ nguyên cỡ. Không migration.

Cỡ mặc định phần tử không đổi:

- H1 vẫn `5xl` (`3rem`)
- H2 vẫn `4xl` (`2.25rem`)
- H3 vẫn `3xl`
- H4 vẫn `2xl`

6XL và 7XL chỉ xuất hiện khi người dùng chọn trong Font size. Không gán chúng làm cỡ mặc định của heading.

## 3. `customFontSize` — không đụng trong đợt này

Trong `theme.json`, `"customFontSize": "false"` đang nằm ở `styles.typography`. Khóa đúng của core là `settings.typography.customFontSize`, kiểu boolean. Khóa đang ghi không tắt ô custom và cũng không phải chỗ sửa.

Sửa trong **1.4.x**: chuyển sang `settings.typography.customFontSize` boolean, rồi quyết định bật hay tắt. Đợt preset không thêm khóa đó, không đổi chuỗi hiện có, không gán số 1.4.0 / 1.4.1 / 1.4.2 / 1.4.3.

Khi 1.4.x bật custom size, list 11 bậc vẫn là select (ngưỡng hàng nút của core là 5). Ô **Set custom size** là lối cho cỡ nằm giữa hai bậc hoặc lớn hơn 7XL. Đợt này chấp nhận select dài hơn hai dòng.

## 4. Ngoài phạm vi

- Size title/details của Collection và Category Grid. Trần title Collection vẫn 2XL (`TITLE_SIZE_OPTIONS`). Comment trong `src/collection/constants.ts` giữ: không đưa display / 3xl / 4xl / 5xl, và không thêm 6xl / 7xl, vào card.
- Ô size H1–H4 của Theme Design (`skvn_typography`). Đó là chuỗi px/rem riêng, không đọc `fontSizes`.
- Margin-bottom của H2 và đoạn văn. Owner vẫn là GeneratePress Customizer.
- GeneratePress `themes/generatepress/`.
- Bump metadata, đổi current milestone, đổi namespace.

## 5. File được sửa khi start

- `wp-content/themes/skvn-marine/theme.json` — sắp `settings.typography.fontSizes` theo bảng mục 2 và thêm hai mục cuối.

Không sửa `style.css`. WordPress sinh `--wp--preset--font-size--6xl` và `--wp--preset--font-size--7xl` từ `theme.json`. Không sửa plugin, không sửa allowlist card.

## 6. Acceptance

Source đã nằm trong `theme.json`. Acceptance vẫn **Chưa làm** cho đến khi kiểm trên editor. Chưa có runbook. Reload editor, không cần build plugin.

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Việc cần sửa | Cách kiểm | Evidence |
|---|---|---|---|---|---|---|
| FS-UI-01 | Block UI | Dropdown Font size của Heading có 6XL `4.5rem` và 7XL `6rem` ở cuối, sau Display | Đã có source. Chưa kiểm editor | Thêm hai preset | Chọn Heading, mở Font size | Ảnh list; computed font-size `4.5rem` rồi `6rem` |
| FS-UI-02 | Block UI | Các dòng từ Small tới 7XL đi theo size tăng. Display đứng sau 5XL, trước 6XL | Đã có source. Chưa kiểm editor | Đổi thứ tự mảng, không đổi slug/size cũ | Đọc thứ tự dropdown | Ảnh list đủ 11 dòng |
| FS-UX-01 | Editor UX | Heading đang là H2 mặc định vẫn 4XL cho đến khi chọn 6XL hoặc 7XL. Save và reload giữ slug đã chọn | Đã có source (`styles.elements` không đổi). Chưa kiểm editor | Không sửa `styles.elements` | Heading mới và heading đã gán 6XL, save, reload | Markup `fontSize` slug; cỡ sau reload |
| FS-TECH-01 | Technical | Chín preset cũ giữ slug và size. Không có attribute mới | Đã có source trong `theme.json` | Chỉ sắp và nối hai object | Diff `theme.json` | Slug cũ không đổi giá trị |
| FS-TECH-02 | Technical | Card Collection/Category không có lựa chọn 6XL hoặc 7XL | Allowlist không sửa, vẫn dừng ở 2XL / xl. Chưa mở editor xác nhận | Không sửa constants | Mở card, xem Name/Title size | Select không có 6XL, 7XL |

## 7. Lịch

Preset: source đã viết 2026-11-27. SemVer của đợt preset **chưa gán**. Không gắn vào acceptance 1.3.25.

`customFontSize`: kho **1.4.x**. Không lấy số đã chốt 1.4.0 Migration → 1.4.1 Setup UI → 1.4.2 Layout/Quote Validation → 1.4.3 Map. Human chốt `x` khi sang 1.4.

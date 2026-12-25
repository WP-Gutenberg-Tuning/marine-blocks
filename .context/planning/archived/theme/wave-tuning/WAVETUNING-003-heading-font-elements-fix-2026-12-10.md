# WAVETUNING-003 — Heading font riêng cho WaveTuning: body Inter, heading Besley

- **Ngày:** 2026-12-10
- **Site:** `toihoc.whyschools.org` — WordPress 7.2, parent Ipsum, child WaveTuning 0.1.0
- **Nhánh đã review gần nhất:** `feature/marine-blocks-wave-tuning`, remote `SK-Vietnam-Fishery/skvn-marine`, base `origin/main` `c76f4aa`, head `e754075` (2 commit, 20–22 file, xem `WAVETUNING-001-review-branch-2026-12-10.md`)
- **Loại việc:** Sửa `theme.json` của child theme. Không sửa template, không sửa PHP, không sửa plugin.
- **Trạng thái:** Brief cho coding agent. Chưa code, chưa chốt deploy.

## §0. Quyết định đã chốt — KHÔNG mở lại

Lấy từ `WAVETUNING-001-answers-2026-12-09.md` §3 và `WAVETUNING-001-review-branch-2026-12-10.md` §0:

1. Body **Inter**, heading **Besley** cho cả **h1–h6**. Không tách h4–h6 sang sans.
2. Không thêm Instrument Serif, không thêm file font mới. Besley đã có sẵn trong Ipsum, tự host bằng `fontFace` trong parent.
3. Font chỉ khai trong `theme.json` + style variation. Không dùng Customizer, Google Fonts link, `theme_mod`.
4. Content width `760px`, wide `1280px` — không đổi trong task này.
5. Giữ nguyên style variation của Ipsum. Không đổi tên, không xóa variation Paper / Ink / Tide của WaveTuning.

Nếu agent thấy một trong 5 điểm trên mâu thuẫn với code hiện tại, báo lại và DỪNG ở điểm đó, không tự đổi quyết định.

## §1. Vấn đề người dùng báo (2026-12-10 16:00)

Ảnh chụp panel **Styles > Typography** trong Site Editor:

- **TYPESETS:** 6 ô `Aa` ở trên.
- **FONTS:** danh sách Archivo, Archivo Condensed, Besley, Inter, JetBrains Mono, Manrope, STIX Two Text, mỗi font 1–2 variant.
- **ELEMENTS:** chỉ có **một** ô duy nhất là **Text**. Không có ô **Headings**.
- **FONT SIZES** và **TEXT SHADOWS:** có, không liên quan.

Người dùng hỏi: vì sao chỉ chỉnh được font của content, không chỉnh được font của heading?

Trả lời ngắn: không phải người dùng bấm sai. Ở trạng thái hiện tại, heading không có `fontFamily` riêng nên nó kế thừa font của body, và panel Typography không hiện mục Headings để chỉnh riêng.

## §2. Nguyên nhân gốc — bằng chứng đã đọc

Nguồn: `theme.json` của Ipsum trong WordPress 7.2-beta2, đọc ngày 2026-12-10 qua CoreFiles:

- `https://corefiles.mysites.guru/pretty/wordpress/7.2-beta2/wp-content/themes/ipsum/theme.json`

### 2.1 Ipsum mặc định là hệ một font cho cả site

| Vị trí trong `theme.json` | Giá trị đã đọc | Kết luận |
|---|---|---|
| `styles.typography.fontFamily` | `var(--wp--preset--font-family--inter)` | Font body = Inter, đồng thời là font mặc định cho toàn site |
| `styles.elements.heading.typography` | Chỉ `fontWeight: 500`, `lineHeight: calc(1em + 0.5rem)` — **không có `fontFamily`** | Heading không có font riêng |
| `styles.elements.h1` … `h6` | Chỉ `fontSize` và `letterSpacing` (h1–h3) hoặc chỉ `fontSize` (h4–h6) — **không có `fontFamily`** | Không cấp nào có font riêng |
| `styles.blocks.core/heading` | Chỉ `spacing.margin` — **không có `typography`** | Block Heading cũng không có font riêng |

### 2.2 Typography variation của Ipsum cũng chỉ đổi một font

File `styles/typography/besley.json` của Ipsum:

- `https://corefiles.mysites.guru/pretty/wordpress/7.2-beta2/wp-content/themes/ipsum/styles/typography/besley.json`
- Nội dung `styles` duy nhất là:
  ```json
  "styles": {
    "typography": {
      "fontFamily": "var(--wp--preset--font-family--besley)"
    }
  }
  ```
- Tức là chọn typeset Besley sẽ đổi **cả body lẫn heading** sang Besley. Đây là thiết kế của Ipsum, không phải lỗi. Vì vậy **không được dùng typeset làm cách sửa** cho yêu cầu "body Inter, heading Besley".

### 2.3 Phân biệt 3 chỗ dễ nhầm

1. **`FONTS` trong ảnh không phải chỗ gán font.** Đó là Font Library: danh sách font đã cài và số variant. Bấm vào một font ở đó không đổi font cho heading hay body.
2. **`TYPESETS` ở trên không phải font heading riêng.** Mỗi typeset là một typography variation, đổi font cho toàn site.
3. **`styles.blocks.core/heading` không bằng `styles.elements.heading`.** Style block Heading chỉ áp cho các block Heading, không áp cho Post Title hay Site Title (các thẻ `h1` nhưng không phải block Heading). Muốn đổi font cho **mọi** `h1`–`h6` ở mọi nơi, phải dùng `styles.elements.heading`.

## §3. Thay đổi yêu cầu — đúng một chỗ

Thêm `fontFamily` cho heading vào `theme.json` của **child WaveTuning** (`wp-content/themes/wave-tuning/theme.json`), tại `styles.elements.heading`:

```json
"styles": {
  "typography": {
    "fontFamily": "var(--wp--preset--font-family--inter)",
    "fontSize": "var(--wp--preset--font-size--medium)",
    "fontWeight": "400",
    "lineHeight": "1.6"
  },
  "elements": {
    "heading": {
      "typography": {
        "fontFamily": "var(--wp--preset--font-family--besley)"
      }
    }
  }
}
```

Lưu ý khi viết code:

- Chỉ thêm `typography.fontFamily` vào `elements.heading`. **Giữ nguyên** `fontWeight` và `lineHeight` đã có của Ipsum ở đó, và **giữ nguyên** `fontSize` / `letterSpacing` của `elements.h1` … `h6`.
- **Không** đặt `fontSize` trên `elements.heading` — đặt size ở đó sẽ áp cho mọi cấp heading.
- Dùng dạng `var(--wp--preset--font-family--besley)`, không ghi tên font trực tiếp (`"Besley", serif`) và không ghi hex trong `styles`.
- Không đổi `settings.typography.fontFamilies`. Besley, Inter và các font khác đã khai sẵn trong parent Ipsum.
- Không tạo thêm file `styles/typography/*.json` cho việc này, trừ khi phát hiện child hiện tại đang dùng variation để gán font heading — nếu vậy báo lại trước khi làm.

## §4. KHÔNG làm

- Không sửa trong Site Editor rồi coi như xong. Thay đổi trong Site Editor chỉ lưu vào database của một site (`wp_global_styles`), không vào theme, không version control, không mang sang site khác.
- Không đổi font bằng Custom CSS trong Site Editor hay trong `style.css`.
- Không thêm Google Fonts link, không thêm file `.woff2` mới, không thêm Instrument Serif.
- Không đổi `styles.blocks.core/heading` thay cho `styles.elements.heading`.
- Không đổi body sang Besley để "cho heading thành Besley".
- Không đổi tên, xóa hay tạo thêm style variation Paper / Ink / Tide.
- Không sửa template, pattern, `functions.php`, plugin `skvn-marine-blocks`.

## §5. Các bước agent phải làm

### Bước 1 — Đọc trước, không code ngay

1. Lấy code WaveTuning từ nhánh `feature/marine-blocks-wave-tuning` (head `e754075`), không dùng bản local `~/workspace/skvn-marine/wp-content/themes/` vì thư mục đó không có `wave-tuning`.
2. Đọc `wp-content/themes/wave-tuning/theme.json` và ghi lại:
   - `version` là 2 hay 3.
   - `styles.typography.fontFamily` hiện tại.
   - `styles.elements.heading` hiện tại có gì (đã có `fontFamily` chưa, hay chỉ có `fontWeight` / `lineHeight` như Ipsum).
   - `styles.elements.h1` … `h6` hiện tại.
   - `styles.blocks.core/heading` hiện tại.
3. Liệt kê các file trong `wave-tuning/styles/`, `styles/colors/`, `styles/typography/` (nếu có) và cho biết có file nào đang gán font cho heading không.
4. Kiểm tra Global Styles đã lưu trên staging: đọc post `wp_global_styles` của theme đang active, cho biết nó có `styles.elements.heading.typography.fontFamily` hay không. Nếu có, ghi rõ giá trị đó và báo lại — **không tự ghi đè**.

### Bước 2 — Sửa

1. Thêm `fontFamily: var(--wp--preset--font-family--besley)` vào `styles.elements.heading.typography` trong `theme.json` của WaveTuning, theo §3.
2. Chạy kiểm tra JSON hợp lệ (`jq empty` hoặc tương đương). WordPress bỏ qua file JSON lỗi cú pháp.
3. Chạy `php -l` cho mọi file PHP đã chạm (nếu có chạm — task này dự kiến không chạm PHP nào).

### Bước 3 — Kiểm chứng trên staging (WordPress 7.2 + Ipsum + WaveTuning)

1. Mở **Appearance > Editor > Styles > Typography > Elements** — mục **Headings** phải xuất hiện, bên cạnh **Text**.
2. Bấm **Headings** — font hiển thị phải là **Besley**.
3. Bấm **Text** — font hiển thị phải là **Inter**.
4. Xem trước một bài viết: tiêu đề bài (Post Title, `h1`), các `h2`, `h3` trong nội dung, và `h4`–`h6` ở cỡ nhỏ đều phải là Besley; đoạn văn bản thường phải là Inter.
5. Chọn thử một typeset khác ở trên cùng rồi quay lại typeset mặc định — ghi lại hành vi quan sát được, vì typeset của Ipsum đổi font toàn site và có thể ghi đè font heading đã lưu trong database. Nếu typeset làm mất Besley của heading, báo lại, không tự sửa typeset trong task này.
6. Kiểm tra ở 390px và 768px: không có tràn ngang do font gây ra (không yêu cầu đổi layout trong task này).

## §6. Tiêu chí nghiệm thu

- [ ] `theme.json` của WaveTuning có `styles.elements.heading.typography.fontFamily = var(--wp--preset--font-family--besley)`.
- [ ] `styles.typography.fontFamily` vẫn là Inter.
- [ ] `elements.h1` … `h6` vẫn giữ `fontSize` / `letterSpacing` như trước, không bị xóa khi merge child.
- [ ] Không có file font mới, không có Google Fonts link, không có Customizer / `theme_mod` mới.
- [ ] Panel Typography > Elements hiện cả **Text (Inter)** và **Headings (Besley)** trên staging.
- [ ] Frontend staging: Post Title và `h2`–`h6` render Besley, paragraph render Inter (kiểm tra bằng DevTools Computed `font-family`, không chỉ nhìn bằng mắt).
- [ ] `php -l` pass cho mọi file PHP đã chạm (nếu có).
- [ ] Báo cáo ghi rõ: file nào đã sửa, dòng nào, giá trị cũ / mới, và kết quả kiểm tra ở §5 Bước 3 từng mục pass hay fail.

## §7. Điều chưa biết — agent phải báo, không tự đoán

1. Code trên nhánh `e754075` đã có `styles.elements.heading.typography.fontFamily` hay chưa? File review ngày 10/12 ghi là có ý định này, nhưng ảnh người dùng gửi cho thấy site đang chạy chưa có mục Headings. Có thể code chưa deploy, hoặc Global Styles trong database đang ghi đè `theme.json`.
2. Global Styles đã lưu trên staging / live có `fontFamily` cho heading không? Nếu có, giá trị đó là gì, và sau khi sửa `theme.json` thì site có cần chọn lại variation / reset Global Styles không?
3. Khi chọn một typeset của Ipsum (ví dụ Archivo), font heading có bị đổi theo body không? Hành vi này quyết định xem có cần thêm việc riêng cho typeset hay không — task này **không** bao gồm việc sửa typeset, chỉ báo cáo quan sát.

## §8. Tài liệu tham khảo

- `WAVETUNING-001-answers-2026-12-09.md` §3 — quyết định font (body Inter, heading Besley, bỏ Customizer).
- `WAVETUNING-001-review-branch-2026-12-10.md` §0, §2.4 — chốt heading Besley cho cả h1–h6, không tách h4–h6.
- Ipsum `theme.json` (WordPress 7.2-beta2) — `https://corefiles.mysites.guru/pretty/wordpress/7.2-beta2/wp-content/themes/ipsum/theme.json`
- Ipsum `styles/typography/besley.json` — `https://corefiles.mysites.guru/pretty/wordpress/7.2-beta2/wp-content/themes/ipsum/styles/typography/besley.json`
- Theme Handbook, Theme Structure (`styles/` = Style Variations) — `https://developer.wordpress.org/themes/core-concepts/theme-structure/`
- WordPress Developer Blog, Mixing and matching styles, colors, and typography in WordPress 6.6 — `https://developer.wordpress.org/news/2024/07/mixing-and-matching-styles-colors-and-typography-in-wordpress-6-6/`

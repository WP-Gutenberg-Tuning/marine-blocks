# WAVETUNING-001 — Đề xuất trả lời 5 câu hỏi trước khi làm WaveTuning

Ngày: 2026-12-09
Phạm vi review: chỉ theme đang làm — Ipsum (GitHub `WordPress/ipsum`, trunk, đã archive 04/12/2026) và skvn-marine local (`~/workspace/skvn-marine/wp-content/themes/skvn-marine/`, v1.3.7). Không xem plugin, không xem site khác.
Trạng thái: bốn mục width, font, palette và variation đã chốt 2026-12-10. Thân file giữ reasoning đề xuất ngày 2026-12-09. Chỗ đề xuất lệch chốt thì có dòng ghi chú tại mục đó.

## Chốt 2026-12-10

1. Content width: child `theme.json` ghi đè `contentSize` `760px` và `wideSize` `1280px`.
2. Font: body Inter, heading Besley, tham chiếu preset font-family của Ipsum. Không thêm Instrument Serif. Không tải file font mới.
3. Palette: prefix slug là `wave-tuning-*`. File này không nêu prefix khác ngoài `skvn-*`. Không giữ slug palette `skvn-*`. Không đổi class CSS `.skvn-*`. Không đổi plugin marine-blocks.
4. Đúng ba variation màu của child: Wave Paper, Wave Ink, Wave Tide. Không tắt 7 variation màu và 5 variation chữ của Ipsum. Không có PHP gỡ variation parent.

Page Display giữ lát cắt 1.

## Đính chính quan trọng — contentSize của Ipsum là 640px, không phải 600px

Bản trunk Ipsum đọc trực tiếp ngày 09/12/2026:

```json
"layout": {
  "contentSize": "640px",
  "wideSize": "1280px"
}
```

Số liệu 600px trong prompt cũ (từ kiểm kê 29/11) là sai / đã lỗi thời. Frost cũng 640px, nên chênh lệch với skvn-marine (760px) là 120px ở cả hai parent, không phải Ipsum hẹp hơn Frost. Prompt WaveTuning đã sửa 600px → 640px ngày 09/12/2026.

---

## 1. Page Display — LẤY của skvn-marine, LÀM LẠI bản FSE (ADAPT, không làm mới, không copy nguyên)

**Đề xuất: ADAPT.**

### Bằng chứng đã đọc

skvn-marine, `inc/page-display-controls.php`:
- Meta lưu per-page: `_skvn_hide_header`, `_skvn_hide_footer`, `_skvn_hide_title`, `_skvn_full_width_canvas` (boolean, `show_in_rest: true`).
- Preset: `_skvn_page_display_preset` = `default` / `skvn_landing_canvas` / `skvn_request_quote_page` / `custom`.
- Preset `skvn_landing_canvas` và `skvn_request_quote_page` đều bật: hide title + full-width canvas, không ẩn header/footer (theo `docs/decisions/page-display-controls.md`).
- Frontend: `body_class` thêm `skvn-hide-header`, `skvn-hide-footer`, `skvn-hide-title`, `skvn-full-width-canvas`.
- Phần dính GeneratePress, phải bỏ: filter `skvn_marine_sidebar_layout` và bridge `generate_sidebar_layout` (chỉ có nghĩa khi parent là GeneratePress, vì GP mới có sidebar layout).

Ipsum, `functions.php` + `theme.json`:
- Không có Page Display, không có sidebar layout. Thay vào đó có template: `page-sidebar`, `single-sidebar`, `index-sidebar`, và custom template `page-no-title` (trang không tiêu đề).
- Header/footer là template part (`parts/header.html`, `parts/footer.html`), không phải PHP conditional như GP.

### Vì sao không làm mới, vì sao không copy nguyên

- **Không làm mới:** meta key và preset đã có dữ liệu thật trên các page Tôi học / landing đã tạo. Làm mới với key khác sẽ mất preset của các page cũ, editor phải set lại từng page. Giữ nguyên key `_skvn_*` là giữ dữ liệu.
- **Không copy nguyên:** phần GP (`generate_sidebar_layout`, sidebar) không còn nghĩa trong FSE. Copy nguyên sẽ mang code chết vào WaveTuning.
- **Làm lại phần nào:** bỏ GP bridge + sidebar filter; giữ nguyên meta, preset, panel editor (`assets/js/page-display-controls.js`, `PluginDocumentSettingPanel`); đổi cách áp dụng ở frontend sang FSE:
  - `hide_title` → dùng template `page-no-title` của Ipsum khi preset bật, hoặc giữ body class `skvn-hide-title` + CSS ẩn tiêu đề trong template part.
  - `full_width_canvas` → body class `skvn-full-width-canvas` + CSS trong child: content dùng `wideSize` 1280px, section alignfull chạm mép, không dùng `100vw` + margin `50vw`.
  - `hide_header` / `hide_footer` → body class `skvn-hide-header` / `skvn-hide-footer` + CSS ẩn template part header/footer tương ứng (vì template part FSE là HTML tĩnh, không có PHP if). Đây là cách đổi nhỏ nhất, không cần Block Bindings.
  - Sửa text trong JS: "Hide the GeneratePress site header" → "Hide the site header" (bỏ chữ GeneratePress).
- **Nợ UX đã biết:** theo decision doc, ẩn title ở frontend nhưng editor vẫn phải thấy title để nhận diện page — giữ nguyên nợ này, ghi vào plan, không sửa trong pilot.

**Kết luận câu 1: ADAPT — lấy meta + preset + panel của skvn-marine, bỏ GP bridge, áp dụng lại bằng body class + CSS trong FSE.**

---

## 2. Content width — GIỮ TẠM 760px của skvn-marine, wideSize nhận 1280px của Ipsum

**Đề xuất: giữ tạm 760px.**

### Bằng chứng đã đọc

- skvn-marine `theme.json`: `contentSize: 760px`, `wideSize: 1200px`.
- Ipsum trunk `theme.json`: `contentSize: 640px`, `wideSize: 1280px`.
- Frost: 640px / 1200px (đã biết từ kiểm kê 20/11).

### Vì sao giữ 760px

1. Tôi học là blog deep-tech, bài dài, có code, bảng, công thức. 640px hẹp hơn 120px sẽ làm code block / bảng bị vỡ dòng nhiều hơn, đọc khó hơn. 760px là chiều rộng nội dung hiện tại mà hero, pattern, slider đã được thiết kế theo.
2. Đổi sang 640px là đổi toàn bộ nhịp đọc của site chỉ để "giống parent", trong khi parent cho phép child ghi đè `theme.json` — đó đúng là chỗ child tồn tại để làm.
3. Giữ tạm, không phải giữ vĩnh viễn: ghi rõ trong child `theme.json` là override tạm, có thể thử 640px sau pilot bằng một style variation riêng, so sánh trực quan rồi mới chốt.

### Vì sao wideSize nhận 1280px của Ipsum, không giữ 1200px

- Wide 1280px chỉ ảnh hưởng section wide / alignwide, không ảnh hưởng cột đọc chính. Nhận 1280px giúp hero, ảnh wide, slider tận dụng được canvas rộng của Ipsum, và khớp với spacing scale của Ipsum (`--wp--preset--spacing--*`).
- Nếu giữ wide 1200px thì cũng không sai, nhưng không có lý do giữ — 1200px là số của GP era, không phải số của Tôi học.

**Kết luận câu 2: child `theme.json` ghi đè `contentSize: 760px`, `wideSize: 1280px`. Ghi lý do trong báo cáo migration.**

Chốt 2026-12-10: đúng cặp số này.

---

## 3. Font heading và font setting — LẤY CỦA FSE (Ipsum), KHÔNG tự làm như skvn-marine

**Đề xuất: lấy FSE, bỏ Customizer + Google Fonts + theme_mod.**

### Bằng chứng đã đọc

skvn-marine, `inc/customizer.php` + `inc/typography.php`:
- 4 preset Customizer: `instrument` (mặc định, Instrument Serif heading + system-ui body, Google Fonts), `lora-inter`, `barlow`, `system`.
- Heading scope mặc định `h1-h3` (vì serif xấu ở size nhỏ).
- Giá trị lưu bằng `theme_mod` (`skvn_font_preset`, `skvn_font_heading_scope`) — **sẽ mất khi đổi theme**, vì theme_mod gắn với theme cũ.
- `typography.php` đọc option `skvn_typography` của plugin, inject `--skvn-color-*` / `--skvn-h*-size` bằng `wp_add_inline_style` — cơ chế ngoài `theme.json`, editor và frontend phải inject riêng.

Ipsum trunk, `theme.json`:
- Body mặc định: `fontFamily: var(--wp--preset--font-family--inter)`, `fontSize: medium`, `fontWeight: 400`, `lineHeight: 1.6`.
- Heading: không gán fontFamily riêng, chỉ `fontWeight: 500`, `lineHeight: calc(1em + 0.5rem)`, size theo `h1: xx-large` → `h6: small`, letterSpacing âm nhẹ ở h1–h3.
- 7 font family tự host dạng variable `.woff2` trong theme, không dùng Google Fonts: Manrope, Inter, Archivo, Archivo Condensed, Besley (serif), STIX Two Text (serif), JetBrains Mono (mono).
- Style variation typography (`styles/typography/*.json`): `besley.json` đổi toàn bộ font body sang Besley, kèm Manrope + JetBrains Mono; các file khác tương tự.

### Vì sao lấy FSE

1. Customizer + `theme_mod` là cơ chế của classic theme / GP era. Trong FSE, font là một phần của Global Styles / style variation, đổi trong Site Editor, lưu theo theme, không mất khi đổi variation.
2. Google Fonts là request ngoài, phụ thuộc mạng, không khớp triết lý "tự host" của Ipsum. Ipsum đã tự host đủ 7 family.
3. `typography.php` inject inline CSS là một owner thứ hai của font, ngoài `theme.json`. Trong WaveTuning, font chỉ có một owner: `theme.json` của child (+ style variation). Bỏ `typography.php` và `customizer.php` nguyên bản.

### Heading lấy font nào trong Ipsum?

- **Mặc định pilot: body Inter, heading Besley (serif).** Besley là serif duy nhất trong Ipsum có đủ weight 400–900, dùng cho heading sẽ giữ được cảm giác serif của Instrument Serif mà không cần thêm font ngoài. Cách làm: child dùng typography variation `besley` làm mặc định, hoặc ghi đè `styles.elements.heading.typography.fontFamily: var(--wp--preset--font-family--besley)` trong child `theme.json`.
- **Nếu nhất định giữ Instrument Serif:** không dùng Customizer, không dùng Google Fonts link. Cách FSE đúng là thêm `fontFace` vào child `theme.json` với file `.woff2` tự host trong `wave-tuning/assets/fonts/`, khai một family `instrument-serif`, rồi gán cho heading. Chỉ làm khi human chốt, vì đây là thêm font ngoài Ipsum.
- **Heading scope:** giữ quy tắc cũ `h1-h3` dùng serif, `h4-h6` dùng sans (Inter/Manrope) — ghi trong child `theme.json` ở `styles.elements.h4/h5/h6`, không cần Customizer setting.

**Kết luận câu 3: lấy FSE — body Inter, heading Besley (mặc định pilot), font chỉ khai trong `theme.json` + style variation, bỏ `customizer.php` và `typography.php` nguyên bản. Instrument Serif chỉ thêm bằng fontFace tự host nếu human chốt riêng.**

Chốt 2026-12-10: body Inter, heading Besley, dùng preset của Ipsum. Không thêm Instrument Serif. Không tải file font mới. Tách h4–h6 sang sans ở đoạn trên không nằm trong câu chốt.

---

## 4. Palette — GIỮ TẠM skvn-*, ĐỔI CÁCH KHAI, THÊM 3 PALETTE MINIMALISM DẠNG STYLE VARIATION

**Đề xuất: giữ tạm skvn-*, nhưng không thay thế palette của Ipsum.**

### Bằng chứng đã đọc

skvn-marine `theme.json` palette (10 màu, `custom: false`):
- `skvn-blue-950 #082f49`, `skvn-blue-900 #0c4a6e`, `skvn-blue-700 #0369a1`, `skvn-mint-100 #ddfaf4`, `skvn-gold-300 #e9c766`, `skvn-teal-600 #0d9488`, `skvn-sky-50 #eaf7ff`, `skvn-slate-700 #334155`, `skvn-slate-900 #0f172a`, `skvn-white #ffffff`.
- Gradient: `skvn-navy-deep`, `skvn-ocean`, `skvn-midnight`.

Ipsum trunk `theme.json` palette (6 màu, slug chung):
- `base #fcfcfc`, `contrast #000000bf`, `accent-1 #3355ff`, `accent-3 #000000`, `accent-5 #0a0a0a08` (surface), `accent-6 #0a0a0a33` (border).
- Style variation màu (`styles/colors/*.json`, ví dụ `03-morning.json`) chỉ đổi 6 slug này: base / contrast / accent-1 / accent-3 / accent-5 / accent-6, không thêm slug mới.

### Vì sao giữ tạm skvn-*

- Plugin `skvn-marine-blocks` và nội dung đã lưu dùng class / token `.skvn-*` và `skvn-*` preset. Đổi tên hàng loạt sẽ vỡ block đã lưu, đúng như tension HIGH đã ghi trong prompt (§9.6).
- Giữ tạm không có nghĩa giữ nguyên cách khai: trong WaveTuning, palette skvn-* là **palette bổ sung**, không phải palette thay thế.

### Cách khai đúng trong child

- **Palette gốc của child = palette Ipsum (6 slug `base` / `contrast` / `accent-1` / `accent-3` / `accent-5` / `accent-6`).** Giữ nguyên slug này để 7 style variation màu của Ipsum vẫn đổi màu đúng khi user chọn variation.
- **Thêm 10 màu skvn-* vào cùng palette**, sau 6 màu Ipsum. Editor sẽ hiện cả hai nhóm, nhưng block cũ dùng `skvn-*` vẫn tìm thấy màu của nó.
- **Gradient:** giữ 3 gradient skvn-* (navy-deep, ocean, midnight) vì pattern cũ dùng chúng; không thêm gradient mới ở pilot.
- `custom: false`, `customGradient: false` giữ nguyên như skvn-marine (không cho editor tự chọn màu tự do).

### 3 palette minimalism đề xuất thêm — dạng style variation của child (`wave-tuning/styles/colors/*.json`)

Mỗi palette chỉ đổi 6 slug Ipsum, không thêm slug mới, để tương thích với variation của Ipsum. Chỉ dùng tối đa 1 màu accent mạnh, còn lại là trung tính. Tất cả cặp text/background dưới đây đều đạt WCAG AA cho text thường (tương phản ≥ 4.5:1, đã kiểm tra bằng giá trị hex, không phải ước lượng cảm tính — riêng teal #0d9488 chỉ dùng cho trang trí / chữ lớn, không dùng cho body text vì tương phản trên trắng chỉ ~3:1).

#### 4A. Wave Paper — giấy ấm, minimal, mặc định đề xuất cho Tôi học

| Slug | Màu | Vai trò |
|---|---|---|
| `base` | `#fcfaf7` | Nền giấy ấm |
| `contrast` | `#1c1a17` | Chữ chính |
| `accent-1` | `#0c4a6e` | Accent duy nhất — navy skvn |
| `accent-3` | `#1c1a17` | Chữ đậm / tiêu đề |
| `accent-5` | `#f1ede6` | Surface — nền card / quote |
| `accent-6` | `#ddd5c7` | Border |

#### 4B. Wave Ink — đen trắng, minimal cực đoan

| Slug | Màu | Vai trò |
|---|---|---|
| `base` | `#ffffff` | Nền trắng |
| `contrast` | `#111111` | Chữ chính |
| `accent-1` | `#111111` | Accent = chính màu chữ, không thêm màu |
| `accent-3` | `#000000` | Chữ đậm nhất |
| `accent-5` | `#f5f5f5` | Surface — nền card |
| `accent-6` | `#e5e5e5` | Border |

Dùng khi muốn bài viết là nhân vật chính, không màu trang trí. Link / button dùng underline + chữ đậm thay vì màu.

#### 4C. Wave Tide — biển nhạt, minimal, giữ nhận diện marine

| Slug | Màu | Vai trò |
|---|---|---|
| `base` | `#f8fafc` | Nền xanh trắng |
| `contrast` | `#0f172a` | Chữ chính — slate-900 skvn |
| `accent-1` | `#0c4a6e` | Accent — navy skvn |
| `accent-3` | `#082f49` | Chữ đậm — blue-950 skvn |
| `accent-5` | `#eaf7ff` | Surface — sky-50 skvn |
| `accent-6` | `#cbd5e1` | Border — slate nhạt |

Teal `#0d9488` và gold `#e9c766` của skvn-* vẫn có trong palette bổ sung để dùng điểm xuyết (tag, kicker, icon), không đưa vào 6 slug chính của palette này.

**Kết luận câu 4: giữ tạm skvn-* dạng bổ sung, palette gốc giữ 6 slug Ipsum, thêm 3 style variation minimalism trên (Paper / Ink / Tide). Không đổi tên `skvn-*` hàng loạt ở pilot.**

Chốt 2026-12-10: không giữ slug palette `skvn-*`. Prefix là `wave-tuning-*` vì file này không nêu prefix khác. Sáu slug Ipsum và hex của Wave Paper, Wave Ink, Wave Tide ở bảng 4A–4C vẫn dùng. Không đổi class `.skvn-*`. Không đổi plugin. Ba gradient chỉ có tên, không có giá trị, nên không khai.

---

## 5. Style variation của Ipsum — ĐỂ NGUYÊN (theo ý user)

**Đề xuất: để nguyên, không tắt.**

### Bằng chứng đã đọc

- Ipsum có 7 variation màu (`styles/colors/01-blue-hour.json` → `07-after-hours.json`) và 5 variation typography (`styles/typography/archivo.json`, `archivo-condensed.json`, `besley.json`, `jetbrains-mono.json`, `stix-two-text.json`).
- Mỗi variation chỉ đổi 6 slug palette hoặc 1 font family, không thêm slug mới — nên chúng tương thích với child nếu child giữ 6 slug Ipsum (xem câu 4).
- User đã nói: "Cái này theo tôi để nguyên".

### Vì sao để nguyên là đúng

1. Style variation là giá trị lớn nhất của Ipsum so với Frost: đổi cả site bằng một cú chọn trong Site Editor, không cần code. Tắt đi là bỏ lợi thế của parent.
2. Editor hiện cả variation của parent lẫn variation của child (3 palette minimalism ở câu 4) là chấp nhận được ở pilot. User chọn variation nào thì variation đó thắng; không có xung đột kỹ thuật, chỉ có nhiều lựa chọn hơn.
3. Chỉ tắt khi có bằng chứng user bị rối vì quá nhiều lựa chọn, hoặc khi child đã có đủ variation riêng thay thế hoàn toàn — chưa có bằng chứng đó ở pilot.

**Kết luận câu 5: để nguyên 7 + 5 variation của Ipsum. Child chỉ thêm 3 variation màu của mình, không tắt variation của parent. Ghi quyết định này vào báo cáo migration.**

Chốt 2026-12-09 giữ nguyên 7 + 5. Chốt 2026-12-10 thêm đúng Wave Paper, Wave Ink, Wave Tide. Không có PHP gỡ variation parent.

---

## Tóm tắt 5 câu — để human chốt nhanh

| # | Câu hỏi | Chốt 2026-12-10 |
|---|---|---|
| 1 | Page Display | Giữ lát cắt 1. Không mở lại trong đợt này |
| 2 | Content width | `contentSize` 760px, `wideSize` 1280px |
| 3 | Font heading / setting | Body Inter, heading Besley, preset Ipsum. Không Instrument Serif. Không file font mới |
| 4 | Palette | Prefix `wave-tuning-*`. Không giữ slug palette `skvn-*`. Sáu slug Ipsum giữ. Wave Paper / Wave Ink / Wave Tide |
| 5 | Style variation Ipsum | Để nguyên 7 + 5. Child thêm đúng ba variation màu. Không PHP gỡ variation |

Bảng đề xuất gốc nằm trong từng mục phía trên. Cột này là quyết định đã chốt, không phải đề xuất còn mở.

## Việc tiếp theo (không tự làm)

- Human đã chốt bốn mục width, font, palette và variation ngày 2026-12-10. Plan, báo cáo và file này đã ghi chốt. Analysis giữ reasoning, có status note.
- File này là `WAVETUNING-001-answers-2026-12-09.md`. Thân đề xuất 2026-12-09 giữ để blame.

# WAVETUNING-001 — Phân tích Ipsum vs GeneratePress / skvn-marine

Status 2026-12-10: Human đã chốt content width 760px / 1280px, font body Inter và heading Besley, prefix palette `wave-tuning-*`, và ba variation Wave Paper, Wave Ink, Wave Tide. Bản dưới giữ reasoning ngày 2026-12-09. Dòng nào còn gọi width, font hoặc palette là mở thì đó là trạng thái phiên đo, không phải trạng thái hiện tại.

Ngày đo: 2026-12-09. Phase A. Không sửa theme, plugin, hay `.local/ipsum`.

Human 2026-12-09: bỏ đối chiếu theme song song và không ghi file dưới `../goals/`. Tiêu chí chỉ dùng bảng C1–C7 trong prompt WaveTuning §5. Milestone hiện tại là V1 / 1.4.0. Phân tích này không bump version.

Nguồn thắng khi lệch prompt 29/11: thư mục `.local/ipsum` và cây `wp-content/themes/skvn-marine/` đo lại trong phiên này.

## Đã đọc

- `.local/ipsum/theme.json` (1190 dòng, hết file), `functions.php` (348 dòng, hết file), `style.css` (330 dòng, hết file), `templates/*.html` (11 file, mỗi file 1 dòng), `parts/*.html` (8 file, mỗi file 1 dòng), header 57 pattern, `styles/colors/01-blue-hour.json` (cấu trúc palette), title của 7 colour + 5 typography + 4 block style JSON, 4 file `styles/blocks/*.json` phần đầu, `readme.txt` dòng 1–80, `DESIGN.md` dòng 1–40, `inc/abilities.php` dòng 1–30, `assets/css/editor-style.css` (hết file, 11 dòng).
- `style.min.css` của Ipsum là 1 dòng đã nén. Frontend parent phục vụ file này khi không bật `SCRIPT_DEBUG` (`.local/ipsum/functions.php:50-67`). Không tách từng rule trong bản nén. Bản đọc được là `style.css`.
- Body 57 pattern: không đọc từng dòng markup. Đã đọc header Title/Slug và grep `ipsum/comments-cta` trên toàn bộ `.local/ipsum`.
- `wp-content/themes/skvn-marine/`: `theme.json` hết file, `functions.php` hết file, `style.css` header + token + các mốc section đã trích, toàn bộ `inc/` qua hook/filter và file ngắn, PHP template đầu file, 14 pattern header, JS/CSS asset liên quan.
- Plugin `wp-content/plugins/marine-blocks/`: header, danh sách `require`, `block.json` name, cổng Theme Design, và một dòng CSS build chứa `.skvn-`. Không đọc hết plugin.

## Số liệu đo lại — prompt 29/11 và inventory 20/11 không còn đúng

| Hạng mục | Prompt / inventory cũ | Đo 2026-12-09 | Nguồn |
|---|---|---|---|
| Ipsum contentSize | 600px | **640px** | `.local/ipsum/theme.json:92` |
| Ipsum wideSize | 1280px | **1280px** (khớp) | `.local/ipsum/theme.json:93` |
| Ipsum Version | v1.0.0, Requires WP 7.2, PHP 7.4 | Version **1.0**, Requires at least **7.2**, Requires PHP **7.4**, Stable tag 1.0, changelog Released December 8, 2026 | `.local/ipsum/style.css:7-14`, `readme.txt:2-18` |
| Ipsum templates | 11 | **11** | `templates/*.html` |
| Ipsum parts | 8 | **8** | `parts/*.html` và `theme.json:1148-1189` |
| Ipsum patterns | 57 | **57** | `patterns/*.php` |
| Ipsum style JSON | 7 colour + 5 typography | **16** file: 7 `styles/colors/`, 5 `styles/typography/`, 4 `styles/blocks/` | đếm file |
| Ipsum fonts | 7 family, 13 woff2, không Instrument Serif | **7** family trong `theme.json:156-309`, **13** file `.woff2`. Không có chuỗi Instrument Serif trong theme.json/functions/style/readme | grep + đếm file |
| skvn-marine Version | 1.3.7, Template generatepress | **Version 1.4.0**, Template generatepress, Text Domain skvn-marine, Requires at least 6.5 | `wp-content/themes/skvn-marine/style.css:2-6` |
| skvn style.css | 4.859 dòng | **5356** dòng, 852 dòng có `{`, 1104 lần `.skvn-`, 112 dòng có chữ `woocommerce`, 35 dòng khớp selector khung GP (`.site-header`, `.inside-`, `.site-footer`, `.main-navigation`, `.footer-widgets`, `.site-content`, `.entry-content`, `.content-area`) | đếm file |
| skvn theme.json | 760 / 1200, 10 màu, 3 gradient, 3 font family, 9 cỡ | **760px / 1200px** (`theme.json:5-6`). Palette **10** slug `skvn-*` (`:29-79`). Gradient **3** (`:12-26`). `custom: false`, `customGradient: false` (`:9-10`). Font family **3** (`:83-97`). Font size **12** (sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, display, 6xl, 7xl, 8xl) (`:99-160`) | đọc hết `theme.json` |
| skvn PHP | inc + functions.php 2.337 dòng | `inc/*.php` **3988** dòng / 15 file, `inc/templates/` 22 dòng, `functions.php` **38**, `single.php` 406, `archive.php` 239, `search.php` 123, `template-skvn-full-width.php` 42. Không có `inc/media.php` | đếm file |
| skvn patterns | 12 | **14** file | `patterns/*.php` |
| skvn assets | 3 file | `animations.js` 176, `page-display-controls.js` 166, `archive-categories.js` 45, `group-wide-size-editor.js` 69, `page-display-controls-editor.css` 31, `full-width-canvas-editor.css` 67 | đếm file |
| Plugin | tên cũ trong prompt | Folder `marine-blocks`, Plugin Name **Marine Blocks**, Text Domain **marine-blocks**, Version 1.4.0, hằng `MARINE_BLOCKS_*` | `marine-blocks.php:3-21` |

`style.css` của skvn-marine vẫn khai `Template: generatepress` (`style.css:3`). Child WaveTuning hiện có shell mỏng, không đụng trong phase này: `wp-content/themes/wave-tuning/style.css:1-13` và `theme.json` chỉ `version: 3`.

---

## 1. Ipsum đã có gì rồi?

Kết luận chung: child kế thừa parent. Không copy các cơ chế dưới vào `wave-tuning`. Không copy `theme.json` Ipsum. Không tạo template/part rỗng chỉ để “có mặt”.

Các template Ipsum đều là một dòng gọi pattern. Ví dụ `templates/index.html:1` gọi `ipsum/hidden-index`, `templates/single.html:1` gọi `ipsum/hidden-single`, `templates/page.html:1` gọi `ipsum/hidden-page`, `templates/archive.html:1` gọi `ipsum/hidden-archive`, `templates/search.html:1` gọi `ipsum/hidden-search`, `templates/404.html:1` gọi `ipsum/hidden-404`. Bản sidebar và `page-no-title` cùng kiểu (`templates/index-sidebar.html:1`, `archive-sidebar.html:1`, `single-sidebar.html:1`, `page-sidebar.html:1`, `page-no-title.html:1`). Part cũng vậy: `parts/header.html:1` → `ipsum/header-default`, `parts/footer.html:1` → `ipsum/footer`, `parts/header-collapsed.html:1`, `parts/header-sticky.html:1`, `parts/footer-wide.html:1`, `parts/sidebar.html:1` → `ipsum/hidden-sidebar`, `parts/search-bar.html:1`, `parts/navigation-overlay.html:1`.

`theme.json` khai 8 template part (`:1148-1189`): header, header-collapsed, header-sticky, footer, footer-wide, search-bar, navigation-overlay, sidebar. Header Vertical, Hero Colophon, Hero Epigraph, Footer Centered, Footer Social, Footer Subscribe là **pattern**, không phải file trong `parts/`. Prompt 29/11 gộp chúng vào “template parts”. Folder thắng.

| Nguồn (file:line) | Ipsum đã có? | Quyết định | Tiêu chí C | Bằng chứng |
|---|---|---|---|---|
| Layout đọc: `.local/ipsum/theme.json:91-94` contentSize 640px, wideSize 1280px. Bản skvn: `skvn-marine/theme.json:4-7` 760px / 1200px và `style.css:71-72` cùng hai số trong `--skvn-content-width` / `--skvn-wide-width` | Có, số khác | KHÔNG MANG bản 760/1200. Không ghi đè trong phase này | C4 | Child không khai `layout` thì kế thừa 640/1280. Chọn 760 là quyết định mở, xem mục 5 |
| Palette Ipsum 6 màu `base`, `contrast`, `accent-1`, `accent-3`, `accent-5`, `accent-6`: `theme.json:55-86`. skvn 10 màu `skvn-*`: `skvn-marine/theme.json:28-79` | Có palette riêng, không trùng slug | KHÔNG MANG palette skvn vào child cho đến D-palette | C4 | `DESIGN.md:9-21` mô tả vai trò 6 màu. Variation đổi cả 6 slug, ví dụ `styles/colors/01-blue-hour.json:4` và `:17-20` |
| Typographic system Ipsum: font Inter body `theme.json:1141-1145`, 7 family `:156-309`, 5 cỡ `:311-346`, fluid true `:155`. skvn: 3 family trỏ `var(--skvn-font-*)` `theme.json:83-97`, cỡ riêng `:99-160`, và CSS `:64-66` gắn Instrument Serif | Có hệ chữ. Không có Instrument Serif | KHÔNG MANG font skvn / Google Fonts | C4 | `inc/customizer.php:27-31` preset mặc định Instrument Serif + URL Google Fonts. Ipsum tự host woff2, 13 file |
| Spacing scale Ipsum `theme.json:104-151` (slug 20–80). skvn dùng biến CSS riêng, không có `spacingSizes` | Có scale. skvn không cùng thang | KHÔNG MANG một thang spacing thứ hai | C4 | Child để trống `theme.json` thì dùng scale parent |
| Nút, link, heading global: `theme.json:1050-1132` (elements button/link/heading) và `core/button` `:395-460` | Có | KHÔNG MANG hệ nút Ipsum (đã kế thừa). Style `skvn-primary` là lớp khác, không copy ở lát cắt đầu | C4 | CSS skvn cho style đó nằm `style.css:167-169`, phụ thuộc token `--skvn-color-*` chưa được phép ghi |
| Header / footer / nav overlay / search bar / sidebar | Có part + pattern | KHÔNG MANG `header-actions.php`, `footer.php`, `patterns/site-footer.php`, `register_nav_menus` | C4, C1 | Part Ipsum một dòng pattern. skvn gắn GP: `header-actions.php:12`, `footer.php:13-28`, `setup.php:31-36` |
| Khung blog index, single, page, archive, search, 404, kèm biến thể sidebar và page không title | Có 11 template | KHÔNG MANG `single.php`, `archive.php`, `search.php`, `template-skvn-full-width.php` | C4, C1 | Ba file PHP gọi `get_header()` (`single.php:12`, `archive.php:12`, `search.php:6`). Template full width gọi `get_header()` `template-skvn-full-width.php:15`. Ipsum không dùng PHP template classic |
| Comment + binding `ipsum/comments-cta` | Có | KHÔNG MANG filter tắt comment của skvn | C4, C6 | Đăng ký `functions.php:123-142`. Dùng tại `patterns/hidden-index.php:52`, `hidden-index-sidebar.php:54`, `archive-full.php:46`, `page-blog-home.php:60`. skvn tắt comment `functions.php:28-30` và `single.php:7-9` nói rõ bỏ comment vì B2B |
| Reduced motion ở tầng theme | Có | KHÔNG MANG transition/arrival của Ipsum (đã kế thừa). Không thêm `100vh` thứ hai | C4, C6 | `style.css:26-30` view-transition trong `prefers-reduced-motion: no-preference`. Arrival bar `:291-329`. Sticky header `:224-227`. `min-height: 100vh` `:271-276` là của parent, child không lặp |
| Block style parent: Evening, Sharp, Pinned to Bottom, Outline, Row Hover | Có, `functions.php:238-342` | KHÔNG MANG / không đăng ký lại | C4 | Row Hover đã bọc `prefers-reduced-motion` `:326-340`. Thêm style JSON: Display, Crop Contents, Dot Separator, Plain on Color (`styles/blocks/*.json`) |
| Pattern blog/page của Ipsum (57 slug `ipsum/*`) | Có | KHÔNG MANG sang slug `wave-tuning/*` | C4 | Header đủ 57 file. Ẩn inserter là pattern template (`Inserter: no` trên các `hidden-*`) |
| Pattern “coming soon” | Ipsum `patterns/page-soon.php:3-4` slug `ipsum/page-soon` | KHÔNG MANG `patterns/page-under-construction.php` như bản sao | C4, C2 | skvn pattern là composition riêng (`page-under-construction.php:3-5`), chưa có bằng chứng trang Tôi học đang dùng |
| Abilities API `ipsum/get-design-guide` | Có, parent tự load | KHÔNG MANG, không ghi đè `functions.php` parent | C4 | `inc/abilities.php:26-30`, `functions.php:348` `require` file đó |
| Editor style parent | Có | KHÔNG MANG | C4 | `functions.php:20-24` thêm `style.css` + `assets/css/editor-style.css`. File editor chỉ sticky override, `editor-style.css:8-10` |

`pre` trong Ipsum dùng `overflow-x: auto` (`style.css:114-116`) cho dòng pre dài, không phải để che layout tràn. Child không học rule đó thành cách xử lý width.

---

## 2. GeneratePress có gì mà Ipsum không có?

Ipsum không có hook `generate_*`, không có handle `generate-style`, không có `.site-header` / `.inside-header` / `.site-footer` của GP, không có Customizer `theme_mod` của child skvn. Những mục dưới là BỎ hoặc làm lại theo FSE. Không copy nguyên.

| Nguồn (file:line) | Ipsum đã có? | Quyết định | Tiêu chí C | Bằng chứng |
|---|---|---|---|---|
| `inc/enqueue.php:24-28` dependency `array( 'generate-style' )` | Không | BỎ dependency. Enqueue mới trỏ handle `ipsum-style` | C1, C5 | Parent Ipsum đăng ký handle `ipsum-style` tại `functions.php:56-67` |
| `inc/header-actions.php:12` `generate_after_header_content`. Closure cùng hook `:16` | Không. Header là template part | BỎ file. Không viết bản GP | C1, C4 | UI setting nằm ở plugin `modules/header-settings/header-settings.php:10` option `skvn_header_actions`. Render GP không mang theo |
| `inc/footer.php:13` và `:26-28` gỡ `generate_construct_footer_widgets` / `generate_construct_footer`, gắn `generate_footer` | Không. Footer là template part | BỎ renderer GP. Không tạo `footer.php` ở lát cắt pilot | C1, C4 | Option `skvn_footer_page_id` cũng do plugin giữ: `modules/footer-settings/footer-settings.php:12`. Ipsum đã có footer |
| `inc/page-display-controls.php:30-35` nếu `GENERATE_VERSION` thì bridge `generate_sidebar_layout` → `skvn_marine_sidebar_layout` | Không có sidebar layout GP | ADAPT: giữ meta và body class, xóa bridge | C1 | Hàm `skvn_marine_page_display_sidebar_layout` `:232-247` trả `no-sidebar` cho product và canvas. Product thuộc Woo, BỎ nhánh đó |
| `inc/woocommerce.php:539` `generate_sidebar_layout` | Không | BỎ cả file | C1, C2 | Pilot không mang Woo. File 839 dòng, hook Woo từ `:10-14` và archive từ `:552` |
| `style.css:438-446` `.site-header`, `.inside-header`. `:943-966` ẩn `.site-header`, `.main-navigation`, `.site-footer`, `.footer-widgets`, `.inside-article`. `:969-1019` comment và rule “neutralize GeneratePress” | Không | BỎ cả khối canvas GP. Không port sang child | C1, C5 | Comment `:1005-1012` nói rule GP `(0,3,1)` `calc(100% + 80px)`. FSE không có rule đó. Ipsum đã reset margin part tại `style.css:123-126` |
| `style.css:3` `Template: generatepress` | Không áp dụng | BỎ. Shell WaveTuning đã là `Template: ipsum` | C1 | `wave-tuning/style.css:5` |
| `inc/setup.php:26` `add_theme_support( 'woocommerce' )` và `:31-36` `register_nav_menus` primary/footer | Block theme không cần menu classic. Ipsum không đăng ký menu PHP | BỎ hai lệnh đó | C1, C2 | Navigation Ipsum là block trong pattern header/overlay |
| `inc/customizer.php:104` `get_theme_mod( 'skvn_font_preset', 'instrument' )`, `:116` `skvn_font_heading_scope`, `:124` `customize_register`, `:378` enqueue Google Fonts | Không có Customizer font này. Có Global Styles + variation chữ | BỎ file. Không dịch preset sang `theme.json` | C1 | `theme_mod` không đi theo theme mới. Font chưa được chọn, mục 5 |
| `single.php`, `archive.php`, `search.php`, `template-skvn-full-width.php` | Ipsum có template HTML tương ứng, không có PHP classic | BỎ | C1, C2, C4 | `search.php:3` tự gọi là “Governed B2B search”. `archive.php:6` và `single.php:4` là layout PHP Style C trên `get_header()` |
| `style.css:3667-4674` Woo single product, `:5155-5356` Woo archive, selector `.inside-article` `:3674` | Không | BỎ | C1, C2 | Cuối file là `body.skvn-woo-archive` `:5342-5356` |
| `inc/product-design.php`, `inc/pdp-related.php`, `inc/templates/archive-product-card.php`, `inc/templates/related-product-card.php`, `assets/js/archive-categories.js` | Không | BỎ | C2 | Toàn hook Woo / product. `pdp-related.php:213-215` |
| `functions.php:28-30` `comments_open` và `pings_open` về false | Ipsum cần comment mở để binding có chữ | BỎ filter | C2, C4 | Binding trả chuỗi rỗng khi comment đóng: `ipsum/functions.php:94-96` |
| `assets/css/full-width-canvas-editor.css:1-33` mirror canvas editor, `--skvn-content-width` / `--skvn-wide-width` | Không | BỎ ở lát cắt này | C1 | Width chưa chốt. File là bản editor của rule GP/canvas |

---

## 3. Cơ chế FSE cần mang qua WaveTuning

Đây là phần child phải có, theo thứ tự làm. “MANG” nghĩa là cơ chế FSE của child, không phải copy nguyên file skvn.

| Nguồn (file:line) | Ipsum đã có? | Quyết định | Tiêu chí C | Bằng chứng |
|---|---|---|---|---|
| Shell `wave-tuning/style.css:1-11` và `theme.json:1-4` | Parent đã là block theme | MANG shell hiện có. Giữ header. Không thay `theme.json` bằng bản copy Ipsum hay skvn | C4, C7 | Header đã đúng Theme Name Wave Tuning, Template ipsum, Text Domain wave-tuning, Version 0.1.0, Requires at least 7.2, Requires PHP 7.4, Update URI false |
| `theme.json` child chỉ ghi đè | Parent đủ settings | ADAPT sau khi human chốt width, palette, font. Lát cắt đầu: không thêm key | C4 | Ghi đè layout/palette/font lúc này là tự chọn các mục mở |
| Global Styles / variation | 7 màu + 5 chữ | KHÔNG tắt variation. Không tạo `styles/` | C4 | Human 2026-12-09 đã chốt để nguyên (answers câu 5). Tắt sai cách sẽ nuốt palette parent |
| Template và part | Đủ cho blog | KHÔNG tạo file HTML ở lát cắt đầu | C4 | Tạo `parts/header.html` rỗng sẽ đè part parent. Mọi template hiện chỉ một dòng pattern |
| Block bindings | `ipsum/comments-cta` | MANG bằng cách không đụng: không đăng ký lại, không tắt comment, không sửa pattern parent | C4, C6 | `functions.php:132-138` |
| `inc/enqueue.php` | Parent enqueue `ipsum-style` | ADAPT file mới `wave_tuning_`: `filemtime`, dependency `ipsum-style`, không `generate-style` | C1, C5, C7 | Handle parent `functions.php:56-60`. skvn đang phụ thuộc GP `enqueue.php:27` |
| `inc/setup.php` | Parent đã `html5` navigation-widgets và pattern category `ipsum_page` | ADAPT tối thiểu: text domain `wave-tuning`, category `wave-tuning`. Bỏ Woo và `register_nav_menus` | C1, C7 | `setup.php:18-36` là bản GP/Woo |
| Page Display Controls | Không có panel meta này. Có part header/footer để ẩn | ADAPT bản FSE | C1, C6 | Meta `page-display-controls.php:10-22`: `_skvn_hide_header`, `_skvn_hide_footer`, `_skvn_hide_title`, `_skvn_full_width_canvas`, preset `skvn_landing_canvas` / `skvn_request_quote_page`. JS còn chữ GeneratePress `assets/js/page-display-controls.js:21`. CSS ẩn phải dùng `header.wp-block-template-part` và `footer.wp-block-template-part` như Ipsum `style.css:123-126`, không dùng `.site-header` |
| Full-width canvas CSS | Width parent 640/1280, `useRootPaddingAwareAlignments` `theme.json:351` | Không port CSS canvas ở lát cắt đầu. Vẫn được gắn body class `skvn-full-width-canvas` để lát sau móc | C1, C5 | Rule skvn `:958-1019` là GP. Viết max-width 760px lúc này là chốt width hộ |
| `assets/js/animations.js:4-20` | Parent có motion riêng (arrival, view-transition), không có `[data-skvn-reveal]` | ADAPT: giữ guard `prefers-reduced-motion`, enqueue không phụ thuộc GP | C5, C6 | Guard trả về sớm `:4-8`. Reveal dùng IntersectionObserver `:17-38`. Phần menu drawer từ `:42` không gọi hook GP |
| `assets/css/page-display-controls-editor.css` (31 dòng) | Không | MANG nguyên CSS panel editor. Chỉ class `.skvn-page-display-panel` | C6 | File không chứa selector GP |
| `inc/block-styles.php:22-52` đăng ký `skvn-primary`, `skvn-section`, `skvn-card`, `skvn-rounded-media` | Ipsum có style nút/quote/logo khác tên | Không đăng ký ở lát cắt đầu | C4 | CSS thật của primary/card/media nằm `style.css:169`, `:417`, `:425` và cần token màu chưa chốt. Không có rule `is-style-skvn-section` trong `style.css` |
| Prefix PHP mới `wave_tuning_`, text domain mới `wave-tuning` | Không | MANG cho code mới | C7 | Code copy nguyên không được đổi `skvn_marine_` hàng loạt. File page-display là viết lại, nên hàm mới dùng prefix mới. Meta key và class `.skvn-*` giữ nguyên |
| `prefers-reduced-motion` | Có ở parent | MANG guard trong JS mang sang. Không thêm animation mới | C6 | `animations.js:4-8` |

Ẩn title trên FSE không dùng `.entry-title` (`style.css:954`, selector classic). Hướng kiểm ở frontend: `body.skvn-hide-title .wp-block-post-title`. Nếu DOM khác, dừng, không bịa selector thứ hai.

Preset `skvn_landing_canvas` và `skvn_request_quote_page` đều bật hide title + full width (`page-display-controls.php:274-282`). Giữ tên preset vì meta đã lưu. Không mang pattern quote.

---

## 4. Cái gì thuộc plugin, không thuộc theme?

Quy tắc: đổi sang theme khác mà feature vẫn cần thì feature ở `marine-blocks`. Phase này không sửa plugin, không đổi tên class.

| Nguồn (file:line) | Ipsum đã có? | Quyết định | Tiêu chí C | Bằng chứng |
|---|---|---|---|---|
| Block `marine-blocks/slider`, `slide`, `step-slider`, `step-slide`, `accordion`, `card`, `card-grid`, `responsive-spacer`, `product-collection`, `product-category-grid`, `post-collection`, `feature-showcase` | Core có accordion/quote, không có các block này | CHUYỂN SANG PLUGIN — đã nằm trong plugin. Không copy vào theme | C3 | `src/*/block.json` trường `"name"` dòng 4 từng file. Đăng ký từ `marine-blocks.php:41` |
| CSS `.skvn-slider`, `.skvn-step-slider`, kèm class cũ `.wp-block-skvn-marine-slider` | Không | KHÔNG đổi tên class | C3 | `build/style-view.ts-rtl.css:1` và `build/style-frontend.ts-rtl.css:1` |
| Footer option `skvn_footer_page_id` | Ipsum có footer part, không có option này | CHUYỂN SANG PLUGIN. Theme không copy renderer GP | C3, C1 | `modules/footer-settings/footer-settings.php:12`. Theme `inc/footer.php:10` lặp cùng key để render trên `generate_footer` |
| Header option `skvn_header_actions` | Không | CHUYỂN SANG PLUGIN. Theme không copy hook GP | C3, C1 | `modules/header-settings/header-settings.php:10-12` |
| Typography option `skvn_typography`, product design option | Không | CHUYỂN SANG PLUGIN cho phần admin. Theme không copy `inc/typography.php` ở pilot | C3 | Plugin `typography-settings.php:13-14`. Theme injector `inc/typography.php:21` và `:79-81` chỉ đổ CSS |
| Cổng Theme Design: stylesheet phải là `skvn-marine` và phải có `skvn_marine_design_sidebar_contract` | Không | Không làm theme giả slug `skvn-marine` để mở cổng. Không copy contract | C3, C1 | `typography-settings.php:22-32` yêu cầu `get_stylesheet() === 'skvn-marine'` cộng font preset, sanitize, heading scope. Contract định nghĩa tại `customizer.php:91-96` |
| SEO ảnh upload, alt | Không có `inc/media.php` trong skvn | CHUYỂN SANG PLUGIN. Không tạo `media.php` | C3, C6 | `modules/seo-settings/seo-settings.php:15` option `skvn_image_upload_seo`. AGENTS ghi theme đã xóa auto-alt. Cây theme không có file đó |
| Preloader runtime `inc/preloader.php` (781 dòng) và option plugin | Không | BỎ khỏi pilot. Không copy. Phần setting đã ở plugin | C2, C3 | Chưa có bằng chứng trang Tôi học đang bật. `preloader.php:658` còn `get_theme_mod( 'custom_logo' )`. Plugin: `marine-blocks.php:39` load `preloader-settings.php` |
| `inc/group-wide-size.php:1-17` vá `render_block_core/group` vì Category Grid | Không | CHUYỂN SANG PLUGIN về mặt owner. Không copy vào child. Không sửa plugin trong task này | C3 | Comment `:4-9` nói Category Grid đọc `--wp--style--global--wide-size`. Block là `marine-blocks/product-category-grid`. Vá để lại theme là nợ, không nhân sang WaveTuning |
| `inc/plugin-notices.php:74-78` bắt buộc WooCommerce | Không | BỎ | C2 | Pilot blog không kéo notice “thiếu Woo” |
| `inc/windpress.php:15-17` hàm rỗng | Không | BỎ. Không thêm pipeline Tailwind | C2 | Comment `:16` “Intentionally empty” |
| Pattern `b2b-seafood-feature-showcase.php`, `woo-*.php`, `request-quote-page.php` | Không phải pattern blog Ipsum | BỎ ở pilot | C2, C3 | Showcase là block plugin (`patterns/b2b-seafood-feature-showcase.php:6`). Quote/Woo là B2B |
| Sidebar blog content, core-control button hover, collection render, product summary | Không | CHUYỂN SANG PLUGIN — đã ở plugin | C3 | `marine-blocks.php:24-39` danh sách `require` |

Class `.skvn-*` trong theme: 1104 lần trong `style.css`. Đổi sang `.wave-tuning-*` là tension HIGH và bị cấm. Mặc định giữ class.

---

## 5. Rủi ro khi đổi parent

| Rủi ro | Mức | Phase B có bị chặn không | Bằng chứng |
|---|---|---|---|
| Width: Ipsum **640 / 1280**, skvn **760 / 1200**, prompt cũ ghi 600 và “tạm 760” | Quyết định mở. Không phải tension HIGH nếu lát cắt đầu không ghi `layout` | Chặn riêng việc ghi `contentSize` / `wideSize` / `--skvn-content-width`. Không chặn scaffold PHP | `ipsum/theme.json:92-93`, `skvn-marine/theme.json:5-6`, `style.css:71-72` |
| D-font: Instrument Serif không có trong Ipsum. Preset skvn là Google Fonts + `theme_mod` | Mở. Cấm tự chọn | Chặn ghi `fontFamilies` và chặn copy `customizer.php` | `customizer.php:27-32`. Grep Instrument trong Ipsum theme.json/functions/style: không có |
| D-palette: prompt nói để tạm slug `skvn-*` nếu ghi đè, nhưng chưa chốt có ghi đè không | Mở. Phase A không ghi palette | Chặn ghi `palette` trong `theme.json` và chặn copy khối `:root` `style.css:13-72` | Palette hai bên khác slug. Ghi `skvn-*` lên child sẽ đứng cạnh palette Ipsum trong editor |
| Variation Ipsum hiện song song nếu child thêm variation | Đã chốt 2026-12-09: để nguyên, không tắt | Chặn tạo `styles/*.json` và chặn mọi lệnh gỡ variation | 7+5 file variation. Human đã nói để nguyên (`WAVETUNING-001-answers-2026-12-09.md`, câu 5). Chưa có API nào được kiểm chứng trong đợt đọc này để “tắt variation parent” |
| B2B / Woo | Prompt đã khóa DROP cho pilot. Human có thể mở lại trước Phase B | Không chặn scaffold. Chặn copy mọi file Woo/B2B | `functions.php:18`, `woocommerce.php:539`, `style.css:3674` |
| Parent non trẻ: Version 1.0, changelog 8/12/2026, Requires WP 7.2 | Rủi ro vận hành, ghi để biết | Không chặn code. Chặn việc test trên production. Staging phải là WP 7.2 | `readme.txt:16-18`, `style.css:7-9` |
| Plugin Theme Design không nhận stylesheet `wave-tuning` | LOW, đã có hướng conservative | Không chặn, miễn là không copy contract để “mở khóa” | `typography-settings.php:23-24` |
| Page Display thuộc theme hay plugin | LOW theo prompt §9.5 | Không chặn. Giữ UI trong theme vì nó điều khiển layout trang | Meta đăng ký trong theme `page-display-controls.php:41-50` |
| `group-wide-size` đáng nằm ở plugin nhưng task cấm sửa plugin | LOW | Không chặn. Không copy file đó | `group-wide-size.php:16` |
| Đổi tên `.skvn-*` | HIGH nếu ai làm | Chặn nhánh đổi tên. Hướng đã khóa: giữ class | CSS plugin `build/style-view.ts-rtl.css:1` |
| Tên WaveTuning gần thiết bị WaveTune và thuật ngữ wave-tuning cơ khí | Ghi nhận, không đổi tên | Không chặn theme nội bộ | Prompt §0. Không phải theme WordPress trùng slug |

Không có tension HIGH nào chặn toàn bộ Phase B. Các cổng chặn nằm ở từng việc: ghi width, ghi palette, ghi font, tắt variation, copy Woo/GP, đổi class, sửa plugin, đụng production.

## Kết luận năm câu

1. Ipsum đã có layout, palette, chữ, spacing, header/footer/nav, 11 template blog, comment binding, motion có guard, và 57 pattern. Bản skvn tương đương là child GP hoặc PHP classic — không mang sang.
2. Phần chỉ GP mới có là `generate-style`, `generate_after_header_content`, `generate_footer`, `generate_sidebar_layout`, class `.site-header` / `.inside-*` / canvas alignfull, Customizer `theme_mod`, menu classic, và PHP template `get_header()`. Bỏ hoặc làm lại bằng template part.
3. Child cần shell FSE, enqueue không GP, setup tối thiểu, Page Display viết lại cho `header.wp-block-template-part` / `footer.wp-block-template-part`, và `animations.js` giữ reduced-motion. `theme.json` chưa ghi đè cho đến khi human chốt width, màu, chữ.
4. Slider, collection, category grid, showcase, accordion, SEO ảnh, footer/header option, typography admin thuộc `marine-blocks`. Không copy vào theme. Không đổi `.skvn-*`.
5. Rủi ro chính là width thật 640px chứ không phải 600px, font và palette chưa chốt, variation parent đã chốt để nguyên (2026-12-09, answers câu 5), và cổng Theme Design của plugin chỉ mở cho stylesheet `skvn-marine`.

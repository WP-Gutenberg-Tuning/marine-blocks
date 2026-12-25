# WAVETUNING-001 — Plan thi công cho Phase B

Đọc `.context/planning/INDEX-MARINE-BLOCKS-WAVE-TUNING.md` trước. Việc ghép `marine-blocks` với `wave-tuning` làm trên nhánh `feature/marine-blocks-wave-tuning`, không làm trên `main`.

Ngày: 2026-12-09. Người viết: Phase A. Phase B chỉ làm đúng file này. Lệch plan thì ghi vào báo cáo migration, không tự đổi quyết định.

Đọc kèm: `.context/planning/WAVETUNING-001-analysis-ipsum-vs-generatepress.md`. Mọi dòng “bằng chứng” ở đó là nguồn. Không đo lại từ prompt 29/11 và không đọc inventory 20/11 làm số liệu.

Milestone repo vẫn V1 / 1.4.0. Không bump. Không sửa `AGENTS.md`, `.context/MILESTONES.md`, `.local/ipsum`, `skvn-marine`, `marine-blocks`, `generatepress`.

## Chốt 2026-12-10

Bốn mục sau không còn là đề xuất. Bảng đo ở mục 1 giữ reasoning gốc.

1. Content width: `settings.layout.contentSize` `760px`, `settings.layout.wideSize` `1280px`.
2. Font: body `var(--wp--preset--font-family--inter)`, heading `var(--wp--preset--font-family--besley)`. Không thêm Instrument Serif. Không tải file font mới. Không ghi `fontFamilies`.
3. Palette slug bổ sung dùng prefix `wave-tuning-*`. File answers không nêu prefix khác ngoài `skvn-*`. Không giữ slug palette `skvn-*`. Không đổi class `.skvn-*`. Không đổi plugin marine-blocks. Sáu slug Ipsum vẫn nằm trong palette child vì WordPress thay cả mảng palette. Ba gradient không có giá trị trong answers thì không khai.
4. Đúng ba variation màu: `styles/wave-paper.json` (Wave Paper), `styles/wave-ink.json` (Wave Ink), `styles/wave-tide.json` (Wave Tide). 7 màu + 5 chữ của Ipsum để nguyên. Không có PHP gỡ variation parent.

Ghi thêm 2026-12-10: ba gradient lấy nguyên chuỗi CSS từ `wp-content/themes/skvn-marine/theme.json`. Slug mới: `wave-tuning-navy-deep` (Wave Tuning Navy Deep), `wave-tuning-ocean` (Wave Tuning Ocean), `wave-tuning-midnight` (Wave Tuning Midnight). `settings.color.gradients` thay cả mảng theme-origin, nên `gradient-1` và `gradient-2` của Ipsum được ghi lại nguyên. Ba variation không thêm gradient: chúng chỉ đè sáu slug palette, và variation màu Ipsum cũng không khai lại `gradients`.

Page Display giữ lát cắt 1.

## 0. Shell hiện có — giữ, không thay bằng theme.json của parent

`wp-content/themes/wave-tuning/` đã có hai file:

- `style.css` dòng 1–11: Theme Name `Wave Tuning`, Template `ipsum`, Text Domain `wave-tuning`, Version `0.1.0`, Requires at least `7.2`, Requires PHP `7.4`, Update URI `false`. Dòng 13 là comment “Test shell only”.
- `theme.json` chỉ `$schema` + `"version": 3`.

Phase B **giữ cả hai file**. Không xóa thư mục. Không copy `theme.json` Ipsum (1190 dòng) hay skvn (204 dòng) đè lên. Không copy `style.css` 5356 dòng đè lên.

Việc được phép trên shell ở lát cắt này:

- Giữ nguyên 11 dòng header.
- Sửa dòng Description nếu nó còn nói “testing” / “test shell”, thành một câu: child Ipsum cho blog pilot, block có logic nằm ở Marine Blocks.
- Xóa hoặc thay comment dòng 13 khi file không còn là shell trống. Không thêm rule CSS layout ở lát cắt này.
- `theme.json`: lát cắt 1 không sửa. Chốt 2026-12-10 đã ghi width, font và palette vào file này, không copy nguyên `theme.json` của Ipsum.

## 1. Bốn mục đã chốt 2026-12-10 — không được tự chọn khác

Phase B dừng đúng việc đó và hỏi human nếu định làm khác bảng này. Width, font, palette và variation không còn mở. Woo/B2B ở mục 1.5 vẫn khóa.

`.context/planning/WAVETUNING-001-answers-2026-12-09.md` lúc 2026-12-09 là đề xuất. Chốt 2026-12-10 ở đầu file này thay các câu còn mở. Câu 5 (để nguyên variation Ipsum) đã chốt từ 2026-12-09 và vẫn giữ. Đoạn “mở / chờ” còn lại trong mục 1 là reasoning lúc Phase A viết plan.

### 1.1 Content width — chốt 2026-12-10: 760px / 1280px

| Nguồn | contentSize | wideSize |
|---|---|---|
| Ipsum đo được | 640px (`.local/ipsum/theme.json:92`) | 1280px (`:93`) |
| skvn-marine | 760px (`theme.json:5`, `style.css:71`) | 1200px (`theme.json:6`, `style.css:72`) |
| Prompt 29/11 | 600px — **sai so với folder, cấm dùng** | 1280px |
| Prompt §9 nói “tạm 760” | Gợi ý cũ, Phase A **không chọn** | không chọn 1200 |

Lát cắt 1 không ghi `settings.layout`. Child lúc đó kế thừa 640 / 1280 vì chưa chốt, không phải vì chọn 640.

Chốt 2026-12-10: ghi đúng `contentSize` `760px` và `wideSize` `1280px`. Cấm `600px` và `1200px`. Không copy `--skvn-content-width` vào `style.css`. Không copy phần còn lại của `theme.json` parent.

### 1.2 D-font — chốt 2026-12-10: body Inter, heading Besley

Child gán `styles.typography.fontFamily` bằng `var(--wp--preset--font-family--inter)` và `styles.elements.heading.typography.fontFamily` bằng `var(--wp--preset--font-family--besley)`. Không ghi `fontFamilies`. Không copy `inc/customizer.php`. Không enqueue Google Fonts. Không gắn Instrument Serif. Không tải file font mới. Ipsum không có Instrument Serif. Preset skvn nằm ở `inc/customizer.php:25-69` và `theme_mod` `skvn_font_preset` (`:104`). `theme_mod` không sang theme mới.

Đề xuất h4–h6 dùng sans không có trong câu chốt. Heading dùng Besley qua `elements.heading`.

### 1.3 D-palette — chốt 2026-12-10: prefix `wave-tuning-*`

Prefix slug bổ sung là `wave-tuning-*`. Answers không nêu prefix khác ngoài `skvn-*`. Không giữ slug palette `skvn-*`. Không đổi class `.skvn-*`. Không đổi plugin. Không copy khối `:root` `style.css:13-72`.

Child ghi mười màu có hex trong answers, đặt sau sáu slug Ipsum. WordPress thay cả mảng `settings.color.palette` của child, nên bỏ sáu slug đó sẽ xóa palette mặc định của parent. Không ghi `gradients`: answers nêu `skvn-navy-deep`, `skvn-ocean`, `skvn-midnight` nhưng không có giá trị gradient.

### 1.4 Variation — chốt 2026-12-09 để nguyên Ipsum, chốt 2026-12-10 thêm ba màu

Human đã nói để nguyên style variation của Ipsum. Nguồn: `.context/planning/WAVETUNING-001-answers-2026-12-09.md`, câu 5. Không tắt 7 variation màu và 5 variation chữ của parent. Không viết PHP gỡ variation. Tự bịa unregister là vi phạm.

Chốt 2026-12-10: child thêm đúng `styles/wave-paper.json`, `styles/wave-ink.json`, `styles/wave-tide.json`. Mỗi file là variation màu, title Wave Paper, Wave Ink, Wave Tide, và chỉ đổi sáu slug palette theo bảng 4A–4C. Lát cắt 1 chưa tạo `styles/`. Câu cấm tạo variation ở lát đó hết hiệu lực sau chốt này.

### 1.5 B2B / Woo — DROP cho pilot

Đã khóa theo prompt, không phải do Phase A chọn thêm. Human muốn mang lại thì phải nói trước khi Phase B copy. Đến lúc đó vẫn là việc khác, không lẻn vào lát cắt 1.

File cấm copy: `inc/woocommerce.php`, `inc/product-design.php`, `inc/pdp-related.php`, `inc/templates/*`, `archive.php` phần Woo, `search.php`, `patterns/woo-category-strip.php`, `patterns/woo-product-grid.php`, `patterns/b2b-seafood-feature-showcase.php`, `patterns/request-quote-page.php`, `assets/js/archive-categories.js`, mọi rule `style.css` từ khoảng 3667 đến 5356 (Woo product và Woo archive).

## 2. Quyết định đã khóa

- Slug `wave-tuning`, Theme Name `Wave Tuning`, text domain `wave-tuning`, PHP mới `wave_tuning_`. Không đổi tên.
- Giữ class `.skvn-*` và meta key `_skvn_*`. Không đổi sang `.wave-tuning-*`.
- Không sửa plugin. Không tạo hàm `skvn_marine_design_sidebar_contract` để thỏa `typography-settings.php:23-32`.
- Không filter `comments_open` / `pings_open`. Filter đó ở `skvn-marine/functions.php:28-30` làm binding `ipsum/comments-cta` trả rỗng (`ipsum/functions.php:94-96`).
- Không tạo template HTML, part HTML, pattern PHP, screenshot, `media.php`.
- Báo cáo migration ghi tại `.context/planning/wave-tuning-migration-report.md`. Không ghi dưới `../goals/`. Không viết mục đối chiếu theme song song (Human 2026-12-09 đã loại việc đó).
- Trước khi viết CSS layout (width, align, margin âm, viewport, overflow, grid/flex, absolute, header/footer), đọc `docs/standards/css-layout-safety-contract.md`. Lát cắt 1 không viết CSS layout. CSS ẩn header/footer là `display: none` trên part, không phải full-bleed.
- Test trên staging WordPress 7.2 có parent Ipsum. Không cập nhật production.

## 3. Thứ tự file — lát cắt 1

Chỉ các file sau. Làm đúng thứ tự.

### 3.1 Giữ `style.css`

Giữ header mục 0. Không thêm rule ở lát cắt 1. Rule ẩn header/footer nằm cùng file page-display nếu cần một file CSS frontend riêng, xem 3.6. Không nhét chúng vào `style.css` cho đến khi selector đã được xác nhận trên DOM staging. Nếu chưa có staging trong lúc code, viết CSS vào file riêng `assets/css/page-display.css` với selector đã có bằng chứng ở Ipsum (mục 3.6), và ghi trong báo cáo là “chờ human xác nhận DOM”.

### 3.2 Không sửa `theme.json`

### 3.3 Tạo `functions.php`

Chỉ load ba file:

- `inc/setup.php`
- `inc/enqueue.php`
- `inc/page-display-controls.php`

`ABSPATH` guard. `require` chỉ khi `file_exists`. Không copy mảng include của `skvn-marine/functions.php:10-26`. Không tắt comment.

### 3.4 Tạo `inc/setup.php`

- `load_theme_textdomain( 'wave-tuning', get_stylesheet_directory() . '/languages' )`.
- `register_block_pattern_category( 'wave-tuning', … )` label tiếng Anh, ví dụ `Wave Tuning`.
- Không `add_theme_support( 'woocommerce' )`.
- Không `register_nav_menus`.
- Không `add_editor_style` của `style.css` skvn. Parent đã lo editor style (`ipsum/functions.php:20-24`).

### 3.5 Tạo `inc/enqueue.php`

- Hook `wp_enqueue_scripts`.
- Handle `wave-tuning-style`, src `get_stylesheet_directory_uri() . '/style.css'`, dependency `array( 'ipsum-style' )`, version `filemtime`.
- Handle `wave-tuning-animations` cho `assets/js/animations.js` nếu file tồn tại, ở footer, dependency không có `generate-style`. Version `filemtime`. Text domain set script: có thể gọi `wp_set_script_translations` với domain `wave-tuning` cho chuỗi mới. File JS copy giữ domain `skvn-marine` bên trong `translate()` như bản gốc — không find-replace domain trong JS ở lát cắt này.
- Không enqueue `archive-categories.js`, `group-wide-size-editor.js`.

Parent đăng ký `ipsum-style` ở priority mặc định (`ipsum/functions.php:70`). Child dùng priority `11` để handle parent đã có.

### 3.6 Tạo `inc/page-display-controls.php` và asset

Viết lại, không copy nguyên `skvn-marine/inc/page-display-controls.php`.

Giữ nguyên key:

- `_skvn_hide_header`
- `_skvn_hide_footer`
- `_skvn_hide_title`
- `_skvn_full_width_canvas`
- `_skvn_page_display_preset`
- Giá trị preset: `default`, `skvn_landing_canvas`, `skvn_request_quote_page`, `custom`

Hành vi giữ:

- Chỉ `page` (`register_post_meta` post type `page`), giống `:41-50`.
- Preset `skvn_landing_canvas` và `skvn_request_quote_page` vẫn bật hide title + full width (`:274-282`).
- Body class giữ tên: `skvn-hide-header`, `skvn-hide-footer`, `skvn-hide-title`, `skvn-full-width-canvas` (`:210-215`).
- Sanitize preset whitelist.

Bỏ:

- Khối `GENERATE_VERSION` / `generate_sidebar_layout` (`:30-35`).
- Hàm trả `no-sidebar` (`:232-247`), gồm nhánh `is_product()`.
- Mọi chữ GeneratePress.

JS: tạo `assets/js/page-display-controls.js` từ bản skvn (166 dòng). Sửa help `assets/js/page-display-controls.js:21` thành câu không có GeneratePress, ví dụ `Hide the site header on this page.` Các help khác giữ ý, bỏ “default page title rendered by the theme” nếu câu đó ám chỉ PHP template. Text domain chuỗi **mới hoặc sửa** là `wave-tuning`. Giữ key và value preset.

Editor CSS: copy `assets/css/page-display-controls-editor.css` (31 dòng, chỉ `.skvn-page-display-panel`). Enqueue trong `enqueue_block_editor_assets` cùng JS, `filemtime`, chỉ khi đang sửa `page`.

CSS frontend ẩn part, file `assets/css/page-display.css`, enqueue ở frontend khi `is_page()`:

```css
body.skvn-hide-header header.wp-block-template-part { display: none; }
body.skvn-hide-footer footer.wp-block-template-part { display: none; }
body.skvn-hide-title .wp-block-post-title { display: none; }
```

Bằng chứng selector part: `.local/ipsum/style.css:123-126` chính Ipsum style `header.wp-block-template-part` và `footer.wp-block-template-part`. Selector title là hướng kiểm, vì page pattern Ipsum chứa post title. Sau khi có staging, human xác nhận ba selector. Nếu một selector không khớp DOM, dừng, không thêm selector thứ hai trong cùng lượt.

Không viết CSS cho `skvn-full-width-canvas` ở lát cắt này. Class vẫn được gắn. Không port `style.css:958-1019` và không port `full-width-canvas-editor.css`.

### 3.7 Tạo `assets/js/animations.js`

Copy từ `skvn-marine/assets/js/animations.js` (176 dòng). Giữ nguyên guard dòng 4–8 và reveal `[data-skvn-reveal]` / `.skvn-reveal`. Giữ phần menu drawer. Không thêm animation. Không phụ thuộc GP.

Enqueue vô điều kiện ở frontend là chấp nhận được cho v0.1: file nhỏ, reduced-motion thì return ngay, không có target thì observer không chạy (`:17-20`). Không viết bộ quét content để conditional-load trong lát cắt này.

## 4. File không tạo

| File prompt §4 nêu | Việc của Phase B |
|---|---|
| `inc/block-styles.php` | Không tạo ở lát cắt 1. Style `skvn-section` không có CSS `is-style-skvn-section`. Primary/card/media cần token màu chưa chốt |
| `inc/media.php` | Không tồn tại ở skvn. Không tạo. SEO ảnh ở plugin |
| `inc/typography.php` | Không tạo. Đụng D-palette và injector heading sẽ đè scale Ipsum |
| `inc/preloader.php` | Không tạo. Chưa có bằng chứng dùng trên Tôi học. 781 dòng, có `theme_mod` |
| `inc/plugin-notices.php` | Không tạo. Đang bắt Woo |
| `inc/footer.php` | Không tạo. Renderer GP. Footer page ở plugin. Ipsum đã có footer |
| `inc/header-actions.php` | Không tạo. Hook GP |
| `inc/customizer.php` | Không tạo |
| `inc/windpress.php` | Không tạo |
| `inc/group-wide-size.php` | Không tạo. Owner đúng là plugin, task này không sửa plugin |
| `inc/woocommerce.php`, `product-design.php`, `pdp-related.php` | Không tạo |
| `parts/header.html`, `parts/footer.html` | Không tạo, kể cả file rỗng |
| `templates/*.html` | Không tạo. 11 template Ipsum đã là wrapper một pattern |
| `patterns/*` | Không tạo. 14 pattern skvn: 3 file `*test*` bỏ vì test, Woo/B2B/quote bỏ vì pilot, phần còn (`why-choose-us`, `trust-strip`, `newsletter-band`, `section-intro`, `section-band-wide-content`, `site-footer`, `page-under-construction`) chưa có bằng chứng đang nằm trên Tôi học. `page-soon` và `footer-subscribe` của Ipsum đã phủ “coming soon” và lời mời subscribe |
| `styles/*.json` | Lát cắt 1 không tạo. Chốt 2026-12-10: `wave-paper.json`, `wave-ink.json`, `wave-tide.json` |
| `screenshot.png` | Không copy từ Ipsum hay skvn |
| `single.php`, `archive.php`, `search.php`, `template-skvn-full-width.php` | Không tạo. Block theme không dùng PHP template classic này |

Pattern deferred không bị xóa ở skvn-marine. Chúng chỉ không sang WaveTuning trong lát cắt 1.

## 5. Việc Phase B không làm

- Không chạy build, lint, npm, WP-CLI, không activate theme. In lệnh `php -l` để human chạy.
- Không sửa plugin để Theme Design nhận `wave-tuning`.
- Không đổi namespace `marine-blocks`, hằng `MARINE_BLOCKS_*`, class `.skvn-*`.
- Không thêm dependency, không Tailwind.
- Không đụng production.
- Không viết báo cáo dưới `../goals/`.

## 6. Báo cáo migration (cuối lát cắt 1)

File: `.context/planning/wave-tuning-migration-report.md`.

Mỗi file trong mục 3 và mục 4 một dòng: nguồn, loại, quyết định (GIỮ / ADAPT / BỎ / KHÔNG MANG / CHUYỂN SANG PLUGIN), tiêu chí C, file:line. Không gộp thành “đã mang style.css”.

Thêm:

- Tổng: số file xét, số từng loại quyết định. CSS lát cắt 1 mang **0** rule từ 5356 dòng. Ghi rõ.
- Deferred: Woo, B2B, quote, preloader, typography injector, customizer font, group-wide-size (owner plugin), pattern chưa có bằng chứng dùng, CSS canvas full-width, block style skvn.
- Tension: LOW page-display giữ trong theme. LOW group-wide-size không copy. Không có HIGH nào đã bị code lấp.
- Tên: WaveTuning đã chốt 2026-12-09. Slug `wave-tuning`. Điểm gần với thiết bị WaveTune / thuật ngữ cơ khí, không phải theme WordPress trùng slug. Theme nội bộ thì ghi nhận. Lên wordpress.org hoặc thương mại thì cần tra cứu pháp lý riêng. Không đổi tên.
- Không có mục đối chiếu theme song song.

## 7. Test checklist — prompt §6.3

Human chạy trên staging WP 7.2, parent Ipsum đã cài. Agent Phase B không tự activate.

- [ ] Kích hoạt WaveTuning, không fatal, Site Editor mở (Appearance > Editor).
- [ ] Trang chủ: lát cắt 1 **chưa** port hero hay CSS 760. Kỳ vọng là trang Ipsum kế thừa, không vỡ PHP. Mục “hero Tôi học, hết cap 760, hết dải trắng footer” **chưa pass được** cho đến khi có nội dung trang và quyết định width. Ghi N/A lát cắt 1, không đánh pass.
- [ ] Header/footer: không có file ghi đè. Header/footer Ipsum hiện. Nếu bật Hide header / Hide footer trên một page, part tương ứng ẩn. Chụp DOM nếu selector trượt.
- [ ] `[data-skvn-reveal]`: gắn thử một phần tử, thấy class `is-skvn-revealed` khi scroll. Bật `prefers-reduced-motion: reduce`: script thêm `skvn-reduced-motion` lên `documentElement` và không observe (`animations.js:4-8`).
- [ ] Page Display chỉ hiện khi sửa `page`. Preset `skvn_landing_canvas` và `skvn_request_quote_page` còn trong select. UI không còn chữ GeneratePress.
- [ ] Grep thư mục `wave-tuning` không còn `generate_`, `generate-style`, `theme_mod`.
- [ ] Không có `patterns/*-test.php`.
- [ ] Editor vẫn hiện 7 variation màu và 5 variation chữ của Ipsum, cộng Wave Paper, Wave Ink, Wave Tide. Không tắt variation parent. Chốt 2026-12-09 và 2026-12-10.
- [ ] Mở một single post có comment: pattern parent còn binding `ipsum/comments-cta`. Child không tắt `comments_open`.
- [ ] Human chạy, agent chỉ in lệnh:

```bash
php -l wp-content/themes/wave-tuning/functions.php
php -l wp-content/themes/wave-tuning/inc/setup.php
php -l wp-content/themes/wave-tuning/inc/enqueue.php
php -l wp-content/themes/wave-tuning/inc/page-display-controls.php
```

Evidence gửi lại: screenshot Site Editor, screenshot một page với Hide header bật, console nếu fatal, output `php -l`.

## 8. Điều kiện dừng

Dừng cả lát cắt và hỏi human nếu:

- Định ghi `contentSize`, `wideSize`, palette, hoặc font khác bốn mục đã chốt 2026-12-10.
- Định tạo file trong mục 4.
- Định sửa plugin, skvn-marine, Ipsum, GeneratePress.
- Định đổi `.skvn-*` hoặc meta key.
- Định copy `comments_open` false.
- Selector ẩn header/footer không khớp DOM và muốn bịa selector khác.
- `php` fatal vì parent Ipsum chưa có trên staging. Không “sửa cho chạy” bằng cách nhét template PHP classic.

Được tiếp tục không cần hỏi lại:

- Tạo đúng file mục 3.
- Giữ variation parent và thêm đúng ba variation màu đã chốt.
- Width đã chốt 760 / 1280 ngày 2026-12-10. Không ghi 600 hay 1200.
- Bỏ Woo/B2B.
- Viết báo cáo tại `.context/planning/`.

## 9. Sau lát cắt 1

Chốt 2026-12-10 đã ghi width, font, palette và ba variation vào `theme.json` và `styles/*.json`. CSS component skvn (nút, card, section) vẫn là lát riêng. Pattern chỉ sang khi human chỉ đúng trang Tôi học đang dùng pattern nào. Full-width canvas CSS là lát sau, và phải đọc css-layout-safety-contract trước.

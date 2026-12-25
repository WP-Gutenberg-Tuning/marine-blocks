# Wave Tuning — báo cáo migration, lát cắt 1

Status 2026-12-10: bốn mục dưới đây đã chốt và đã ghi vào theme. Các bảng lát cắt 1 phía dưới giữ nguyên, kể cả dòng lúc đó nói `theme.json` không sửa và `styles/` không tạo.

## Chốt 2026-12-10

1. Content width: `settings.layout.contentSize` `760px`, `settings.layout.wideSize` `1280px`.
2. Font: `styles.typography.fontFamily` là `var(--wp--preset--font-family--inter)`. `styles.elements.heading.typography.fontFamily` là `var(--wp--preset--font-family--besley)`. Không thêm `fontFamilies`. Không Instrument Serif. Không file font mới. Không tách h4–h6 sang sans, vì câu chốt là heading Besley.
3. Palette prefix `wave-tuning-*`. Answers không nêu prefix khác ngoài `skvn-*`. Mười màu có hex trong answers dùng slug mới. Sáu slug Ipsum (`base`, `contrast`, `accent-1`, `accent-3`, `accent-5`, `accent-6`) nằm cùng mảng, vì `WP_Theme_JSON::merge` thay cả palette khi child khai key này. Không giữ slug `skvn-*`. Không đổi class `.skvn-*`. Không đổi plugin. Ba gradient `skvn-navy-deep`, `skvn-ocean`, `skvn-midnight` không có giá trị trong answers, nên không khai.
4. Ba file: `styles/wave-paper.json` (Wave Paper), `styles/wave-ink.json` (Wave Ink), `styles/wave-tide.json` (Wave Tide). Mỗi file chỉ có `title` và `settings.color.palette` của sáu slug, hex theo bảng 4A–4C. Không tắt 7 màu + 5 chữ của Ipsum. Không có PHP gỡ variation.

Ghi thêm 2026-12-10: ba gradient lấy nguyên chuỗi CSS từ `wp-content/themes/skvn-marine/theme.json`. Slug mới: `wave-tuning-navy-deep` (Wave Tuning Navy Deep), `wave-tuning-ocean` (Wave Tuning Ocean), `wave-tuning-midnight` (Wave Tuning Midnight). `settings.color.gradients` thay cả mảng theme-origin, nên `gradient-1` và `gradient-2` của Ipsum được ghi lại nguyên. Ba variation không thêm gradient: chúng chỉ đè sáu slug palette, và variation màu Ipsum cũng không khai lại `gradients`.

Page Display giữ lát cắt 1. Không sửa PHP, JS, CSS của page-display.

Ngày lát cắt 1: 2026-12-09. Làm theo `.context/planning/WAVETUNING-001-plan.md`. Khi plan và phân tích lệch nhau, plan thắng. Không có runtime PASS.

Đã đọc: plan (hết file), phân tích Ipsum vs GeneratePress (bảng quyết định), prompt WaveTuning §5 bảng C1–C7, `docs/standards/css-layout-safety-contract.md` trước CSS header/footer. CSS lát này chỉ là `display: none` trên template part, không phải rule width / full-bleed.

Tiêu chí C: C1 phụ thuộc GeneratePress thì bỏ hoặc làm lại; C2 không dùng cho pilot blog / Woo-B2B thì bỏ; C3 đổi theme vẫn cần thì thuộc plugin; C4 Ipsum đã có hoặc chưa được phép ghi đè; C5 phạm vi load, không `100vw` + margin âm, không `overflow-x` che tràn; C6 motion và editor; C7 prefix `wave_tuning_`, sanitize, không `@`.

## 1. File lát cắt 1

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `wp-content/themes/wave-tuning/style.css` | CSS shell | GIỮ | C4, C7 | Header 11 dòng giữ Theme Name Wave Tuning, Template ipsum, Text Domain wave-tuning, Version 0.1.0, Requires at least 7.2, Requires PHP 7.4, Update URI false. Description đổi thành một câu blog pilot. Không thêm rule. |
| `wp-content/themes/wave-tuning/theme.json` | JSON | GIỮ | C4 | Chỉ `$schema` + `"version": 3`. Không ghi `layout`, `palette`, `fontFamilies`. Không copy Ipsum 1190 dòng hay skvn 204 dòng. |
| `wave-tuning/functions.php` | PHP | BẢN MỚI | C4, C7 | Chỉ `require` `inc/setup.php`, `inc/enqueue.php`, `inc/page-display-controls.php` khi `file_exists`. Không copy mảng `skvn-marine/functions.php:10-26`. Không filter `comments_open` / `pings_open` (`skvn-marine/functions.php:28-30`). |
| `wave-tuning/inc/setup.php` | PHP | ADAPT | C1, C7 | `load_theme_textdomain( 'wave-tuning' )`. Category `wave-tuning`, label `Wave Tuning`. Không `add_theme_support( 'woocommerce' )`, không `register_nav_menus`, không `add_editor_style`. Nguồn bỏ: `skvn-marine/inc/setup.php:26-36`. Parent đã lo editor style (`.local/ipsum/functions.php:20-24`). |
| `wave-tuning/inc/enqueue.php` | PHP | ADAPT | C1, C5, C7 | Handle `wave-tuning-style`, dependency `ipsum-style`, `filemtime`, priority 11. Handle `wave-tuning-animations` ở footer, không dependency `generate-style`. `wp_set_script_translations` domain `wave-tuning`. Nguồn: `skvn-marine/inc/enqueue.php:24-41` phụ thuộc `generate-style`. Parent đăng ký `ipsum-style` tại `.local/ipsum/functions.php:56-67`, hook priority mặc định dòng 70. |
| `wave-tuning/inc/page-display-controls.php` | PHP | ADAPT | C1, C6, C7 | Viết lại. Giữ meta `_skvn_hide_header`, `_skvn_hide_footer`, `_skvn_hide_title`, `_skvn_full_width_canvas`, `_skvn_page_display_preset` và preset `default`, `skvn_landing_canvas`, `skvn_request_quote_page`, `custom`. Chỉ post type `page`. Preset landing và request-quote bật hide title + full width. Body class giữ `skvn-hide-header`, `skvn-hide-footer`, `skvn-hide-title`, `skvn-full-width-canvas`. Sanitize whitelist. Bỏ khối `GENERATE_VERSION` / `generate_sidebar_layout` và hàm `no-sidebar` gồm `is_product()` (`skvn-marine/inc/page-display-controls.php:30-35`, `:232-247`). Không port filter canvas editor. |
| `wave-tuning/assets/js/page-display-controls.js` | JS | ADAPT | C1, C6 | 166 dòng, từ `skvn-marine/assets/js/page-display-controls.js`. Help header đổi thành `Hide the site header on this page.` domain `wave-tuning` (bản gốc dòng 21 có chữ GeneratePress). Help title đổi thành `Hide the page title on this page.` domain `wave-tuning`. Key, value preset, và các chuỗi còn lại giữ domain `skvn-marine`. |
| `wave-tuning/assets/js/animations.js` | JS | GIỮ | C5, C6 | Copy nguyên 176 dòng từ `skvn-marine/assets/js/animations.js`. Guard `prefers-reduced-motion` dòng 4–8 thêm `skvn-reduced-motion` rồi return. Reveal `[data-skvn-reveal]` / `.skvn-reveal`, class `is-skvn-revealed`. `translate()` giữ domain `skvn-marine`. Enqueue không điều kiện ở frontend: file nhỏ, reduced-motion thì thoát, không có target thì observer không chạy (`:17-20`). |
| `wave-tuning/assets/css/page-display-controls-editor.css` | CSS | GIỮ | C6 | Copy nguyên 31 dòng. Chỉ class `.skvn-page-display-panel`. Enqueue `enqueue_block_editor_assets` cùng JS, `filemtime`, chỉ khi sửa `page`. |
| `wave-tuning/assets/css/page-display.css` | CSS | BẢN MỚI | C1, C5 | Ba rule `display: none`. Không copy từ 5356 dòng `style.css`. Chờ human xác nhận DOM trên staging. Nếu một selector trượt, dừng, không thêm selector thứ hai. |

Selector frontend, chưa xác nhận trên DOM staging:

- `body.skvn-hide-header header.wp-block-template-part` — Ipsum style chính part này tại `.local/ipsum/style.css:123-126`.
- `body.skvn-hide-footer footer.wp-block-template-part` — cùng chỗ.
- `body.skvn-hide-title .wp-block-post-title` — hướng kiểm. Page pattern Ipsum có post title tại `.local/ipsum/patterns/hidden-page.php:22`. Không dùng `.entry-title` (`skvn-marine/style.css:954`).

Không có CSS cho `skvn-full-width-canvas`. Class vẫn được gắn. Không port `skvn-marine/style.css:958-1019` và không port `assets/css/full-width-canvas-editor.css`.

## 2. CSS `skvn-marine/style.css` — 0 rule được mang

File nguồn 5356 dòng. Lát cắt 1 không copy rule nào từ file đó vào child.

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `style.css:1-11` header `Template: generatepress` | CSS | BỎ | C1 | Shell Wave Tuning đã là `Template: ipsum` (`wave-tuning/style.css:5`). |
| `style.css:13-73` khối `:root` token, font, width | CSS | KHÔNG MANG | C4 | `--skvn-font-heading` Instrument Serif `:64`. `--skvn-content-width: 760px` `:71`, `--skvn-wide-width: 1200px` `:72`. D-palette, D-font, width đang mở. |
| `style.css:75-437` base, nút, card, media | CSS | KHÔNG MANG | C4 | Nút `is-style-skvn-primary` `:167-169`. Card `:417-423`. Media `:425-428`. Phụ thuộc token `--skvn-color-*` chưa được phép ghi. Không có rule `is-style-skvn-section`. |
| `style.css:438-446` `.site-header`, `.inside-header` | CSS | BỎ | C1 | Selector GeneratePress. Ipsum dùng template part. |
| `style.css:447-942` khoảng giữa header GP và khối ẩn | CSS | KHÔNG MANG | C4 | 0 rule sang child. Footer grid skvn tại `:938-941` dùng token chưa chốt. |
| `style.css:943-966` ẩn `.site-header`, `.main-navigation`, `.site-footer`, `.footer-widgets`, `.entry-title` | CSS | BỎ | C1 | Thay bằng selector part ở `page-display.css`, không copy selector này. |
| `style.css:969-1066` neutralize alignfull / canvas GP | CSS | BỎ | C1, C5 | Comment `:969` và `:1005` nói rule GeneratePress. `:1059-1066` là biến thể template legacy. FSE không có rule `(0,3,1)`. |
| `style.css:1068-3077` hero và component cho đến trước archive | CSS | KHÔNG MANG | C4 | Hero `.skvn-pattern-hero` `:1072`. Lát cắt 1 chưa port hero. Palette chưa chốt (plan §9). |
| `style.css:3078-3666` Archive Style C | CSS | BỎ | C1 | Comment `:3080` width chảy từ canvas GeneratePress. |
| `style.css:3667-4674` Single Product Woo | CSS | BỎ | C1, C2 | Comment `:3668`. Selector `.inside-article` `:3674`. Pilot không mang Woo. |
| `style.css:4675-5154` Single Post Style C | CSS | BỎ | C1 | Nằm trong khoảng plan cấm 3667–5356. Comment `:4677` canvas GeneratePress. |
| `style.css:5155-5356` Woo archive | CSS | BỎ | C1, C2 | `body.skvn-woo-archive` `:5158`. Cuối file `:5356`. |

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `skvn-marine/assets/css/full-width-canvas-editor.css` | CSS | BỎ | C1 | 67 dòng. Bản editor của rule canvas GP, kèm width chưa chốt. Không tạo file này trong child. |

## 3. PHP không tạo

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `inc/block-styles.php` | PHP | KHÔNG MANG | C4 | Đăng ký `skvn-primary`, `skvn-section`, `skvn-card`, `skvn-rounded-media` tại `:22-52`. CSS primary/card/media cần token chưa chốt. `is-style-skvn-section` không có trong `style.css`. |
| `inc/media.php` | PHP | CHUYỂN SANG PLUGIN | C3, C6 | File không tồn tại trong `skvn-marine`. Dừng, không tạo. SEO ảnh ở plugin `modules/seo-settings/seo-settings.php:15`, option `skvn_image_upload_seo`. |
| `inc/typography.php` | PHP | KHÔNG MANG | C3, C4 | Injector theme sẽ đè scale Ipsum. Admin typography đã ở plugin `typography-settings.php:13-14`. Không copy contract `skvn_marine_design_sidebar_contract`. |
| `inc/preloader.php` | PHP | BỎ | C2, C3 | 781 dòng, có `theme_mod`. Chưa có bằng chứng đang dùng. Plugin đã load `preloader-settings.php` (`marine-blocks.php:39`). |
| `inc/plugin-notices.php` | PHP | BỎ | C2 | `:74-78` bắt WooCommerce. Pilot blog không kéo notice thiếu Woo. |
| `inc/footer.php` | PHP | BỎ | C1, C3 | Renderer `generate_footer` `:13-28`. Option `skvn_footer_page_id` ở plugin `modules/footer-settings/footer-settings.php:12`. Ipsum đã có footer part. |
| `inc/header-actions.php` | PHP | BỎ | C1, C3 | Hook `generate_after_header_content` `:12`. Option ở plugin `modules/header-settings/header-settings.php:10-12`. |
| `inc/customizer.php` | PHP | BỎ | C1 | `get_theme_mod( 'skvn_font_preset' )` `:104`. Preset Instrument Serif `:25-69`. `theme_mod` không sang theme mới. |
| `inc/windpress.php` | PHP | BỎ | C2 | Hàm rỗng. Không thêm pipeline Tailwind. |
| `inc/group-wide-size.php` | PHP | CHUYỂN SANG PLUGIN | C3 | Vá `render_block_core/group` `:1-17` vì Category Grid. Owner là plugin. Task này không sửa plugin và không copy file. |
| `inc/woocommerce.php` | PHP | BỎ | C1, C2 | Hook Woo và `generate_sidebar_layout` `:539`. |
| `inc/product-design.php` | PHP | BỎ | C2 | Toàn hook product. |
| `inc/pdp-related.php` | PHP | BỎ | C2 | Related product, `:213-215`. |
| `inc/templates/archive-product-card.php` | PHP | BỎ | C2 | Card Woo. |
| `inc/templates/related-product-card.php` | PHP | BỎ | C2 | Card Woo. |
| `single.php` | PHP | BỎ | C1, C4 | `get_header()` `:12`. Ipsum có template HTML. |
| `archive.php` | PHP | BỎ | C1, C2, C4 | `get_header()` `:12`. Phần Woo không sang pilot. |
| `search.php` | PHP | BỎ | C1, C2, C4 | `get_header()` `:6`. Tự mô tả search B2B `:3`. |
| `template-skvn-full-width.php` | PHP | BỎ | C1, C4 | `get_header()` `:15`. Block theme không dùng PHP template classic. |
| `skvn-marine/functions.php:28-30` | PHP | BỎ | C2, C4, C6 | `comments_open` và `pings_open` về false. Binding Ipsum trả chuỗi rỗng khi comment đóng (`.local/ipsum/functions.php:94-96`). |

## 4. JS không mang

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `assets/js/archive-categories.js` | JS | BỎ | C2 | 45 dòng. Archive Woo. Không enqueue. |
| `assets/js/group-wide-size-editor.js` | JS | CHUYỂN SANG PLUGIN | C3 | 69 dòng. Cùng owner với `inc/group-wide-size.php`. Không enqueue, không sửa plugin. |

## 5. Pattern — không tạo thư mục `patterns/`

Pattern skvn không bị xóa. Chúng chỉ không sang Wave Tuning trong lát cắt 1.

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `patterns/card-grid-test.php` | Pattern | BỎ | C2 | Slug `skvn-marine/card-grid-test` `:4`. File test. |
| `patterns/homepage-test.php` | Pattern | BỎ | C2 | Slug `skvn-marine/homepage-test` `:4`. File test. |
| `patterns/artifact-exporter-test.php` | Pattern | BỎ | C2 | Slug `skvn-marine/artifact-exporter-test` `:4`. File test. |
| `patterns/woo-category-strip.php` | Pattern | BỎ | C2 | Slug `skvn-marine/woo-category-strip` `:4`. Woo. |
| `patterns/woo-product-grid.php` | Pattern | BỎ | C2 | Slug `skvn-marine/woo-product-grid` `:4`. Woo. |
| `patterns/b2b-seafood-feature-showcase.php` | Pattern | BỎ | C2, C3 | Slug `:4`. Showcase là block plugin (`:6`). |
| `patterns/request-quote-page.php` | Pattern | BỎ | C2 | Slug `skvn-marine/request-quote-page` `:4`. Quote không thuộc pilot. |
| `patterns/why-choose-us.php` | Pattern | KHÔNG MANG | C2 | Slug `:4`. Chưa có bằng chứng đang nằm trên Tôi học. |
| `patterns/trust-strip.php` | Pattern | KHÔNG MANG | C2 | Slug `:4`. Chưa có bằng chứng đang dùng. |
| `patterns/newsletter-band.php` | Pattern | KHÔNG MANG | C2, C4 | Slug `:4`. Ipsum đã có `footer-subscribe` cho lời mời subscribe. |
| `patterns/section-intro.php` | Pattern | KHÔNG MANG | C2 | Slug `:4`. Chưa có bằng chứng đang dùng. |
| `patterns/section-band-wide-content.php` | Pattern | KHÔNG MANG | C2, C4 | Slug `:4`. Mô tả `:6` gắn inner 1200px. Width chưa chốt. |
| `patterns/site-footer.php` | Pattern | KHÔNG MANG | C2, C4 | Slug `:4`. Ipsum đã có footer part. |
| `patterns/page-under-construction.php` | Pattern | KHÔNG MANG | C2, C4 | Slug `:4`. Ipsum `patterns/page-soon.php` đã phủ coming soon. |

## 6. File FSE và plugin — không tạo trong theme

| Nguồn | Loại | Quyết định | C | Bằng chứng |
|---|---|---|---|---|
| `parts/header.html`, `parts/footer.html` | Part | KHÔNG MANG | C4 | Không tạo, kể cả file rỗng. File rỗng sẽ đè part parent. Ipsum part là một dòng pattern. |
| `templates/*.html` | Template | KHÔNG MANG | C4 | 11 template Ipsum đã là wrapper một pattern. Không tạo template HTML. |
| `styles/*.json` | Variation | KHÔNG MANG | C4 | Human 2026-12-09 đã chốt để nguyên 7 variation màu và 5 variation chữ của Ipsum (`WAVETUNING-001-answers-2026-12-09.md`, câu 5). Không tạo `wave-tuning/styles/`. Không viết code gỡ variation parent. Chưa có API đã kiểm chứng để tắt variation. |
| `screenshot.png` | Ảnh | KHÔNG MANG | C4 | Không copy từ Ipsum hay skvn. |
| Block Marine Blocks (slider, slide, step-slider, step-slide, accordion, card, card-grid, responsive-spacer, product-collection, product-category-grid, post-collection, feature-showcase) | PHP/JS plugin | CHUYỂN SANG PLUGIN | C3 | Đã đăng ký từ `marine-blocks.php:41`. Class `.skvn-*` giữ nguyên. Theme không copy block. |

## Tổng

64 dòng trong các bảng trên.

| Quyết định | Số dòng |
|---|---|
| GIỮ | 4 |
| ADAPT | 4 |
| BẢN MỚI | 2 |
| BỎ | 33 |
| KHÔNG MANG | 17 |
| CHUYỂN SANG PLUGIN | 4 |

CSS lát cắt 1 mang **0** rule từ 5356 dòng `skvn-marine/style.css`.

File viết trong `wp-content/themes/wave-tuning/`: `style.css` (chỉ Description và xóa comment shell), `functions.php`, `inc/setup.php`, `inc/enqueue.php`, `inc/page-display-controls.php`, `assets/js/animations.js`, `assets/js/page-display-controls.js`, `assets/css/page-display-controls-editor.css`, `assets/css/page-display.css`. `theme.json` không đổi.

Nguồn thiếu và đã dừng riêng file đó: `skvn-marine/inc/media.php` không có. Không tạo file thay thế.

## Deferred

Woo, B2B, quote, preloader, typography injector, customizer font, group-wide-size (owner plugin, không sửa plugin trong task này), pattern chưa có bằng chứng đang dùng, CSS canvas full-width, block style skvn (`skvn-primary`, `skvn-section`, `skvn-card`, `skvn-rounded-media`).

Lát cắt 1 ghi variation Ipsum để nguyên, chưa tạo `styles/`, và để width, font, palette mở. Chốt 2026-12-10 ở đầu file thay trạng thái đó: width 760/1280, font Inter/Besley, palette `wave-tuning-*`, ba variation màu, 7 màu + 5 chữ của Ipsum vẫn để nguyên.

## Tension

- LOW: Page Display giữ trong theme. Nó điều khiển ẩn part của trang, không phải block plugin.
- LOW: `group-wide-size` không copy. Owner đúng là plugin. Task cấm sửa plugin.
- Không có tension HIGH nào bị code lấp. Không ghi width, palette, font. Không tắt variation. Không đổi class `.skvn-*` hay meta `_skvn_*`. Không sửa plugin, skvn-marine, Ipsum, GeneratePress.

## Tên

WaveTuning đã chốt 2026-12-09. Slug `wave-tuning`. Điểm gần với thiết bị WaveTune / thuật ngữ cơ khí, không phải theme WordPress trùng slug. Theme nội bộ thì ghi nhận. Lên wordpress.org hoặc thương mại thì cần tra cứu pháp lý riêng. Không đổi tên.

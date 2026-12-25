# 118 — Sửa hero slider hiện có trên FSE (1.4.1)

Đọc `.context/planning/INDEX-MARINE-BLOCKS-WAVE-TUNING.md` trước. Làm trên nhánh `feature/marine-blocks-wave-tuning`, không làm trên `main`.

> Ngày: 2026-12-10. Đây là kế hoạch sửa block slider đã có. Không tạo hero mới, không tạo template theme thay slider.
> Không sửa source trong lượt viết plan này.
> Trạng thái 2026-12-10: source đã bắt đầu trên nhánh `feature/marine-blocks-wave-tuning`. Không phải chuyển milestone. Runtime chưa PASS.

## Phản biện 2026-12-10 — slider hiện có trên cả hai theme

Mục tiêu là block `skvn-marine/slider` đã lưu không gãy trên **cả** `skvn-marine` (child GeneratePress) và `wave-tuning` (child Ipsum). Không phải hero mới. Đo live https://toihoc.whyschools.org/ (viewport 1920×1080) và source slider bác các hướng trong research và trong phần “Cách sửa” bên dưới khi hướng đó chỉ đúng một theme. Bốn điểm sau sửa plan. Thân plan cũ giữ nguyên ở các mục tiếp theo; chỗ nào mâu thuẫn với bốn điểm này thì đã sửa tại chỗ.

Selector đã đối chiếu, không suy từ tên class:

- GeneratePress (runtime `inc/class-html-attributes.php` `site_header()`): header có `id="masthead"`. `inc/markup.php` `generate_header_classes()` thêm class `site-header`. Cùng một phần tử. `content-page.php` bọc nội dung trong `.entry-content`. `inc/css-output.php` rule `body:not(.no-sidebar) .entry-content .alignfull` là `(0,3,1)`: margin âm và `width: calc(100% + padding)`. Child `skvn-marine` cũng chọn `.entry-content` và `.site-header`.
- FSE / Wave Tuning: live header là `header.wp-block-template-part`, cao 134px, không có `#masthead`. `wp-content/themes/wave-tuning/assets/css/page-display.css` ẩn header/footer bằng đúng selector đó. Theme Wave Tuning không có chuỗi `.entry-content`. Trang live có 3 `.wp-block-template-part`, không phải 13.

### 1. Màu overlay — bỏ preset Wave Tuning

Research bảo màu phải đọc `var(--wp--preset--color--<slug>)`. Plan phía dưới từng chọn `var(--wp--preset--color--wave-tuning-blue-950, #073b5a)`. Slug đó không có trên skvn-marine. Site GeneratePress sẽ rơi về hex `#073b5a`. Site FSE đổi overlay sang `#082f49` chỉ vì slug của Wave Tuning. Đó vẫn là màu của một theme.

Đã mở palette. Không có slug màu chung:

| Theme | Slug màu | Hex navy gần overlay |
|---|---|---|
| skvn-marine | `skvn-blue-950`, `skvn-blue-900`, … `skvn-white`. Không có `base` / `contrast` / `accent-*` trong palette. Slug `base` trong theme này là cỡ chữ. | `skvn-blue-950` = `#082f49` |
| wave-tuning | Ipsum `base`, `contrast`, `accent-1`, `accent-3`, `accent-5`, `accent-6`, rồi `wave-tuning-blue-950` … `wave-tuning-white` | `wave-tuning-blue-950` = `#082f49` |

`#082f49` không phải overlay đang chạy. Overlay đo được là `#073b5a`. Hex đó không nằm trong `theme.json` nào.

Trong source slider, màu overlay không phải attribute đã lưu. `src/slide/block.json` chỉ có `overlayOpacity` (số; trang live 0.55). `marine_blocks_render_slide()` in `<span class="skvn-slide__overlay" style="opacity:…">`. `backgroundFillColor` / `backgroundFillGradient` chỉ thành `background` inline trên **vỏ slide** khi `backgroundFillMode` là `custom` (`marine_blocks_resolve_slide_fill_background()`). Đó không phải lớp phủ trên ảnh. Slider có đặt biến từ attribute cho điểm lấy nét (`--skvn-slide-bg-pos-x` / `--skvn-slide-bg-pos-y`) và cho offset viewport. Không có attribute màu overlay nên không có biến nào để slider set cho lớp phủ.

Nguồn màu đã có, và nó ra cùng một giá trị trên cả hai theme, là rule plugin:

```css
.skvn-slide__overlay {
	background: #073b5a;
}
```

(`src/slider/style.css`). Giữ nguyên. Không thêm palette. Không đổi tên class `.skvn-*`. Không đọc `--wp--preset--color--wave-tuning-blue-950` hay `--wp--preset--color--skvn-blue-950`. Opacity vẫn là attribute đã lưu.

### 2. Rộng — giữ cả hai đường

Research gộp “bỏ `alignfull` hard-code, để core một class” thành một việc. Một rule chỉ khớp `.entry-content` chữa GeneratePress và trượt FSE (trang Tôi Học không có `.entry-content`, nên `max-width: 1280px` của alignwide thắng: hộp rộng 1280, `left: 0`, khoảng trắng phải ~640px). Một rule bỏ reset GeneratePress thì gãy skvn-marine: rule GP `(0,3,1)` kéo `.alignfull` bằng margin âm và `calc(100% + 80px)`. Rule plugin trong `.entry-content` là bốn class `(0,4,0)`, thắng GP. Rule hero mới không có `.entry-content` chỉ là `(0,3,0)` — thua GP. Nó không được thay rule cũ.

Plan giữ cả hai:

- Đường GeneratePress, giữ nguyên: `.entry-content .wp-block-skvn-marine-slider.skvn-slider.alignfull` và bản `.alignwide`, cả hai namespace `skvn-marine` và `marine-blocks`. `width: 100%`, `max-width: none`, `margin-left/right: 0`.
- Đường FSE, thêm cho hero đã là `alignfull`, không cần `.entry-content`: `width: 100%`, `max-width: none`, `margin: 0`. Không `100vw` / `50vw`.

### 3. Đo header — cả FSE và GeneratePress, cấm ghi 0px khi trượt

`view.ts` đang `querySelector('#masthead, .site-header')` rồi luôn `setProperty('--skvn-slider-viewport-offset', '…px')`, kể cả 0. Trang Wave Tuning không có hai selector đó. Header thật (`header.wp-block-template-part`, 134px, `position: static`) bị bỏ qua. Biến thành `0px`. `var(--skvn-slider-viewport-offset, 5rem)` không rơi về `5rem` khi biến đã là `0px`. Cao slider 1080px, top 166, đáy vượt màn hình đầu. Ghi `0px` khi header nhìn thấy không được tìm thấy chính là lỗi trên Wave Tuning.

Sửa script phải tìm được **cả** `header.wp-block-template-part` **và** `#masthead` / `.site-header`. Bỏ `#masthead` thì skvn-marine mất offset: header GP là một phần tử mang cả id lẫn class đó. Không dừng ở selector FSE. Đi lần lượt, bỏ phần tử `display: none` / `visibility: hidden` / cao 0, lấy phần tử nhìn thấy đầu tiên. `querySelector` một chuỗi phẩy là thứ tự trong DOM, không phải thứ tự ưu tiên — phải thử từng selector. Không đo `.wp-block-template-part` trần (trang có 3 part). Header `static`/`relative` thì cộng chiều cao. Header `fixed`/`sticky` không cộng. Không tìm thấy header nhìn thấy thì **gỡ** biến, không ghi `0px`, để fallback `5rem` còn sống. `#wpadminbar` giữ như hiện tại. Nhánh một slide đang `return` trước `resize`: trang live một slide phải vẫn đo lại trên `resize` và `load`.

### 4. Một chủ căn lề cho hero — không migration

Chủ của hero là `alignfull` do chuỗi class PHP. `block.json` đã có `supports.align: ["wide","full"]` và `attributes.align.default` `"wide"`. Core in `alignwide` từ attribute. PHP luôn nối `alignfull`. Hai class, một phần tử. Không đổi default của cả block (showcase và card carousel dùng chung). Không `setAttributes`, không viết lại bài.

Sau khi sửa, attribute đã lưu vẫn là `wide` trên cả hai theme.

- **skvn-marine**, trang hero đang có cả `alignwide` và `alignfull`: render hero chỉ còn class `alignfull`. Rộng vẫn do rule `.entry-content … alignfull` `(0,4,0)`. Hôm nay rule đó đã kéo cả alignwide lên full trong content GP, nên hero không bị kẹp 1280 và không bị margin âm của GP. Bỏ token `alignwide` không làm hero GP tụt về wide, và không được làm mất rule `.entry-content`. Slider không phải hero giữ cả hai class như hiện tại.
- **wave-tuning**, cùng markup đã lưu: render hero cũng chỉ còn `alignfull`. Không có `.entry-content`, nên rule GP không ăn. Rule hero mới bỏ `max-width: 1280px`. Nền hero rộng theo cha (header đo 1910px, slider hiện `left: 0`). Chữ vẫn trong `.skvn-slider--hero .skvn-slide__content` (`max-width: 72rem`, con trực tiếp `max-width: 48rem`).

## Xung đột tên 1.4.1

AGENTS.md vẫn ghi current milestone là **1.4.0 — Marine Blocks Migration**, và dòng version **1.4.1** vẫn là **SKVN Theme Init Setup UI**. Human 2026-12-10 gán **fix slider FSE này** vào 1.4.1. Plan này ghi nhận lệnh đó.

Không xóa tên cũ. 1.4.1 vẫn còn tên Setup UI trong bảng version cho đến khi human đổi milestone. File `115_VER_1_4_1_GROUP_CUSTOM_WIDE_SIZE_PLANNING.md` cũng đang mang nhãn 1.4.1 cho một việc khác; plan này không đổi tên file 115 và không gộp hai việc. Con trỏ milestone giữ ở **1.4.0**. Không sửa AGENTS.md, không sửa MILESTONES, không bump version.

## Phê bình `docs/ideations/hero-slider-fse-research.md`

Báo cáo đọc handbook và plugin ngoài. Phần kết luận về source SKVN lấy từ context giao việc, không mở repo lúc nghiên cứu (báo cáo tự ghi ở mục “Không xác minh được”, điểm 4). Đo live 2026-12-10 trên https://toihoc.whyschools.org/ và source hiện tại bác một phần chuỗi nhân–quả đó. Giữ những gì đo và code xác nhận. Bỏ những gì đo bác.

### Giữ

- Trang lỗi là block theme: WordPress 7.2, `body` có `wp-theme-ipsum wp-child-theme-wave-tuning`. Không có `#masthead`, không có `.site-header`. Header là `header.wp-block-template-part`, `position: static`, cao 134px, rộng 1910px.
- Slider trên trang vẫn là block cũ `skvn-marine/slider` (class `wp-block-skvn-marine-slider`), một slide, preset hero, `heightPreset` viewport-below-header. Ảnh nền WhySchools-Laptop-notebook.webp. Overlay nhìn thấy là `rgb(7, 59, 90)` = `#073b5a` ở opacity 0.55.
- `theme.json` của Wave Tuning có `contentSize` 760px, `wideSize` 1280px, preset `--wp--preset--color--wave-tuning-blue-950` = `#082f49`. Overlay plugin và navy của theme là hai màu.
- Căn kép là có thật: class live gồm cả `alignfull` và `alignwide`. Hộp slider `left: 0`, rộng 1280px, `max-width: 1280px`, khe trắng bên phải khoảng 640px, không có scrollbar ngang. Header rộng 1910px nên khe đó là wide-size đang kẹp hero, không phải trang bị tràn.
- Source thật sự hard-code `alignfull` trong `modules/slider-render/slider-render.php` (chuỗi class trước `get_block_wrapper_attributes()`). Source thật sự đo header bằng `'#masthead, .site-header'` trong `src/slider/view.ts`. Source thật sự tô `.skvn-slide__overlay` bằng `#073b5a`.

### Sửa

1. **13 template part là sai.** Live đúng **3** `.wp-block-template-part`: header, footer, và search ghim dưới cùng. Selector cần dùng là `header.wp-block-template-part`, không phải “đếm 13 part rồi đoán header”.
2. **Fallback 5rem không phải chiều cao đang chạy.** CSS có `calc(100dvh - var(--skvn-slider-viewport-offset, 5rem))` trong `src/slider/style.css`. Biến đúng tên là `--skvn-slider-viewport-offset`, không phải `--skvn-header-height`. Script ghi inline `0px` khi selector trượt. `var()` đã có giá trị `0px` thì **không** rơi về `5rem`. Kết quả đo: cao 1080px, top 166, bottom 1246, tràn khỏi màn hình đầu. 1080px là `100dvh - 0`, không phải `100dvh - 5rem` (5rem ≈ 80px, ra khoảng 1000px).
3. **`supports.align` không thiếu.** `src/slider/block.json` đã có `"align": ["wide", "full"]` và `attributes.align.default` là `"wide"`. Hai class không đến từ “core không quản align”. Core thêm `alignwide` vì attribute (mặc định wide). PHP luôn nối thêm `alignfull`. Hai nguồn, một phần tử. Reset rộng của plugin lại nằm trong `.entry-content …`, còn trang FSE này không có `.entry-content`, nên `max-width: 1280px` của alignwide thắng. `alignfull` chỉ làm block thoát rule margin auto của layout constrained, nên hộp dính trái (`left: 0`) và thừa trắng bên phải.
4. **Không có request Google Fonts.** HTML live không có `fonts.googleapis.com`. `src/slider/style.css` không có `@import`. Manrope do Ipsum host. H1 hero 76px Inter trong khi preset heading của theme là Besley: plugin không set `font-family` trên heading hero, nên đây không phải bug `@import`. Không sửa font trong fix này.
5. **Footer ẩn không chứng minh `generate_footer` chết.** Footer có trong DOM, `display: none` vì body `skvn-hide-footer`. Chữ footer là credit của theme, không phải footer page tùy chọn. Page Display (slice 1) đang làm đúng việc ẩn. Không mở lại hook footer, không thêm block footer-page, không rẽ `wp_is_block_theme()` cho việc này.
6. **Plugin không còn là `skvn-marine-blocks` v1.3.7 ở đường dẫn báo cáo giả định.** Source đăng ký block chính là `marine-blocks/slider` (`block.json` version 1.4.0). `marine-blocks.php` vẫn đăng ký tên cũ `skvn-marine/{slug}` để content đã lưu render. Trang live dùng tên cũ. Fix này không đổi namespace và không đổi class `.skvn-*`.

### Tách “sửa slider hiện có” khỏi “hero FSE mới”

Báo cáo đề xuất gần như một block hero khác: class `skvn-hero-slider`, preset chiều cao mới (`ratio`, `fixed`, `content`), `supports.color/spacing/typography`, pattern full-width, variation mới, `settings.custom` trong theme, filter `skvn_hero_header_height`, block `footer-page`, preloader resolve palette, nút Pause/Stop, editor stacked preview, Interactivity API. Những mục đó không phải bug đang đo.

Bug đang đo, trên **cùng** slider đã lưu, là ba việc:

- Hero bị kẹp ở wide 1280 vì vừa `alignfull` vừa `alignwide`, và reset của plugin không ăn trên FSE.
- `viewport-below-header` trừ 0px thay vì header FSE 134px.
- Overlay đang là `#073b5a` của plugin; navy theme là `#082f49`. Hai màu khác nhau. Quyết định màu nằm ở phản biện 2026-12-10 phía trên: không đổi sang slug Wave Tuning.

Preloader (`skvn-blue-950` / `skvn-navy-deep`) và footer-page **không** cùng bug này. Hoãn. Không làm trong 1.4.1 của plan này.

## Vấn đề

Slider hero `skvn-marine/slider` hiện có sai trên Ipsum/Wave Tuning ở hai chỗ đo được: rộng kẹt ở wide 1280 vì cùng lúc có `alignfull` và `alignwide` và reset `.entry-content` không ăn trên FSE, offset header bằng 0 nên `viewport-below-header` không trừ header FSE 134px. Overlay `#073b5a` là màu của plugin, giữ trên cả hai theme (phản biện 2026-12-10).

## Cách sửa

Sửa block và CSS của plugin để **cùng bản slider đã lưu** đúng trên GeneratePress và trên FSE. Không thêm block hero. Không thêm template theme thay chỗ slider. Không viết lại `heightPreset`. Không đổi attribute đã lưu của trang Tôi Học: render hero bỏ class `alignwide`, script đo đúng header trên cả `header.wp-block-template-part` và `#masthead` / `.site-header`. Overlay giữ `#073b5a` của plugin. Không đọc preset của một theme.

Chủ căn lề của hero là **`alignfull` một mình**. Lý do nằm ở mục sau. Không dùng `100vw` / `50vw` / margin `50vw`.

## Quyết định căn lề: một chủ, và chủ đó là full

Hợp đồng layout (`docs/standards/css-layout-safety-contract.md`): nền cần chạm hai mép trang thì chủ là Full. Wide dừng ở `wideSize` và để lại rãnh trắng. Đo live đúng với câu đó: `max-width` 1280px, khe phải ~640px, header cùng trang rộng 1910px.

`alignwide` trên hero này không phải một lựa chọn căn thứ hai cần giữ. `block.json` mặc định `align` là `wide`. PHP lại luôn gắn `alignfull` cho mọi slider. Core in `alignwide` từ attribute. Hero variation trong `src/slider/variations.ts` không đặt `align`, nên hero mới cũng nhận mặc định wide, rồi PHP cộng full.

Chọn **full** làm chủ duy nhất của preset hero:

- Nền ảnh và overlay phải cùng bề rộng với header (1910px trên trang này), không với cột wide 1280px.
- Chữ trong hero đã bị giới hạn bởi `.skvn-slider--hero .skvn-slide__content` (`max-width: 72rem`, con trực tiếp `max-width: 48rem`). Full không làm H1 chạy hết mép viewport.
- Bỏ token `alignwide` khỏi hero lúc render là hết kẹp 1280 trên FSE, cùng với rule hero không cần `.entry-content`. Trên skvn-marine, hết kẹp không đến từ việc bỏ class: rule `.entry-content` đã kéo hero lên full, và rule đó phải còn. Giữ cả hai class rồi tăng specificity để “đè” wide là hai chủ cùng tính một chiều rộng. Không migration: attribute trong bài vẫn `wide`.

Slider không phải hero giữ nguyên hành vi class hiện tại trong fix này (PHP vẫn nối `alignfull`). Không đổi `attributes.align.default` của cả block, vì default đó dùng chung cho showcase và card carousel.

## File được sửa

Ba file trong `wp-content/plugins/marine-blocks`. Không sửa theme Wave Tuning. Không sửa GeneratePress.

### 1. `modules/slider-render/slider-render.php`

Hiện tại, trong `marine_blocks_render_slider()`:

- Chuỗi class bắt đầu bằng `skvn-slider swiper alignfull`, rồi cộng preset và `skvn-slider--height-{preset}`.
- `get_block_wrapper_attributes()` thêm class align từ attribute. Attribute wide (mặc định hoặc đã lưu) thành `alignwide`. Hero live vì vậy có cả hai.
- Overlay: `marine_blocks_render_slide()` in `<span class="skvn-slide__overlay" style="opacity:…">`. Opacity lấy từ attribute (trang live 0.55). Màu không nằm ở PHP; màu nằm ở CSS.

Hướng tới, chỉ khi preset đã chuẩn hóa là `hero`:

- Class render ra có `alignfull` và **không** có token `alignwide`. Cách làm: sau `get_block_wrapper_attributes()`, gỡ token `alignwide` khỏi class của hero. `alignfull` do chuỗi PHP đưa vào vẫn là class căn duy nhất. Attribute đã lưu được phép vẫn là `wide`; không migration nội dung, không `setAttributes` để khỏi làm bẩn bài viết.
- Slider preset khác: không gỡ `alignwide`, không đổi chuỗi class.
- Không thêm block, không đổi tên `skvn-marine/slider`. Đăng ký legacy trong `marine-blocks.php` giữ nguyên.
- Không in màu overlay từ PHP. Opacity attribute giữ nguyên.

### 2. `src/slider/style.css`

Hiện tại:

- Dòng 9–17: reset `width: 100%; max-width: none; margin-left: 0; margin-right: 0` chỉ khi có `.entry-content` và một trong hai class block (`wp-block-marine-blocks-slider` hoặc `wp-block-skvn-marine-slider`) cùng `.skvn-slider` và `.alignfull` hoặc `.alignwide`. Specificity bốn class, viết để thắng rule GeneratePress `body:not(.no-sidebar) .entry-content .alignfull` (0,3,1). Comment trong file cấm `100vw` / `-50vw` và cấm trừ header **trong rule rộng này**.
- Trang FSE không có `.entry-content`, nên rule đó không áp. `.skvn-slider { width: 100% }` bị `max-width` của `.alignwide` kẹp ở `--wp--style--global--wide-size` (1280px).
- `.skvn-slide__overlay { background: #073b5a; }`.
- `.skvn-slider--height-viewport-below-header` đặt `height` và `min-height` bằng `--skvn-slider-viewport-height`, công thức `100vh` rồi `100dvh` trừ `--skvn-slider-viewport-offset`, fallback `5rem` chỉ khi biến chưa được gán.

Hướng tới:

- **Giữ nguyên** rule `.entry-content … alignfull/alignwide`. Đó là hợp đồng GeneratePress. Không nới rule đó ra khỏi `.entry-content` cho mọi slider, vì rule đó đang kéo cả alignwide lẫn alignfull lên full trong content GP.
- Thêm một rule chỉ cho hero đã là alignfull, không cần `.entry-content`, áp cả class block cũ và mới:

```css
.wp-block-skvn-marine-slider.skvn-slider--hero.alignfull,
.wp-block-marine-blocks-slider.skvn-slider--hero.alignfull {
	box-sizing: border-box;
	margin-left: 0;
	margin-right: 0;
	max-width: none;
	width: 100%;
}
```

- Chủ rộng là block hero so với cha của nó: `width: 100%`, `margin: 0`, `max-width: none`. Cha trên trang live bắt đầu ở x = 0 (slider `left: 0`) và header đã rộng gần hết viewport, nên 100% cha là full-bleed. `theme.json` Wave Tuning không bật `useRootPaddingAwareAlignments`. Không thêm margin âm theo root padding, không thêm `100vw`.
- Rule mới không gồm `.alignwide` trong selector, nhưng vẫn khớp hero khi class còn `alignfull`. Specificity của rule mới là `(0,3,0)`. Rule GeneratePress `body:not(.no-sidebar) .entry-content .alignfull` là `(0,3,1)`. Rule mới **thua** rule GP, nên nó không thay được reset `.entry-content` `(0,4,0)`. Bỏ rule `.entry-content` thì skvn-marine bị margin âm. Chỉ có rule `.entry-content` thì Wave Tuning vẫn kẹt 1280. Cả hai đường phải còn.
- Sau khi PHP gỡ token `alignwide` khỏi hero, attribute trong bài vẫn là `wide`. Không migration.
- **skvn-marine:** hero đã lưu `alignwide`+`alignfull` render còn `alignfull`. Rộng vẫn do rule `.entry-content … alignfull`. Hình full trong canvas GP giữ như hiện tại, vì rule đó hôm nay đã kéo cả alignwide lên full.
- **wave-tuning:** cùng bài đã lưu, render cũng còn `alignfull`. Không có `.entry-content`. Rule hero mới bỏ kẹp `max-width: 1280px`. Nền rộng theo cha. Chữ vẫn `max-width: 72rem` / con trực tiếp `48rem`.
- Overlay: **giữ** `background: #073b5a` trên `.skvn-slide__overlay`. Không đổi thành `var(--wp--preset--color--wave-tuning-blue-950, #073b5a)`. Slug đó không có trên skvn-marine; fallback hex sẽ ở lại site GP trong khi site FSE đổi sang `#082f49`. Không có slug màu chung (`skvn-blue-950` và `wave-tuning-blue-950` là hai tên cho `#082f49`, không phải `#073b5a`). Không có attribute màu overlay — chỉ có `overlayOpacity`. `backgroundFillColor` tô vỏ slide khi fill custom, không tô lớp phủ. Không thêm biến CSS mới vì không có attribute màu để slider đọc. Opacity 0.55 vẫn do attribute.
- Không đổi `#073b5a` trên chữ nút, mũi tên, gradient nền slide hero, hay product showcase.
- Không đổi công thức `height` / `min-height` của `viewport-below-header`. Không đổi tên biến sang `--skvn-header-height`. Không thêm cascade `min-height: 100vh/100svh/100dvh` và không thêm preset `ratio` / `fixed`. Fallback `5rem` chỉ còn tác dụng khi script **không gán** biến.

### 3. `src/slider/view.ts` — `syncViewportHeight`

Hiện tại:

- Chỉ chạy khi `heightPreset === 'viewport-below-header'`.
- `document.querySelector('#masthead, .site-header')`. Trang này không có hai selector đó, nên chiều cao header thành 0. Admin bar cộng thêm nếu có `#wpadminbar`.
- Luôn `setProperty('--skvn-slider-viewport-offset', '${offset}px')`, kể cả khi tổng là 0. `0px` tắt fallback `5rem`.
- `window.addEventListener('resize', syncViewportHeight)` nằm sau nhánh `slideCount <= 1`. Nhánh một slide `return` trước đó. Trang live có một slide: đo một lần, không đo lại.

Hướng tới:

- Tìm header theo thứ tự, thử **từng** selector. Không gộp một `querySelector` chuỗi phẩy rồi nhận phần tử đầu trong DOM. Phần tử đầu tiên nhìn thấy và có chiều cao > 0:
  1. `header.wp-block-template-part` (FSE; trang này cao 134px, `position: static`)
  2. `#masthead` (GeneratePress — selector này phải còn; bỏ nó thì skvn-marine mất offset)
  3. `.site-header` (GeneratePress — cùng phần tử với `#masthead` trên GP; selector này phải còn)
- Không dùng `.wp-block-template-part` trần. Trang có ba part; footer và search không được đo nhầm. Logo 0×0 không phải header: đo hộp `header`, không đo hộp logo.
- Bỏ qua phần tử `display: none` hoặc `visibility: hidden` (footer đang `display: none` nhưng là thẻ `footer`, selector `header` không trúng nó).
- Header `position: static` hoặc `relative` là in-flow: cộng `getBoundingClientRect().height`. Trang này là static, nên cộng 134px.
- Header `fixed` hoặc `sticky` không chiếm dòng chảy: không cộng chiều cao header. Chỉ đi vào nhánh này sau khi đã tìm thấy phần tử và đã đọc `position`. Không dùng nhánh này khi selector trượt.
- `#wpadminbar`: giữ như hiện tại, chỉ cộng khi phần tử có chiều cao > 0. Không hard-code 32px hay 134px. Khoảng 166 − 134 = 32px trên ảnh đo là phần phía trên header; nếu đó là admin bar thật thì nhánh `#wpadminbar` đã cộng. Nếu không có bar, offset là chiều cao header, không bịa 32px.
- **Cấm ghi `0px` khi chưa tìm thấy header, hoặc khi header thấy được nhưng lần đo ra 0.** Gỡ property `--skvn-slider-viewport-offset` để fallback `5rem` còn sống. `0px` không được coi là đo xong trong hai trường hợp đó.
- Nhánh một slide phải gọi lại hàm này trên `resize` và trên `load` (header có thể cao thêm sau khi font xong). Gỡ listener khi slider một slide bị thay DOM, cùng kiểu cleanup đang có ở nhánh nhiều slide. Không cần `ResizeObserver` riêng nếu `resize` + `load` sửa được lần đo 0; không thêm observer nếu listener đó đã chạy lại cùng một hàm.

## Không đụng

- `wp-content/themes/wave-tuning/theme.json`: 760 / 1280, Inter body, Besley heading, palette `wave-tuning-*`, các style variation. Không thêm `settings.custom`, không đổi `wideSize` để “chữa” hero.
- `wp-content/themes/wave-tuning/styles/` và mọi template part của child theme. Không thêm `front-page.html` mới, không thay slider bằng Cover / Group.
- Page Display slice 1: `skvn-hide-footer`, `skvn-hide-title`, `skvn-full-width-canvas`. Body đã có những class này; chúng không phải bug rộng 1280.
- Tên class `.skvn-*`, text domain đang chạy, và content `skvn-marine/slider`. Namespace đăng ký mới `marine-blocks/slider` đã có trong code; fix này không đổi tên và không migrate bài đã lưu.
- `themes/generatepress/**`.
- Rule `.entry-content` hiện có của slider (cả alignfull và alignwide trong selector đó).
- Màu `.skvn-slide__overlay` (`background: #073b5a`) và mọi chỗ `#073b5a` khác (nút, mũi tên, showcase, gradient nền). Phản biện 2026-12-10: không đọc preset của một theme.
- Preset showcase và card carousel.
- Preloader, footer-page, `wp_is_block_theme()`, pattern hero mới, variation mới, nút Pause/Stop, editor preview, enqueue `has_block()`.

## Nghiệm thu sau khi deploy

Trang: https://toihoc.whyschools.org/

Căn đã chọn: **full** (`alignfull` chỉ một class). Wide 1280 là lỗi, không phải kết quả cần giữ. Full vì nền hero phải cùng canvas với header 1910px; wide là thước đọc `theme.json`, không phải thước của nền full-bleed. Chữ bên trong đã có max-width riêng.

- Class slider có `alignfull`, không có `alignwide`. `max-width` không còn 1280px. `getBoundingClientRect()` của slider: `left >= 0`, cạnh phải không vượt `documentElement.clientWidth`, rộng khớp bề ngang canvas (header đã đo 1910px), `scrollWidth <= clientWidth`, không scrollbar ngang. Đo khi scrollbar dọc đang hiện nếu trang đủ cao.
- `--skvn-slider-viewport-offset` không phải `0px` trên trang này. Giá trị gồm chiều cao header in-flow (134px khi header vẫn 134px). Cộng `#wpadminbar` chỉ khi bar có chiều cao > 0. Chiều cao slider = `100dvh` trừ offset đó, không còn 1080px kể từ y = 166 (bottom 1246).
- Overlay computed background vẫn `#073b5a` trên cả Tôi Học và site GeneratePress. Không thành `#082f49`. Opacity giữ mức đang lưu (0.55 trên trang này).
- Network không có request mới tới `fonts.googleapis.com` hoặc `fonts.gstatic.com`. Fix không được thêm `@import`.
- GeneratePress vẫn chạy. Hai đường phải còn tác dụng:
  - Đo header vẫn thấy `#masthead` và `.site-header` sau khi selector FSE không khớp. Không được chỉ còn `header.wp-block-template-part`.
  - `.entry-content .wp-block-skvn-marine-slider.skvn-slider.alignfull` vẫn `width: 100%; max-width: none; margin-left: 0; margin-right: 0`, để rule GP `body:not(.no-sidebar) .entry-content .alignfull` không kéo hero bằng `calc(100% + 80px)` và margin âm. Rule hero không có `.entry-content` không thay rule này.
- Trang skvn-marine có hero đã lưu `alignwide`+`alignfull`: class render của hero còn `alignfull`, attribute trong bài vẫn `wide`, hình vẫn full nhờ rule `.entry-content`. Trang wave-tuning cùng markup: class render cũng còn `alignfull`, hết kẹp 1280 nhờ rule hero không cần `.entry-content`. Không migration nội dung.

Site GeneratePress để đối chiếu là site đang chạy hero tốt (báo cáo gọi là vipafood.com/home). Không cần bốn theme Ipsum / TT25 / Frost trong đợt này. Trang Tôi Học là bằng chứng FSE. Một trang GP có `#masthead` là bằng chứng không gãy selector cũ.

Sau khi sửa source (lượt sau, không phải lượt này), human chạy build vì CSS/TS slider nằm trong bundle:

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Agent không tự chạy build trong lượt implement trừ khi human yêu cầu.

## Ngoài phạm vi

- Block hero mới, class `skvn-hero-slider`, pattern “Full Width Hero Slider”, variation inserter mới.
- Đổi `heightPreset` sang `min-height`, `aspect-ratio`, `clamp`, hoặc grid spacer trên `body`.
- `100vw`, `50vw`, `overflow-x: hidden` để che khe trắng.
- Sửa font H1 từ Inter sang Besley, gỡ font Manrope, tự host font trong plugin.
- Đổi `#073b5a` của overlay, nút, mũi tên, showcase, hoặc gradient nền khi chưa có ảnh.
- Preloader palette, footer-page, hook `generate_footer`, admin notice Site Editor.
- `prefers-reduced-motion` / nút Pause (script đã có nhánh reduced motion; trang live `autoplay` không phải bug này).
- Đổi tên block, đổi `.skvn-*`, bump 1.4.1, sửa AGENTS.md / MILESTONES.
- Sửa `theme.json`, Page Display, hoặc canvas `skvn-full-width-canvas`.

## Câu hỏi mở

Không còn. Căn lề hero đã chốt `alignfull` một class lúc render; attribute `wide` đã lưu không đổi. Offset `0px` không còn là kết quả hợp lệ khi header nhìn thấy không được tìm thấy; cả selector FSE và `#masthead` / `.site-header` phải còn. Màu overlay giữ `#073b5a` của plugin trên cả hai theme. Không lấy `wave-tuning-blue-950`.

## Đã đọc

- `docs/ideations/hero-slider-fse-research.md` (đủ các mục kết luận, hiện trạng, chiều cao, màu, footer, checklist).
- `docs/standards/css-layout-safety-contract.md` (trước khi đề xuất CSS rộng).
- `wp-content/plugins/marine-blocks/src/slider/block.json`
- `wp-content/plugins/marine-blocks/modules/slider-render/slider-render.php` (class shell và overlay)
- `wp-content/plugins/marine-blocks/src/slider/view.ts` (`syncViewportHeight` và nhánh một slide)
- `wp-content/plugins/marine-blocks/src/slider/style.css` (reset align, overlay, viewport-below-header)
- `wp-content/plugins/marine-blocks/marine-blocks.php` (đăng ký tên legacy `skvn-marine/*`)
- `wp-content/themes/wave-tuning/theme.json` (760/1280, Besley/Inter, palette `base`/`contrast`/`accent-*` và `wave-tuning-*`; `#082f49` là `wave-tuning-blue-950`; không có `useRootPaddingAwareAlignments`; không có `.entry-content`)
- `wp-content/themes/skvn-marine/theme.json` (palette `skvn-*`; `skvn-blue-950` = `#082f49`; slug `base` là cỡ chữ, không phải màu)
- `wp-content/themes/wave-tuning/assets/css/page-display.css` (`header.wp-block-template-part`, `footer.wp-block-template-part`)
- `src/slide/block.json` (`overlayOpacity` only; `backgroundFillColor` không phải màu overlay)
- GeneratePress runtime: `inc/class-html-attributes.php` (`id` `masthead`), `inc/markup.php` (class `site-header`), `content-page.php` (`.entry-content`), `inc/css-output.php` (rule alignfull `(0,3,1)`)
- Đo live 2026-12-10 trên https://toihoc.whyschools.org/ do human đưa (không duyệt lại).

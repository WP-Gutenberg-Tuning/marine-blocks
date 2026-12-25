# Review branch `feature/marine-blocks-wave-tuning` — KÈM HƯỚNG DẪN CHO CODING AGENT

Ngày review: 2026-12-10, cập nhật cho coding agent: 2026-12-10
Base: `origin/main` `c76f4aa` — "feature: add Wave Tuning as an Ipsum child for plugin tests"
Head: `e754075` — "fix: keep the hero slider full width on both themes"
Commits trên base: 2 (`21be050`, `e754075`)
Diff: 22 files, 2.093 insertions, 33 deletions
Branch: `feature/marine-blocks-wave-tuning` trên remote `SK-Vietnam-Fishery/skvn-marine`
Repo local: `~/workspace/skvn-marine` (không checkout branch vào workspace đang có thay đổi chưa commit — làm việc trên branch remote, hoặc tạo worktree riêng)

## 0. Hướng dẫn cho coding agent — đọc trước khi làm

### 0.1 Quyết định đã chốt, không mở lại
1. **Palette: giữ nguyên `wave-tuning-*`, KHÔNG làm gì thêm.** WaveTuning là theme mới, không phải nâng cấp tại chỗ của skvn-marine. Đổi palette khi đổi theme là bình thường. Chỉ block nào đã lưu trực tiếp dùng màu `skvn-*` mới mất màu; block không dùng thì không ảnh hưởng. **KHÔNG thêm alias `skvn-*`, KHÔNG đổi lại prefix.**
2. **Page Display ẩn header/footer/title bằng CSS chỉ là giải pháp gấp.** Hướng chính là dựng 1 template riêng (xem T2). Giữ CSS hiện tại làm fallback cho page đã có meta, **KHÔNG xóa `page-display.css` trong lát cắt này**.
3. **Content width: `760px` / wide `1280px`. Font: body Inter, heading Besley cho cả h1–h6.** Không tách h4–h6 sang sans, không thêm Instrument Serif, không thêm font file mới.
4. **Style variation của Ipsum để nguyên.** Không tắt 7 variation màu + 5 variation typography của Ipsum.
5. **Slider hero: chủ căn lề là `alignfull` một mình.** Không đổi `supports.align`, không đổi attribute đã lưu (`wide`), không dùng `100vw` / margin `50vw`, không đọc preset màu của theme cho overlay (overlay giữ `#073b5a` của plugin).

### 0.2 Việc cần làm (theo thứ tự)

#### T1 — Kiểm chứng palette (không sửa code, 15 phút)
- Grep `post_content` trên staging / bản sao DB của Tôi học cho: `skvn-blue`, `skvn-teal`, `skvn-gold`, `skvn-mint`, `skvn-sky`, `skvn-slate`, `skvn-navy-deep`, `skvn-ocean`, `skvn-midnight`.
- Kết quả 0: ghi "0 block dùng màu skvn-*" vào báo cáo, xong.
- Kết quả >0: **dừng, báo danh sách page/post + block, chờ human quyết định** — không tự thêm alias, không tự sửa màu block.

#### T2 — Dựng template landing cho WaveTuning (việc chính mới)
Mục đích: page landing không có header, không footer, không title, không featured image, không search-bar ghim dưới — bằng cấu trúc template, không phải bằng CSS ẩn.

Làm theo đúng cơ chế của Ipsum (đã đọc trunk ngày 10/12, đừng suy từ tên):
- Ipsum: `templates/page.html` chỉ chứa `<!-- wp:pattern {"slug":"ipsum/hidden-page"} /-->`. Pattern `ipsum/hidden-page` (`patterns/hidden-page.php`, `Template Types: page`, `Inserter: no`) chứa: `header` template-part, `main` group constrained, featured image, `post-title`, `post-content alignfull`, `footer` template-part, `search-bar` sticky-bottom.
- Ipsum: `templates/page-no-title.html` → pattern `ipsum/hidden-page-no-title`, giống trên nhưng không có title và featured image.

Việc của agent:
1. Tạo `wp-content/themes/wave-tuning/patterns/hidden-page-landing.php`:
   - Header PHP comment: `Title: Wave Landing`, `Slug: wave-tuning/hidden-page-landing`, `Template Types: page`, `Inserter: no`, `Description: ...`, `@package Wave_Tuning`.
   - Nội dung: **không** có `header` template-part, **không** có `footer` template-part, **không** có `post-title`, **không** có featured image, **không** có `search-bar`. Chỉ có: `main` group (`tagName: main`, `layout: constrained`, margin top/bottom 0) chứa `post-content` với `align: full`, `layout: constrained`. Copy cấu trúc group/main từ `hidden-page-no-title.php` của Ipsum, bỏ các phần đã liệt kê — không tự sáng tác cấu trúc mới.
   - Text domain trong pattern: `wave-tuning`.
2. Tạo `wp-content/themes/wave-tuning/templates/page-landing.html`, nội dung duy nhất:
   `<!-- wp:pattern {"slug":"wave-tuning/hidden-page-landing"} /-->`
3. Khai template trong `wp-content/themes/wave-tuning/theme.json`, thêm key `customTemplates` (cùng cấp với `settings` / `styles`):
   ```json
   "customTemplates": [
     { "name": "page-landing", "title": "Wave Landing", "postTypes": ["page"] }
   ]
   ```
   Chỉ thêm key này, không sửa palette, layout, font, variation trong `theme.json`.
4. **Không** sửa `inc/page-display-controls.php`, `assets/js/page-display-controls.js`, `assets/css/page-display.css` trong T2. Panel Page Display và CSS ẩn giữ nguyên làm fallback cho page đã có meta. Việc nối preset landing → tự đổi template là lát cắt khác, không làm ở đây.

Chấp nhận khi:
- [ ] Template "Wave Landing" xuất hiện trong dropdown Template của editor khi sửa một page.
- [ ] Chọn template này, frontend page không còn header, footer, title, featured image, search-bar — **không cần** bật meta hide nào.
- [ ] `post-content` vẫn render, block hero slider `alignfull` vẫn full-width (không bị kẹp 1280px).
- [ ] Page dùng template mặc định (`page.html`) không thay đổi.
- [ ] `theme.json` vẫn hợp lệ (kiểm tra bằng `python3 -m json.tool`).

#### T3 — CSS full-width canvas cho preset (nợ ở §2.2)
- Preset `skvn_landing_canvas` hiện chỉ ẩn title vì body class `skvn-full-width-canvas` chưa có CSS nào đọc nó.
- Thêm CSS vào WaveTuning (file hiện có, không tạo file mới nếu không cần): khi `body.skvn-full-width-canvas`, nội dung page dùng `wideSize` / block `alignfull` chạm mép, **không** dùng `100vw`, không margin âm `50vw`, không `overflow-x` che tràn.
- Chấp nhận khi: page bật preset Landing Canvas (không đổi template) hiển thị full-width, page mặc định không thay đổi.

#### T4 — Kiểm tra cú pháp và staging (trước khi merge)
- [ ] Chạy `php -l` cho: `wp-content/themes/wave-tuning/functions.php`, `inc/setup.php`, `inc/enqueue.php`, `inc/page-display-controls.php`, `wp-content/plugins/marine-blocks/modules/slider-render/slider-render.php`. Máy review không có `php` nên chưa chạy được — agent phải chạy và báo kết quả.
- [ ] Rebuild plugin nếu sửa `src/slider/*` (không sửa trong lát cắt này thì không cần): `build/view.ts.js` và `build/style-view.ts.css` phải đồng bộ với source, kiểm tra bằng chuỗi `header.wp-block-template-part` trong build.
- [ ] Kiểm tra bằng mắt trên staging (WordPress 7.2 + Ipsum): hero 1 slide full-width + offset header 134px; Page Display ẩn header/footer/title; chuyển 3 variation Paper/Ink/Tide; đọc thử h4–h6 Besley ở cỡ nhỏ.
- [ ] Kiểm tra thứ tự `<link>`: `wave-tuning-style` load sau `ipsum-style` (dependency ở `inc/enqueue.php`).

#### T5 — Dọn nhỏ (làm cùng lát cắt, không chặn merge nếu chưa xong)
- [ ] Thêm `screenshot.png` cho theme (1200×900, ảnh thật của theme, không dùng ảnh stock).
- [ ] Thống nhất text domain trong `wp-content/themes/wave-tuning/assets/js/page-display-controls.js` về `'wave-tuning'` (hiện hầu hết chuỗi còn `'wave-tuning'` lẫn `'skvn-marine'`; PHP đã gọi `wp_set_script_translations(..., 'wave-tuning')`). Chỉ đổi domain, không đổi nội dung chuỗi. Hoặc tạo thư mục `languages/` + file dịch — chọn một trong hai, ghi rõ đã chọn hướng nào.

### 0.3 Không được làm
- Không đổi tên theme, slug, prefix `wave_tuning_`, text domain `wave-tuning`.
- Không đổi palette prefix, không thêm alias `skvn-*`.
- Không đổi `supports.align` của slider, không đổi attribute `align` đã lưu, không viết lại bài Tôi học.
- Không xóa `page-display.css`, không xóa preset Page Display.
- Không copy toàn bộ `theme.json` của Ipsum (1190 dòng) hay `style.css` của skvn-marine (5356 dòng) vào child.
- Không thêm Google Fonts, không thêm Customizer, không thêm `theme_mod`.
- Không tạo block hero mới, không thêm template thay chỗ slider.

### 0.4 Báo cáo khi xong
- Liệt kê file đã tạo/sửa, từng task T1–T5 đạt hay chưa, kèm bằng chứng (kết quả `php -l`, ảnh chụp staging, hoặc ghi rõ "chưa kiểm chứng được vì …").
- Ghi rõ việc nào còn nợ (nếu có), không ghi "đã xong" cho việc chưa kiểm chứng.


## Kết luận

**Không có lỗi chặn merge trong code đã đọc. Điểm palette ở §2.1 đã hạ xuống LOW sau phản biện của user ngày 10/12 (theme mới, chỉ block nào dùng trực tiếp màu `skvn-*` mới ảnh hưởng). Còn lại 2 điểm phải kiểm tra bằng mắt trên staging (§2.2, §2.3).**

## 1. Đã kiểm tra và đúng

### WaveTuning `theme.json` — khớp 5 câu chốt 09/12, trừ palette prefix (xem §2.1)
- `contentSize: 760px`, `wideSize: 1280px`.
- Body `Inter`, heading `Besley` (`styles.elements.heading.typography.fontFamily`).
- Palette: 6 slug Ipsum (`base #fcfcfc`, `contrast #000000bf`, `accent-1 #3355ff`, `accent-3 #000000`, `accent-5 #0a0a0a08`, `accent-6 #0a0a0a33`) + 10 màu wave-tuning-*.
- Gradient: khai lại `gradient-1`, `gradient-2` của Ipsum nguyên vẹn, rồi thêm 3 gradient `wave-tuning-navy-deep / ocean / midnight`. Điểm này quan trọng vì child khai `settings.color.gradients` sẽ thay cả mảng — nếu không ghi lại 2 gradient Ipsum thì mất chúng. Branch đã làm đúng.
- JSON hợp lệ (đã kiểm tra bằng `json.tool`, cả `theme.json` và 3 file `styles/`).

### 3 style variation — khớp bảng 4A–4C trong answers
- `wave-paper.json`: base `#fcfaf7`, contrast `#1c1a17`, accent `#0c4a6e`, surface `#f1ede6`, border `#ddd5c7`.
- `wave-ink.json`: base `#ffffff`, contrast `#111111`, accent `#111111`, surface `#f5f5f5`, border `#e5e5e5`.
- `wave-tide.json`: base `#f8fafc`, contrast `#0f172a`, accent `#0c4a6e`, surface `#eaf7ff`, border `#cbd5e1`.
- Mỗi file chỉ đổi 6 slug Ipsum, không thêm slug mới, không tắt variation của Ipsum. Đúng hướng đã chốt.

### Page Display — ADAPT đúng như đề xuất
- Giữ nguyên meta key `_skvn_hide_header`, `_skvn_hide_footer`, `_skvn_hide_title`, `_skvn_full_width_canvas`, `_skvn_page_display_preset` và preset `default / skvn_landing_canvas / skvn_request_quote_page / custom`. Dữ liệu page cũ không mất.
- Bỏ bridge GeneratePress (`GENERATE_VERSION` / `generate_sidebar_layout` / hàm `no-sidebar`).
- Thêm `page-display.css` frontend: ẩn template part header/footer và `.wp-block-post-title` bằng body class.
- Sanitize preset bằng whitelist, auth bằng `current_user_can( 'edit_post' )`. Không thấy lỗi bảo mật trong phần này.

### Slider hero — sửa đúng 3 bug đã đo live 10/12 (plan 118)
- `slider-render.php`: PHP luôn nối `alignfull` vào `$class_name` (`'skvn-slider swiper alignfull'`), nên khi hàm `marine_blocks_strip_slider_hero_alignwide()` bỏ token `alignwide` thì hero chỉ còn `alignfull`. Hàm chỉ chạy khi preset là `hero`, chỉ bỏ token đúng `alignwide` (so sánh chuỗi chính xác, không cắt chuỗi con), chỉ thay 1 lần trong thuộc tính `class` đầu tiên. Slider không phải hero giữ nguyên cả hai class.
- `src/slider/style.css`: thêm rule hero `alignfull` không cần `.entry-content` (`width: 100%; max-width: none; margin: 0`), specificity (0,3,0). Rule `.entry-content` cũ vẫn giữ nguyên cho GeneratePress — đúng như plan "giữ cả hai đường". Không dùng `100vw` / margin `50vw`.
- `src/slider/view.ts`: `findVisibleSliderHeader()` thử từng selector theo thứ tự ưu tiên `header.wp-block-template-part` → `#masthead` → `.site-header`, bỏ phần tử `display: none` / `visibility: hidden` / cao 0. Header `static`/`relative` mới cộng chiều cao; `fixed`/`sticky` không cộng. Không tìm thấy header thì gỡ biến `--skvn-slider-viewport-offset` bằng `removeProperty`, không ghi `0px` — đây là sửa đúng lỗi gốc (ghi `0px` làm `var(..., 5rem)` không fallback được).
- Trường hợp 1 slide: thêm listener `resize` + `load` để đo lại viewport, có `skvnSliderCleanup` và gọi lại cleanup khi re-init. Trước đây nhánh 1 slide `return` trước `resize` nên không đo lại.
- Overlay giữ `#073b5a` của plugin, không đọc preset màu của theme. Đúng quyết định trong plan 118 (hai màu `#073b5a` và `#082f49` là hai màu khác nhau, không được đánh tráo).
- Build đồng bộ với source: `build/view.ts.js` có chuỗi selector `header.wp-block-template-part`, `#masthead`, `.site-header`; `build/style-view.ts.css` có rule hero `alignfull`; `build/view.ts.asset.php` version đã đổi (`e08f6429…`).

### Tools
- `tools/package-theme-zip.sh` / `tools/release-artifact.sh` / `tools/bump-project-version.mjs`: đóng gói 3 zip (`skvn-marine.zip`, `wave-tuning.zip`, `marine-blocks.zip`). Đọc qua, không thấy đổi logic nguy hiểm.

## 2. Điểm cần chú ý trước khi merge

### 2.1 ĐÃ SỬA 10/12 SAU PHẢN BIỆN CỦA USER — Palette prefix đổi `skvn-*` → `wave-tuning-*`: KHÔNG phải blocker, vì đây là theme mới
- User đúng: WaveTuning là theme mới, không phải nâng cấp tại chỗ của skvn-marine. Đổi palette khi đổi theme là hành vi bình thường của WordPress; mọi theme switch đều đổi palette.
- Ảnh hưởng thực tế chỉ hẹp: **chỉ** block nào đã lưu **trực tiếp** dùng màu `skvn-*` (class `has-skvn-*-color` / biến `--wp--preset--color--skvn-*`) mới mất màu, vì biến đó không còn được sinh ra. Block không chọn màu skvn-* thì không ảnh hưởng gì. Class CSS `.skvn-*` (slider, v.v.) là chuyện khác, không đổi, không ảnh hưởng.
- Trên Tôi học, nội dung pilot chủ yếu dùng màu mặc định, hero dùng màu cứng `#073b5a` của plugin, pattern skvn không mang sang — nên khả năng cao là không có block nào dùng màu `skvn-*`. Tôi đã thử fetch homepage `toihoc.whyschools.org` để grep kiểm chứng ngày 10/12 nhưng không tải được trang (DNS/timeout), nên chưa có bằng chứng trực tiếp — grep `post_content` trên staging vẫn là cách kiểm chứng đúng, nhưng kết quả 0 thì coi như xong, kết quả >0 thì chỉ sửa đúng các block đó (chọn lại màu hoặc thêm alias), không phải lý do chặn merge.
- Đánh giá cũ "HIGH / merge-blocker" trong bản review này là nói quá. Hạ xuống LOW, không chặn merge.

### 2.2 MEDIUM — Preset Landing Canvas chưa thực sự full-width trên FSE
- File `inc/page-display-controls.php` trên branch tự ghi: "Full-width canvas has no CSS in this slice."
- `page-display.css` chỉ có 3 rule ẩn header/footer/title. Body class `skvn-full-width-canvas` được gắn nhưng không có CSS nào đọc nó.
- Nghĩa là preset `skvn_landing_canvas` trên WaveTuning hiện chỉ ẩn title, không làm trang full-width. Đây là nợ đã ghi trong migration report, không phải bug giấu. Đừng ghi trong release note là preset đã hoạt động đủ.

### 2.3 MEDIUM — Selector ẩn header/footer/title chưa xác nhận trên DOM staging
- CHỐT 2026-12-10 (user): CSS `display: none` chỉ là giải pháp gấp. Hướng chính, khi không gấp, là dựng 1 template riêng (không chứa header/footer/title) và gán template đó cho page, thay vì ẩn bằng CSS. Ipsum đã có sẵn template `page-no-title` cho trường hợp chỉ ẩn title.
- Migration report tự ghi "Confirm all three on staging before adding another selector" và "Chờ human xác nhận DOM trên staging".
- `body.skvn-hide-header header.wp-block-template-part` sẽ ẩn **mọi** part header (header, header-collapsed, header-sticky nếu có) — có thể đúng ý, nhưng phải xem trên staging.
- `body.skvn-hide-title .wp-block-post-title` ẩn mọi post title trên trang, kể cả title trong query loop / pattern nếu có — phải kiểm tra trang nào có nhiều hơn một post title.

### 2.4 MEDIUM — Heading Besley cho cả h1–h6, không tách h4–h6 sang sans
- Migration report ghi rõ: "Không tách h4–h6 sang sans, vì câu chốt là heading Besley."
- Hệ quả: h5/h6 ở cỡ nhỏ (Ipsum: small `0.875rem`) sẽ là serif. Serif nhỏ khó đọc hơn sans. Đây là quyết định đã chốt, không phải lỗi — nhưng cần xem bằng mắt trên một bài dài trước khi coi là xong.

### 2.5 LOW — Text domain lẫn lộn trong `page-display-controls.js`
- Hầu hết chuỗi vẫn dùng domain `'skvn-marine'` (label, preset, panel title), chỉ 2 help string đổi sang `'wave-tuning'`. PHP gọi `wp_set_script_translations( ..., 'wave-tuning' )`.
- Hậu quả thực tế thấp: các chuỗi này hiện đều là tiếng Anh, không có file `.po/.mo` cho `wave-tuning` (thư mục `languages/` cũng không có trong theme — xem §2.6), nên chúng sẽ hiển thị tiếng Anh như cũ. Nhưng nếu sau này dịch WaveTuning sang tiếng Việt, các chuỗi còn domain `skvn-marine` sẽ không được dịch. Dọn domain về một mối trong một lát cắt dọn dẹp, không cần chặn merge.

### 2.6 LOW — Thiếu `screenshot.png`, thiếu thư mục `languages/`
- Theme không có `screenshot.png`: trong admin Appearance → Themes sẽ hiện ô trống. Không ảnh hưởng chạy, nhưng nên thêm trước khi coi theme là xong.
- `inc/setup.php` gọi `load_theme_textdomain( 'wave-tuning', ... . '/languages' )` nhưng thư mục `languages/` không tồn tại trong branch. Hàm này không lỗi khi thư mục vắng, chỉ không load được gì. Hoặc thêm thư mục + file dịch, hoặc bỏ dòng load nếu chưa dịch.

### 2.7 LOW — Giả định handle `ipsum-style` chưa được tôi xác minh độc lập
- `inc/enqueue.php` enqueue `wave-tuning-style` với dependency `array( 'ipsum-style' )`, priority 11, với comment "Parent registers ipsum-style on the default priority".
- Migration report trích dẫn `.local/ipsum/functions.php:56-67` làm bằng chứng. Tôi chưa mở file parent đó trong lần review này, nên coi đây là giả định đã có bằng chứng trong report, không phải kết luận độc lập của tôi. Nếu handle sai tên, child style sẽ load trước parent và bị parent đè — kiểm tra một lần trên staging bằng cách xem thứ tự `<link>` là đủ.

## 3. Chưa xác minh trong lần review này

- `php -l`: máy review không có `php`. Chưa chạy kiểm tra cú pháp PHP cho 4 file theme + `slider-render.php`. Phải chạy `php -l` trên máy có PHP hoặc trên staging trước khi merge.
- Render thật trên WordPress 7.2 + Ipsum: chưa chạy. Các điểm §2.2, §2.3, §2.4, §2.7 chỉ xác minh được bằng staging.
- Số lượng nội dung Tôi học dùng slug màu `skvn-*`: chưa grep DB (§2.1).
- Build JS: file `build/view.ts.js` là bundle minified chứa cả Swiper; tôi chỉ xác minh các chuỗi selector và biến liên quan có mặt, không đọc toàn bộ bundle minified.

## 4. Đề xuất — đã chuyển thành task cho coding agent ở §0

Thực hiện theo thứ tự T1 → T5 ở §0.2. Tóm tắt:
1. T1: grep palette — không sửa code, có kết quả thì báo, không tự fix.
2. T2: dựng template Wave Landing (việc chính mới).
3. T3: CSS full-width canvas cho preset.
4. T4: `php -l` + kiểm tra staging bằng mắt.
5. T5: `screenshot.png` + thống nhất text domain.
6. Sau T1–T4 đạt, merge được. Full-width canvas (T3) nếu chưa xong thì ghi rõ là nợ của lát cắt sau, không ghi là đã xong.

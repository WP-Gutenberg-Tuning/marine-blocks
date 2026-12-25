# Step Slider — chỉ hiện slide 1 trước init

**Status:** Source đã viết 2026-12-01. Chưa build, chưa deploy, chưa PASS.  
**Current giữ:** V1 / 1.4.0 — Marine Blocks Migration. Plan này không thuộc MB-01–MB-09, không bump metadata, không chuyển milestone.  
**Quyết định:** `docs/ideations/step-slider-preinit-stack-quality-old.md`. Báo cáo đo: `docs/testing/vipafood-quality-old-preinit-fix-research.md`.  
**Trang nghiệm thu:** https://vipafood.com/quality-old/ (post 727). Bốn slide, `viewport`, fade, loop, dwell 8 giây, preset `process-strip`.

Human đã xác nhận trang tự thành slider sau vài giây khi cache site chưa bật. Cache không bỏ trạng thái pre-init.

## Ghi chú chuyển tiếp khi đã load — 2026-12-01

Không có transition CSS giữa trạng thái chờ và trạng thái sẵn sàng. `new Swiper` chạy trước, rồi `root.classList.add( 'is-ready' )` trong cùng một lượt (`frontend.ts`). Frame sau đó rule `:not(.is-ready)` tắt.

Slide đang xem vẫn là slide 1. Slide sau chuyển từ cao 0 sang chồng fade, opacity 0. Khung khóa `calc(100svh - offset)`. Tab và mũi tên hiện. Ảnh slide active chạy wipe 800ms.

Chữ là điểm cần nhớ khi nghiệm thu. Trong lúc chờ, chữ hiện đầy đủ. Trang `/quality-old/` dùng `data-text-animation="rise"`. Rule `.is-ready` đặt opacity chữ về 0 rồi chạy rise khoảng 550ms. Chữ slide 1 tắt và hiện lại tại mốc load. Đó là hành vi sẵn có của preset rise, không phải lỗi của rule giấu slide. `prefers-reduced-motion` thì wipe và rise tắt, chữ giữ opacity 1.

Autoplay 8 giây bắt đầu gần lúc ready, rồi fade 800ms sang slide sau. Timeout 8 giây không thêm `is-failed` nếu `is-ready` đã có.

## Lệch nhỏ so với mục 4 lúc lập plan

Timeout không phải thẻ `<script>` thô trong render. `wp_add_inline_script( ..., 'before' )` in một thẻ script riêng ngay trước `frontend.ts.js`. Chặn URL file view không chặn thẻ inline đó. Đồng hồ 8 giây bắt đầu lúc parser tới script view, không phải lúc first paint. A3 cấm in `<script>` tay khi API này đủ bài kiểm "chặn file".

`<noscript>` vẫn in từ render, một lần mỗi trang. Selector của nó trùng rule giấu, specificity `(0, 7, 0)` chứ không phải `(0, 6, 0)` như bản nháp. Rule yếu hơn sẽ thua rule giấu dù nằm sau. Preload đi qua filter `wp_preload_resources` của WordPress 6.1, không in `<link>` tay. `href` gắn `ver` theo `WP_Scripts::do_item` của WordPress 6.5 rồi qua `script_loader_src`.

Ba mục human chưa trả lời được khóa trong plan này theo default đã ghi trong ideation:

| Mục | Khóa |
|---|---|
| Ngưỡng quá hạn | 8 giây. Dài hơn trần preloader 4 giây. Chưa đo first-paint → `is-ready`. Slow 3G phải xong trước khi gọi PASS. Nếu init hợp lệ chậm hơn 8 giây thì tăng số, không đổi cách |
| No-JS | `<noscript><style>` in từ render PHP, một lần mỗi trang. Không thêm class lên `documentElement` |
| Skeleton tab | Không làm trong lượt này |

## 1. Kết quả cần có

Trước `is-ready`, người xem chỉ thấy slide đầu, cao một viewport. Slide sau không chiếm chỗ. Tab và mũi tên vẫn ẩn.

Sau `is-ready`, slider chạy như hiện tại.

Không JS: bốn slide xếp chồng, đọc được, tab ẩn — đúng fallback prototype đang có trong `src/step-slider/style.css` dòng 1–3 và 123–146.

JS bật nhưng `frontend.ts.js` không chạy (bị chặn hoặc throw trước khi gắn class): sau 8 giây bốn slide xếp chồng. Không được kẹt một slide.

`height-content` không đổi.

Editor không đổi. Không đụng preloader theme. Không sửa file build trên host.

## 2. Vì sao đúng ba chỗ này

Block là dynamic. `skvn_marine_blocks_render_step_slider()` trong `modules/step-slider-render/step-slider-render.php` in HTML mỗi request. Bài đã lưu không cần save lại.

CSS pre-init nằm ở `src/step-slider/style.css`. File này được `src/step-slider/frontend.ts` import, build ra `build/style-frontend.ts.css`, handle `skvn-marine-step-slider-view`. Rule live và source đều có dấu cách: `.skvn-step-slider:not(.is-ready) .swiper-slide`. Snippet trong báo cáo research mất dấu cách, không được chép.

`is-ready` gắn trong `frontend.ts` khoảng dòng 294, vẫn trong `try`, ngay trước `catch` rỗng. `catch` giữ nguyên: init throw thì không có class, fallback quá hạn của plan này gánh phần đọc được.

Timeout không được nằm trong `frontend.ts`. Acceptance "chặn file view" đòi script nhỏ nằm trong HTML do PHP in. `wp_add_inline_script` trên handle `skvn-marine-step-slider-view` chết cùng file đó khi bị chặn.

Script view đăng ký ở `skvn-marine-blocks.php` khoảng dòng 232–239, in footer (`true`). Preload là thẻ ở `wp_head`, cùng URL kể cả `ver`. Preload thiếu thì CSS vẫn đúng; preload chỉ rút khoảng nhìn slide 1 đứng yên.

## 3. CSS

Chỉ sửa `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css`.

Thêm sau khối pre-init hiện tại (sau rule ẩn tab/mũi tên, khoảng dòng 143–146), không sửa rule alignfull dòng 14–20, không sửa rule `min-height:100svh` dòng 95–98.

Rule mới, một selector:

```text
.skvn-step-slider:not(.skvn-step-slider--height-content):not(.skvn-step-slider--editor):not(.is-ready):not(.is-failed) .swiper-slide:not(:first-child)
```

Khai báo trên rule đó: `visibility: hidden`, `height: 0`, `min-height: 0`, `overflow: hidden`.

Specificity là `(0, 6, 0)`. Rule `min-height: 100svh` hiện tại trên `.swiper` và `.swiper-slide` là `(0, 4, 0)`. Rule `height: auto; visibility: visible` trên `.swiper-slide` pre-init là `(0, 3, 0)`. Rule mới thắng cả hai dù đứng trước hay sau.

Slide đầu không khớp `:not(:first-child)` nên giữ `min-height: 100svh`. Container `.swiper` cũng giữ `min-height: 100svh` từ rule cũ. Tổng pre-init vẫn một viewport.

Không `display: none` trên slide. Swiper 11.2.10 (`package-lock.json` → `node_modules/swiper`) đo trong constructor, trước dòng gắn `is-ready`. `equalizeContentHeights()` return ngay khi không có class `skvn-step-slider--height-content`. `autoHeight` trong constructor là false. Không có `swiper.update()` của block sau `is-ready`.

Không viết rule `.is-failed` để kéo slide hiện lại. Khi có `is-failed` mà chưa có `is-ready`, selector mới hết khớp, rule xếp chồng cũ tự áp dụng. Tab vẫn `display: none` vì rule ẩn tab chỉ cần `:not(.is-ready)`.

`:not(.skvn-step-slider--editor)` để sheet này nếu lỡ vào editor thì không bóp canvas. Sheet editor là `editor.css` → `build/index.ts.css`. Không thêm rule này vào `editor.css`.

`@media print` hiện đặt `visibility: visible !important` lên slide. Rule mới không dùng `!important`, nên bản in vẫn hiện đủ slide. Không sửa khối print.

Điểm phải nhìn trên DevTools trước khi coi CSS xong: slide 2 là `.swiper-slide` cao 0. Bên trong, `.skvn-step-slide` đang có `min-height: 100%` từ rule dòng 106–109, rule đó không đòi `is-ready`. `overflow: hidden` trên `.swiper-slide` phải cắt phần đó. Nếu computed height của `.swiper-slide` thứ hai vẫn là `100svh`, rule mới chưa thắng — dừng, đừng thêm `!important` trước khi đối chiếu specificity trên stylesheet đã build.

## 4. HTML quá hạn và no-JS

Sửa `modules/step-slider-render/step-slider-render.php`.

Thêm một helper, prefix `skvn_marine_blocks_`, gọi ở cuối `skvn_marine_blocks_render_step_slider()` trước `return`. Helper in một lần mỗi request (biến tĩnh). Lần gọi sau trả chuỗi rỗng.

Chỉ in khi request là trang frontend: không in khi `is_admin()` hoặc `wp_is_json_request()`. Editor và REST editor không nhận timeout 8 giây.

Hai mảnh, không lấy dữ liệu từ attribute, không lấy URL từ request:

1. `<noscript>` bọc một `<style>`. Selector ít nhất bằng rule giấu ở mục 3, đặt các slide về `visibility: visible`, `height: auto`, `min-height: 100svh`, `overflow: visible`. Style này chỉ chạy khi JS tắt. Nó nằm trong body, sau CSS ở head, nên cùng specificity là đủ. Không hạ selector xuống yếu hơn rule giấu.

2. Một `<script>` không gắn handle view. Sau 8000 ms, với mỗi `.skvn-step-slider` chưa có `is-ready`, thêm class `is-failed`. Slider đã `is-ready` thì bỏ qua, không thêm `is-failed`. Số 8000 là hằng trong file PHP này, một chỗ. Không đưa ra setting, không đưa vào `block.json`.

Script và style là chuỗi cố định. Vẫn escape theo luật plugin nếu có phần động; bản này không có phần động. Không đọc `$_SERVER`.

`catch` trong `frontend.ts` giữ nguyên. Không log thêm trong lượt này.

## 5. Preload

Sửa `skvn-marine-blocks.php`, cạnh chỗ `wp_register_script( 'skvn-marine-step-slider-view', ... )`.

Thêm callback `wp_head`. Callback thoát ngay khi không có queried post, hoặc `has_block( 'skvn-marine/step-slider', $post )` là false, hoặc script chưa registered.

In một `<link rel="preload" as="script">`. `href` phải trùng URL mà footer sẽ in, kể cả query `ver` đang gán cho handle đó (`$step_slider_view_ver` từ `frontend.ts.asset.php`). Khi làm, đối chiếu cách `WP_Scripts::do_item` gắn `ver`, rồi dùng cùng một chuỗi. Lệch `ver` là tải hai lần.

`has_block` không thấy block nằm trong synced pattern hay template part. Trường hợp đó bỏ preload, không preload toàn site. CSS và timeout vẫn ra từ render callback mỗi khi block được render.

Không đổi footer, không gỡ dependency, không đụng thứ tự Woo hay Shield. Không sửa `modules/preloader-settings/preloader-settings.php`.

## 6. Ngoài lượt này

- Skeleton tab, kể cả khi sau này làm, phải hạ `min-height` pre-init của slide theo `--skvn-step-slider-tab-height`. Không hardcode 105.
- Không hiện tab trước init.
- Không `display: none` + `update()`.
- Không render mỗi slide 1 từ PHP.
- Không buộc preloader đợi `is-ready`.
- Không đổi `height-content`.
- Không đổi namespace, prefix, text domain.

## 7. File

Được sửa khi có lệnh làm:

- `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css`
- `wp-content/plugins/skvn-marine-blocks/modules/step-slider-render/step-slider-render.php`
- `wp-content/plugins/skvn-marine-blocks/skvn-marine-blocks.php`

Không sửa:

- `themes/generatepress/**`
- `src/step-slider/editor.css`, `frontend.ts` (trừ khi một test chứng minh timeout trong PHP không chạy; mặc định không đụng)
- `build/**` bằng tay
- theme `skvn-marine` (preload và markup thuộc plugin)
- attribute, `block.json`, copy đã lưu trong post

Runbook ngắn `docs/testing/step-slider-preinit-single-slide.md` viết trong lượt làm, theo các bước mục 9. Không viết trong lượt lập plan này.

## 8. Trước khi code

Đọc thêm, rồi ghi khối "Đã đọc":

- `.context/CONVENTION.md` mục 0.1–0.5 và hàng "CSS frontend, responsive" (A1, A2, A3). Block có `alignfull`; tín hiệu đó chỉ để không đụng rule reset dòng 14–20. Không đọc hết convention.
- `docs/standards/css-layout-safety-contract.md`. Rule mới là chiều cao của slide sau, `overflow: hidden` trên chính slide đó. Không thêm `100vw`, `50vw`, hay `overflow-x` trên canvas.
- `docs/standards/security-guidelines.md` vì có in style và script từ PHP. Nội dung in là chuỗi cố định.

Không đọc `docs/standards/ai-rules.md`.

## 9. Kiểm sau khi build

Agent không tự chạy build. Human chạy từ WSL, đúng lệnh trong `.local/ENVIRONMENT.md`:

```text
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Rồi `php -l` file `skvn-marine-blocks.php`.

Trên bản build, grep `style-frontend.ts.css` thấy selector mục 3 còn dấu cách và còn `:not(.is-failed)`. Ghi `ver` mới. Bản live lúc nghiên cứu là CSS `ver=1796006610`, JS `ver=5f6467825180760f13cc`. Hai số đó chỉ để biết artifact cũ, không phải đích.

Chưa deploy thì chưa coi live PASS. Local hoặc onsite, sau khi human đưa code lên máy chạy:

1. Cache trình duyệt trống, desktop khoảng 1920 và mobile 390: trước init chỉ slide 1. Không thấy chữ slide 2. Tab và mũi tên không focus được. Sau init có tab, tab đầu active, progress chạy, dwell 8 giây, loop về slide 1. Inline width Swiper ghi trên slide không phải 0. Chữ slide 1 tắt rồi rise lại tại mốc ready — đúng ghi chú chuyển tiếp, không phải lỗi.
2. Tắt JavaScript, tải lại: bốn slide xếp chồng, tab không có.
3. Chặn `frontend.ts.js`, đợi đủ 8 giây: bốn slide xếp chồng. Trước giây thứ 8 chỉ slide 1.
4. Slow 3G, init vẫn thành công: không có lúc bung bốn viewport rồi khép lại. Nếu có, tăng hằng 8000 và thử lại. Không gọi PASS với số cũ.
5. `prefers-reduced-motion`: animation tắt như rule hiện tại, pre-init vẫn một slide, sau init slider vẫn chuyển slide.
6. Một trang có step slider `height-content`: trước init vẫn xếp chồng như hôm nay.
7. Editor: canvas step slider không bị co slide sau về cao 0.
8. View source trang có block: một `rel="preload" as="script"` trỏ cùng href với thẻ script view, một `<noscript>` chứa style, một script timeout. Trang không có block: không có ba thứ đó.

## 10. Xong việc

Source đã viết 2026-12-01. Chưa build, chưa có `ver` mới, chưa PASS.

File: `src/step-slider/style.css`, `modules/step-slider-render/step-slider-render.php`, `skvn-marine-blocks.php`.

Không đánh PASS trước mục 9. Không archive ideation trước khi human nhìn cold load.

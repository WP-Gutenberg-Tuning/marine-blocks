# 102 — Step Slide overlay absent: research (không sửa source)

Ngày: 2026-11-27. Trang: `https://minhhaifishery.com/process/` (page id 877, sửa lần cuối 2026-11-26T23:05:19).
Phạm vi: chỉ chỉ ra vì sao overlay không xuất hiện trên bề mặt human đang xem, bằng bằng chứng nhìn được. Không sửa source, không commit, không bump, không build.

## 0. Tiền đề của brief bị phá vỡ — đọc trước khi dùng bảng dưới

Ba file brief yêu cầu đọc trước **không tồn tại ở bất cứ đâu trên máy**:

- `../../.context/planning/archived/plugin/step-slider/098_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_COLOR_STOPS_PLANNING.md`, `099_..._PHP_RENDER_PLANNING.md`, `100_..._WP_FSE_COLOR_PATTERN_AND_OVERLAY_REPAIR_PLANNING.md` — không có trong `.context/planning/` (chỉ tới 037), không có trong `archives/`, không có trong toàn bộ `~/workspace` (tìm theo tên file, 27/11).
- Vì vậy mục 6.5 của file 100 ("bundle local đã có control, công thức CSS không sửa, site live chưa chứng minh đã nhận bản này") **không kiểm chứng được, và chiều của nó ngược với bằng chứng**: site live đang chạy code overlay mới mà repo local hoàn toàn không có (xem §1).

Bốn đường dẫn source trong brief cũng **không tồn tại trong repo local**:

- `src/step-slider/style.css`, `src/step-slider/editor.css`, `src/step-slide/overlay-preset.ts`, `src/step-slide/edit.tsx`, `modules/step-slider-render/step-slider-render.php` — không có. Trong repo chỉ có block cũ `skvn-marine/slider` + `skvn-marine/slide` (`src/slider/`, `src/slide/`, `modules/slider-render/slider-render.php`).
- Step Slider trong repo vẫn ở trạng thái PENDING (`.context/MILESTONES.md` §1.3.10; quyết định `docs/decisions/fullscreen-step-slider-1.5.0.md`; planning 018 chỉ định nghĩa `overlayPreset` light/medium/strong và class `.skvn-step-slide__overlay` không biến, chưa có code).
- Chuỗi `--skvn-step-overlay-color` xuất hiện trong **0 file local** (grep toàn `~/workspace`, trừ `.git`): không source, không bundle, không doc nào chứa nó. Nó chỉ tồn tại trên site live.

Kết luận tiền đề: **repo local (snapshot 1.3.7, lịch sử git chỉ còn 1 commit `253fb32`, build đã commit và sạch — `git status` trống) không phải là code đang chạy trang live.** Mọi suy luận từ source local đều không áp dụng được cho trang live; chỉ HTML live mới có giá trị.

## 1. Bằng chứng HTML live (đã đo được — không còn "chưa đo HTML")

Nguồn: `content.rendered` của chính site qua WordPress REST API (`/wp-json/wp/v2/pages?slug=process`), đọc bằng browser 27/11 10:51–10:54. `view-source:` bị browser cloud chặn, DevTools không mở được, nên `<head>` (các `<link>` stylesheet) và computed style **chưa đo được** — xem §4.

| Chuỗi trong `content.rendered` | Số lần |
|---|---|
| `skvn-step-slide__overlay` | 4 |
| `skvn-slide__overlay` (block cũ) | 0 |
| `skvn-step-slider` | 27 |
| `skvn-marine/slider` | 0 |
| `overlayOpacity` | 0 |
| `--skvn-step-overlay-color` | 4 |
| `is-overlay-medium` | 0 |
| từ `opacity` (bất cứ đâu) | 0 |

Một span overlay đầy đủ, nguyên văn (slide 1, Raw Material; 3 slide còn lại chỉ khác giá trị text/far):

```html
<span aria-hidden="true" class="skvn-step-slide__overlay" style="--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:85;--skvn-step-overlay-far:0"></span>
```

Giá trị 4 slide: text 85 / 84 / 100 / 84; far 0 / 0 / 59 / 0; màu luôn `#040c14`. Không có `style="opacity:..."` trên bất cứ span nào.

Khung ngoài, nguyên văn:

```html
<div style="--skvn-step-slider-progress-color:#7ec8e3;--skvn-step-slider-tab-height:105px" class="skvn-step-slider is-text-contained alignfull wp-block-skvn-marine-step-slider" data-autoplay="1" data-pause-hover="1" data-dwell="8" data-loop="1" data-height-mode="viewport" data-text-animation="slide" data-fill-preset="deep-marine">
```

Bên trong là Swiper (`swiper` / `swiper-wrapper`, 4 slide, tab 01–04, nút prev/next). Slide 3 mở bằng `<div style="--skvn-slide-bg-pos-x:50.00%;--skvn-slide-bg-pos-y:50.00%" class="skvn-step-slide swiper-slide skvn-step-slide--has-background wp-block-skvn-marine-step-slide">`. Nền slide 1, 2, 4 là `radial-gradient(...)` inline ngay trên div slide, **không có `background-image: url(...)`**; ảnh thật duy nhất là một thẻ `<img class="skvn-step-slide__image">` ở slide 3 (`Minh-Hai-Fishery-Quality-Control-Testing.png`, 3840×2160).

## 2. Hai nghĩa của "không có overlay" — kết luận riêng

**Nghĩa 1 — Span không có trong HTML, hoặc có mà không vẽ được.**

- "Span không có trong HTML": **SAI.** 4 span có mặt, mỗi slide một span (§1).
- "Có mà không vẽ được": **CHƯA ĐO ĐƯỢC.** Rule CSS biến 3 biến này thành dải nhìn được nằm trong stylesheet của site live, mà stylesheet đó chưa lấy được (không có URL `<link>` nào được xác minh; endpoint `wp-json/wp/v2/block-types/skvn-marine/step-slider` trả 401). Repo local không có rule đó để đối chiếu. Không bịa computed style.

**Nghĩa 2 — Span có và dải mặc định vẫn hiện, nhưng đổi Overlay color / Text side / Far side không đổi hình.**

- **CHƯA ĐO ĐƯỢC, nhưng có một điểm loại trừ:** 4 span mang giá trị khác nhau theo từng slide (text 85/84/100/84, far 0/0/59/0), nên phía PHP render **có** đọc attribute từng slide và in giá trị riêng — không phải hằng số, không phải cả hai stop bằng 0. Muốn kết luận nghĩa 2 cần chụp before/after khi đổi control trong editor; lần đo này chỉ có một snapshot HTML. Control đó cũng không có trong repo local nên không xác minh được vị trí/nhóm của nó.

## 3. Bảng giả thuyết

| Giả thuyết | Bằng chứng xác nhận | Bằng chứng loại trừ | Kết luận |
|---|---|---|---|
| Trang human xem không chạy PHP trong repo này (chưa deploy) | Live chạy `skvn-marine/step-slider`/`step-slide` với biến `--skvn-step-overlay-*`; repo local không có bất cứ chuỗi/code nào trong số đó; planning 098–100 cũng không có trên máy; Step Slider local vẫn PENDING | — | **ĐÚNG.** Repo local ≠ code live. Đây là điểm gãy nền: đừng dùng source local để giải thích trang live |
| PHP có chạy nhưng `resolve` trả không có style nên không in span (hai stop 0, hoặc đọc nhầm attribute) | — | 4 span đều có đủ 3 biến, text 84–100 (không stop nào bằng 0 cả hai phía); giá trị khác nhau theo slide nên resolve có đọc attribute từng slide | **LOẠI.** Hàm `resolve` (tên trong brief không tồn tại local) không phải khâu gãy trên trang live, tính tới snapshot 26/11 23:05 |
| Span có class cũ `is-overlay-medium` không có biến, và rule cũ bị rule mới hoặc rule theme đè thành trong suốt | — | `is-overlay-medium` = 0 lần cả live lẫn local; span live mang biến mới; `style.css` của theme `skvn-marine` không có rule nào cho `.skvn-slide__overlay` / `.skvn-slider` | **LOẠI.** Giả thuyết class cũ đã chết |
| Span có ba biến, nhưng `color-mix` hoặc selector `[style*="--skvn-step-overlay-color"]` không khớp chuỗi style PHP/JS thực tế | Chuỗi style thực tế: `--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:85;--skvn-step-overlay-far:0` — không khoảng trắng sau `;`/`:`; hai biến sau là **số trần** (`85`, `0`), không phải `85%` — nếu rule CSS dùng `var(--skvn-step-overlay-text)` trực tiếp làm vị trí % trong `color-mix` mà không nhân `* 1%` thì giá trị không hợp lệ và dải sẽ rớt | Selector `[style*="--skvn-step-overlay-color"]` vẫn khớp chuỗi này (substring có mặt); nhưng rule CSS live chưa lấy được nên không biết rule viết kiểu gì | **CHƯA ĐO ĐƯỢC — nghi phạm chính.** Cần đoạn rule `.skvn-step-slide__overlay` thật trên live để chốt khớp hay không khớp |
| Editor không vẽ overlay vì `editor.css` khác `style.css`, hoặc canvas không gắn style | — | Không có `editor.css` / `edit.tsx` nào của step-slide trong repo để so sánh; hành vi editor live chưa quan sát | **CHƯA ĐO ĐƯỢC.** Lưu ý: với block cũ, editor vẫn nhận rule overlay qua `style-view` làm `editor_style_handles` — nhưng đó là block cũ, không áp dụng cho step-slide live |
| Control màu mới không hiện nên human tưởng không có overlay (control nằm trên Step Slide, nhóm Color và Background, không nằm trên Step Slider; chỉ hiện sau build) | — | Không có code control nào trong repo local để xác minh vị trí/nhóm/điều kiện hiện; editor live chưa quan sát; và nếu human đang nói về mặt frontend thì giả thuyết này không liên quan | **CHƯA ĐO ĐƯỢC.** Cần ảnh chụp panel Inspector của Step Slide trên site live |
| (Thêm từ bằng chứng) Bundle CSS live chưa chứa rule `.skvn-step-slide__overlay` — PHP mới đã lên, CSS cũ chưa lên / cache | Span có + giá trị khác 0 + không còn giả thuyết class cũ; stylesheet live chưa xác minh được URL nào | Chưa có bằng chứng trực tiếp (chưa thấy danh sách stylesheet hay nội dung file CSS live) | **CHƯA ĐO ĐƯỢC — nghi phạm chính, cùng với giả thuyết selector ở trên.** Đây là hai mặt của cùng một khâu: CSS live |

Đối chiếu bundle local (chỉ để ghi nhận, không dùng để kết luận về live): `build/index.ts.js` (79.429 B) có 0 lần `--skvn-step-overlay-color` và 0 lần `Overlay color`; `build/index.ts.css` và `build/style-frontend.ts.css` **không tồn tại** (tên thật là `style-index.ts.css` 22.203 B, 0 rule overlay — bundle editor — và `style-view.ts.css` 22.129 B, chứa rule cũ `.skvn-slide__overlay{background:#073b5a;...}` của block slider cũ). Build đã commit, không dirty. Ghi "editor/frontend chưa nhận bản build" là **sai** ở đây — vấn đề không phải build local thiếu chuỗi, mà là code live mới hơn toàn bộ repo local.

Ghi chú để khỏi nhầm với block cũ: ở block cũ, PHP (`modules/slider-render/slider-render.php`, `skvn_marine_blocks_render_slide`) chỉ in span khi slide có ảnh nền (`$has_image`), và preset `product-showcase`/`card-carousel` ẩn overlay hẳn (`display:none` trong `src/slider/style.css:742-746`) kèm `overlayOpacity: 0` trong `variations.ts`. Hai cơ chế đó **không** xuất hiện trong HTML live của step-slider (span in đủ 4/4 dù 3 slide không có `<img>`), nên không dùng chúng để giải thích trang này.

## 4. Việc human cần làm (đúng 2 thứ, không bịa computed style)

1. Trên trình duyệt có DevTools, mở `https://minhhaifishery.com/process/`, Inspect một span `.skvn-step-slide__overlay`, gửi: (a) computed style của nó (`background-image`, `position`, `inset`, `z-index`, `opacity`), (b) URL stylesheet nào chứa rule `.skvn-step-slide__overlay` và toàn văn rule đó.
2. Nếu khiếu nại là về editor (đổi control không đổi hình): chụp panel Inspector của một Step Slide (nhóm Color và Background) và gửi giá trị attribute của slide đó trước/sau khi đổi.

## 5. Kết luận (một câu)

Chưa biết — span overlay đã in đủ 4/4 với giá trị khác 0, nên khâu gãy không phải "không in span" mà nằm ở CSS live (rule `.skvn-step-slide__overlay` có tồn tại và có khớp ba biến `--skvn-step-overlay-color/text/far` không), cần stylesheet + computed style của trang live để chốt.

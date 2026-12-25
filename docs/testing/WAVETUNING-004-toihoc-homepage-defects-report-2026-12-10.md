# WAVETUNING-004 — Báo cáo lỗi trang chủ Tôi học

- **Ngày:** 2026-12-10
- **Site:** `https://toihoc.whyschools.org/` — WordPress 7.2, parent Ipsum, child WaveTuning 0.1.0
- **Thời điểm kiểm tra live:** 2026-12-10 16:14–16:20 +07 (09:14–09:20 UTC), trình duyệt trên máy người dùng
- **Loại việc:** Báo cáo lỗi — chỉ quan sát và ghi lại, không sửa code, không đăng nhập, không bấm Save trong Site Editor.
- **Trạng thái:** Đã kiểm tra xong phần quan sát được. Còn 3 điểm chưa xác minh được (console, network, font theo Computed) — xem §5.

## §0. Kết luận ngắn

Slider đã chạy, không còn lỗi xếp chồng dọc như trước. Lỗi còn lại là lỗi hiển thị, không phải lỗi JS khởi tạo:

1. Pagination chỉ thấy 1 chấm, lệch hẳn sang mép trái, không phải 2 chấm ở giữa dưới.
2. Cả 2 slide đều không có ảnh nền.
3. Hero không tràn full-bleed dù đã có class `alignfull`, thụt vào khoảng 32px mỗi bên.
4. Tiêu đề tab trình duyệt hiện trống.
5. `<main>` đã đặt `padding-left/right: 0px` trong template được gửi, nhưng trang chủ vẫn thấy padding — nguyên nhân chưa xác định được, xem §4.

## §1. Phương pháp kiểm tra

- Mở trang chủ trên trình duyệt của người dùng, không sửa gì.
- Đọc DOM render từ server qua `?rest_route=/wp/v2/pages/2` để đối chiếu với DOM live.
- Kiểm tra bằng mắt ở viewport 1920×959: slider có chạy không, autoplay có đổi slide không, nút Previous / Next / chấm pagination có hoạt động không.
- Phóng to 3 lần vùng pagination để xác nhận số chấm.
- Không mở được DevTools trong phiên kiểm tra này, nên console, network và Computed font-family chưa đọc được — không suy ra từ đó.

Quy ước ghi trong báo cáo này:

- **Quan sát được:** nhìn thấy hoặc đọc được trực tiếp trên trang live.
- **Suy luận:** kết luận từ bằng chứng gián tiếp, chưa phải bằng chứng trực tiếp.
- **Chưa xác minh:** không đọc được trong phiên kiểm tra, không kết luận.

## §2. Lỗi đã xác định — quan sát được

### D1 — Pagination chỉ hiện 1 chấm, lệch sang mép trái

- **Mức độ:** Cao — lỗi hiển thị thấy ngay ở hero.
- **Quan sát được:**
  - Cấu hình trong `data-skvn-slider`: `showPagination: true`, `paginationStyle: "dots"`, `paginationPosition: "bottom-center"`, `slideCount: 2`.
  - Trên màn 1920×959, chỉ có một chấm trắng ở mép trái, khoảng x=35, y≈785.
  - Phóng to 3 lần vùng đó vẫn chỉ thấy 1 chấm, không thấy chấm thứ hai ở gần.
  - Trong DOM có đủ 2 nút bullet, cả 2 đều bấm được: bấm chấm "Go to slide 2" thì sang slide 2, bấm Previous thì về slide 1.
- **Kết luận:** JS tạo đủ bullet, lỗi nằm ở CSS hiển thị / vị trí của pagination, không phải lỗi JS khởi tạo hay thiếu slide.
- **Cần agent kiểm tra tiếp:** rule CSS nào đang định vị `.skvn-slider__pagination` và `.swiper-pagination-bullet`, và vì sao bullet thứ hai không hiện hoặc bị đẩy ra ngoài vùng nhìn thấy. Không tự đổi vị trí pagination trong báo cáo này.

### D2 — Cả 2 slide đều không có ảnh nền

- **Mức độ:** Cao — hero hiện chỉ là nền gradient, không có ảnh.
- **Quan sát được:**
  - Không có `.skvn-slide__bg` nào trong nội dung render của trang (tìm kiếm trả về không có kết quả).
  - Cả 2 slide chỉ có `<div class="skvn-slide__media"></div>` trống.
  - Nhìn ngoài, cả 2 slide đều là nền gradient xanh đậm, không có ảnh chụp.
  - Slide 2 vẫn là nội dung mẫu, chữ trong slide ghi rõ cần thay copy và background bằng một proof point khác.
- **Kết luận:** Slide chưa từng được gán ảnh nền trong editor. Đây là lỗi nội dung / chưa set background, tách riêng với lỗi slider không chạy.
- **Cần làm tiếp (phía nội dung, không phải code):** gán ảnh nền cho slide 1 và slide 2 trong editor, thay copy mẫu của slide 2.

### D3 — Hero không tràn full-bleed dù đã có class `alignfull`

- **Mức độ:** Cao — liên quan trực tiếp tới layout của WaveTuning.
- **Quan sát được:**
  - Markup server render của slider có class `skvn-slider swiper alignfull skvn-slider--hero ...`.
  - Ở viewport 1920px, hero thụt vào khoảng 32px mỗi bên, không chạm mép màn hình.
- **Suy luận, chưa phải bằng chứng trực tiếp:** khoảng thụt 32px trùng với root padding `spacing--40` của Ipsum, nên có thể rule `alignfull` chưa được áp dụng, hoặc slider không phải con trực tiếp của container có `has-global-padding`, hoặc `useRootPaddingAwareAlignments` không bật trên WaveTuning. Chưa chứng minh được vì file `build/style-view.ts.css` chưa mở trực tiếp được trong phiên kiểm tra.
- **Cần agent kiểm tra tiếp:**
  - WaveTuning có bật `settings.useRootPaddingAwareAlignments` không (điểm D4 còn mở trong `WAVETUNING-002`).
  - Slider có phải con trực tiếp của `<main>` không, hay bị lồng trong một group trung gian.
  - File `build/style-view.ts.css` trên live có chứa rule hero `alignfull` không, và version `?ver=` của nó là gì.
  - Không dùng `100vw`, margin âm `50vw`, hay `overflow-x` để che tràn.

### D4 — Tiêu đề tab trình duyệt hiện trống

- **Mức độ:** Trung bình — ảnh hưởng SEO và nhận diện tab.
- **Quan sát được:**
  - Tab trình duyệt chỉ hiện tên host `toihoc.whyschools.org`, trường Title trống trong mọi lần xem trang chủ, trong khi các tab khác (Google, wp-login) vẫn hiện tiêu đề bình thường.
  - Tên site qua REST công khai là "Tôi Học", tiêu đề trang chủ là "Trang chủ".
- **Kết luận:** Nhất quán với `<title>` đang trống hoặc thiếu trên trang chủ. Chưa đọc được trực tiếp thẻ `<title>` trong HTML vì không mở được view-source trong phiên kiểm tra.
- **Cần agent kiểm tra tiếp:** đọc HTML head của trang chủ, xem thẻ `<title>` và meta title, và xem template nào đang render head cho trang chủ.

## §3. Không phải lỗi — đã xác minh slider JS chạy

- **Quan sát được:**
  - Slider hiện 2 slide, một slide hiện tại một thời điểm, không xếp chồng dọc.
  - Slide tự chuyển sau khoảng 7 giây trong 2 tab mới mở, đúng `autoplay: true`, `autoplayDelay: 7000`.
  - Hiệu ứng chuyển là fade, đúng `transitionStyle: "fade"`, `transitionDuration: 800`.
  - Nút Previous / Next hoạt động. Bấm Next thì sau khoảng 3 giây mới thấy slide 2 vì fade 800ms, ảnh chụp ngay lập tức vẫn thấy slide 1 — đây là hành vi đúng của fade, không phải lỗi.
  - `slideCount: 2` trong `data-skvn-slider`, đúng với 2 slide trong DOM.
  - Class `skvn-slider--initialized` không có trong HTML render từ server — điều này là bình thường, vì class đó do JS thêm vào lúc chạy, không phải do server render.
- **Kết luận:** Lỗi "slider không thành hình" báo trước đó đã hết. Không cần sửa `initSlider`, `slideCount`, hay enqueue `view.ts.js` trong báo cáo này.

## §4. Vấn đề padding của `<main>` — kết luận 2026-12-10 18:45 +07

Phần dưới tiêu đề này là ghi nhận lúc 16:20, khi nguyên nhân còn mở. Kết luận sau đó:

`<main>` trên live đã có `style="padding-left:0px;padding-right:0px"`. Khoảng 32px phía trên hero không phải padding của `<main>` và không phải margin của slider. `.entry-content` là con thứ hai của `<main class="is-layout-constrained">` (con đầu là group tiêu đề «Trang chủ»), nên core đặt `margin-block-start: var(--wp--preset--spacing--40)`. Token đó là `clamp(24px, 2.33vw, 32px)`, ra 32px ở 1920px. Slider là con đầu của `.entry-content` nên margin-top của slider là 0. Rule `alignfull` chỉ sửa margin trái/phải, không xóa block gap này.

Cách tư vấn lần sau: `docs/standards/css-layout-safety-contract.md`, mục **Block gap is not root padding**.

## §4b. Ghi nhận lúc kiểm tra — nguyên nhân lúc đó chưa chốt

Người dùng đã sửa template được gửi trong chat ngày 10/12 16:52–16:57:

```html
<!-- wp:group {"tagName":"main","metadata":{"name":"Body"},"style":{"spacing":{"margin":{"top":"0","bottom":"0"},"padding":{"top":"0","bottom":"0","left":"0px","right":"0px"}}},"layout":{"type":"constrained"}} -->
<main class="wp-block-group" style="margin-top:0;margin-bottom:0;padding-top:0;padding-right:0px;padding-bottom:0;padding-left:0px">
```

Code này đúng về cú pháp: inline style `padding-left:0px; padding-right:0px` thắng rule `.has-global-padding` của theme. Nhưng khi kiểm tra trang chủ, padding vẫn còn.

Các khả năng còn mở, chưa loại trừ được cái nào:

1. **Sửa nhầm template.** Code trên có `post-title` + `post-content`, là template cho bài viết / trang đơn lẻ. Trang chủ là một Page riêng, có thể dùng Page template hoặc Index template khác. Cần kiểm tra trong Site Editor > Templates xem trang chủ đang gán template nào.
2. **Padding không phải của `<main>`.** Header template part là một group riêng, cũng có `has-global-padding` của nó. Slide có padding riêng trong CSS của plugin (`.skvn-slide` có `padding: clamp(1.5rem, 5vw, 4rem)`). Padding còn thấy có thể là của header hoặc của slide, không phải của `<main>`.
3. **Template sửa bằng file không tới live.** Trong FSE, một khi template đã được sửa và Save trong Site Editor, WordPress lưu bản đó vào database và dùng bản database, không dùng file trong theme nữa.
4. **Cache.** Chưa loại trừ cache trình duyệt / LiteSpeed cache.

**Cách xác định trong 30 giây, trên tab trang chủ đã mở ở máy người dùng:**

1. F12, bấm vào đúng chỗ còn thấy padding.
2. Xem thẻ `<main>` trên live có `style="...padding-left:0px"` như code trên không. Nếu không có, bản sửa chưa tới live hoặc trang chủ không dùng template này.
3. Nếu `<main>` đã có `padding-left:0px` mà vẫn thấy thụt vào, xem Computed `padding-left` của element đang chọn là bao nhiêu và rule nào tạo ra nó (`.has-global-padding`, `.skvn-slide`, hay header group), và padding còn lại nằm ở phần nào: header, hero, hay đoạn text.

Không kết luận nguyên nhân padding trong báo cáo này vì chưa có 2 thông tin trên.

## §5. Chưa xác minh được trong phiên kiểm tra

- **Console:** không mở được DevTools trong phiên kiểm tra (Ctrl+Shift+J, Ctrl+Shift+I, F12, chuột phải đều không mở được panel). Không có lỗi đỏ nào nhìn thấy trên trang, nhưng không thể khẳng định console sạch, và không trích được lỗi nguyên văn hay tên file gây lỗi.
- **Network / version build:** không đọc được status hay `?ver=` của `build/view.ts.js` và `build/style-view.ts.css`, vì tên thư mục plugin không xác định được từ nguồn công khai. Các đường dẫn đoán thử (`skvn-marine-slider`, `ska-blocks`, `skvn`, `skvn-blocks`) đều trả về trang 404 của LiteSpeed — chỉ chứng minh các đường dẫn đoán đó sai, không chứng minh file thật lỗi. Các route REST `wp/v2/block-types`, `wp/v2/themes`, `wp/v2/global-styles` đều trả về 401 `rest_forbidden`.
- **Font heading theo Computed:** không đọc được vì không có DevTools. Nhìn bằng mắt thì heading và body đều là serif, nút và nhãn là sans-serif. Chưa xác định được tên font chính xác, và chưa kiểm tra được mục Headings trong Styles > Typography vì Site Editor yêu cầu đăng nhập lại, không đăng nhập trong phiên kiểm tra.
- **CSS build:** chưa mở trực tiếp được `build/style-view.ts.css`, nên chưa xác nhận được file đó có chứa rule hero `alignfull` hay không.

## §6. Việc tiếp theo — cho agent

Theo thứ tự ưu tiên, không làm ngoài phạm vi khi chưa có quyết định:

1. **D1 pagination:** đọc CSS của `.skvn-slider__pagination` và bullet trong `src/slider/style.css` và `build/style-view.ts.css`, tìm vì sao chỉ hiện 1 chấm ở mép trái. Sau khi sửa `src/`, human chạy `npm run build` theo `AGENTS.md` của repo `skvn-marine` (§3), agent không tự chạy build qua tool.
2. **D3 hero full-bleed:** kiểm tra `useRootPaddingAwareAlignments` trên WaveTuning, vị trí lồng nhau của slider trong `<main>`, và rule `alignfull` trong file `build/` trên live. Không dùng `100vw`, margin âm `50vw`, hay `overflow-x` để che tràn.
3. **§4 padding:** đã chốt 2026-12-10 18:45. 32px phía trên hero là block gap trên `.entry-content`, không phải padding `<main>` và không phải margin slider. Xem mục Block gap is not root padding trong `docs/standards/css-layout-safety-contract.md`. Không sửa CSS slider cho khoảng này.
4. **D4 title:** đọc thẻ `<title>` trong head của trang chủ và sửa ở template đang render head.
5. **D2 background:** gán ảnh nền cho slide 1 và slide 2 trong editor, thay copy mẫu của slide 2. Đây là việc nội dung, không phải việc code.
6. **Kiểm chứng lại:** sau mỗi sửa, kiểm tra lại trên staging trước, rồi mới kiểm tra live ở 1920px và 390px, ghi lại kết quả từng mục pass hay fail.

## §7. Tài liệu tham khảo

- `WAVETUNING-001-review-branch-2026-12-10.md` — review nhánh `feature/marine-blocks-wave-tuning`, head `e754075`, T2 Wave Landing template, T3 full-width canvas CSS.
- `WAVETUNING-002-post-content-width-research-2026-12-10.md` — width `contentSize 760px / wideSize 1280px`, điểm mở D4 `useRootPaddingAwareAlignments`.
- `WAVETUNING-003-heading-font-elements-fix-2026-12-10.md` — heading font Besley, body Inter, §5 Bước 2b về build CSS.
- `~/workspace/skvn-marine/AGENTS.md` §3 — sau khi sửa plugin, agent output lệnh build cho human chạy, không tự chạy build qua tool.
- WordPress Developer Handbook, Use Root Padding Aware Alignments — `https://developer.wordpress.org/themes/global-settings-and-styles/settings/use-root-padding-aware-alignments/`
- WordPress core, `WP_Theme_JSON::get_root_layout_rules()` — `https://developer.wordpress.org/reference/classes/wp_theme_json/get_root_layout_rules`

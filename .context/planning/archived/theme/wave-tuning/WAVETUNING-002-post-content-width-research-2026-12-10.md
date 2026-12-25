# WAVETUNING-002 — Nghiên cứu: vì sao `post-content` trong template Single không chỉnh được width, và cách sửa theo chuẩn FSE

Ngày: 2026-12-10
Phạm vi: research only, không sửa code. Template đang xét: code Single do user gửi ngày 2026-12-10, trang đối chiếu `https://toihoc.whyschools.org/index.php/2026/12/10/tu-cau-truc/`
Theme: WaveTuning (child của Ipsum, WordPress 7.2), quyết định đã chốt 09/12: `contentSize 760px / wideSize 1280px`, body Inter, heading Besley.
Quy ước nhãn bằng chứng trong file này: **[Quan sát]** = đã đọc trực tiếp trong source hoặc tài liệu chính thức; **[Suy luận]** = suy ra từ cơ chế đã xác minh, chưa đo trực tiếp trên staging; **[Đề xuất]** = hướng sửa, chưa phải quyết định; **[Chưa biết]** = chưa có bằng chứng, cần kiểm tra.

## 0. Kết luận trước

**[Quan sát]** Width của thân bài trong FSE không đặt ở group ngoài hay ở `<main>`. Nó đặt ở hai nơi: (1) `settings.layout.contentSize / wideSize` trong `theme.json`, và (2) `layout` + `align` của chính block `post-content`.

**[Quan sát]** Mẫu chuẩn mà Ipsum, Twenty Twenty-Five và các theme FSE khác đều dùng là:

```html
<!-- wp:group {"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:post-content {"align":"full","layout":{"type":"constrained"}} /--></div>
<!-- /wp:group -->
```

Nghĩa là: group ngoài `alignfull + constrained`, `post-content` bên trong `alignfull + constrained`, không có group flex bọc ngoài, không có `minWidth`, không có `alignwide` trên `post-content` nếu muốn thân bài ở `contentSize`.

**[Đề xuất]** Cách sửa đúng cho WaveTuning Single là khôi phục mẫu chuẩn trên, xóa block `post-content` thứ hai bị trùng, và chỉ đổi width bằng một trong hai cách chính thức: đổi `contentSize` trong `theme.json` (toàn site), hoặc ghi đè `contentSize` trong `layout` của riêng `post-content` (chỉ template Single). Không sửa bằng `width` / `min-width` CSS trên group ngoài, không dùng `100vw` hay margin âm.

Chi tiết chẩn đoán ở §1, cơ chế core ở §2, đối chiếu theme ở §3, bốn cách sửa của dev ở §4, bản sửa đề xuất cho file Single ở §5, checklist kiểm chứng ở §6.

---

## 1. Chẩn đoán code Single hiện tại

### 1.1 Đoạn Post Content trong code user gửi

```html
<!-- wp:group {"metadata":{"name":"Post Content"},"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} -->
<div class="wp-block-group"><!-- wp:post-content {"align":"wide","style":{"border":{"width":"0px","style":"none"},"dimensions":{"minWidth":"1280px"}},"layout":{"type":"constrained","justifyContent":"center"}} /--></div>
<!-- /wp:group -->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} -->
<div class="wp-block-group"><!-- wp:post-content /--></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
```

### 1.2 Bốn lỗi, mỗi lỗi một cơ chế khác nhau

| # | Dòng / thuộc tính | Vấn đề | Mức |
|---|---|---|---|
| 1 | `post-content` thứ nhất: `"align":"wide"` | **[Quan sát]** `alignwide` nghĩa là lấy `wideSize` (1280px), không phải `contentSize` (760px). Muốn thân bài 760px thì đây đã sai ngay từ align. Xem §2.2. | Cao |
| 2 | `"dimensions":{"minWidth":"1280px"}` | **[Quan sát]** Đây là `min-width`, không phải `width` hay `max-width`. Nó chỉ đặt sàn tối thiểu 1280px. Trên màn hình hẹp hơn 1280px nó gây tràn ngang; trên màn hình rộng hơn nó không khóa width ở 1280px. Đây là nhầm lẫn phổ biến nhất trong ca này: `minWidth` không phải là cách đặt width cho block. | Cao |
| 3 | Hai group `{"layout":{"type":"flex","flexWrap":"nowrap"}}` bọc hai `post-content` | **[Suy luận]** Layout `flex` sinh class `is-layout-flex`, không phải `is-layout-constrained`. Quy tắc `max-width` của constrained (§2.2) chỉ áp cho con trực tiếp của container constrained. Khi `post-content` thành flex item, cách tính width của nó đi theo flex, không còn đi theo constrained như trước. Ngoài ra `flexWrap: nowrap` + `minWidth: 1280px` là tổ hợp dễ tràn nhất trên mobile. | Cao |
| 4 | Hai block `post-content` liên tiếp | **[Quan sát]** Block thứ hai `<!-- wp:post-content /-->` không có `align`, không có `layout`. Nó sẽ render lại toàn bộ nội dung một lần nữa, ở width mặc định (760px), trong khi block thứ nhất render ở 1280px. Hệ quả nhìn thấy trên frontend: nội dung xuất hiện hai lần, hai width khác nhau, trông như width "không chỉnh được" dù thực ra là trùng block. Cần xóa một trong hai. | Cao |

### 1.3 Vì sao chỉnh group ngoài không có tác dụng

**[Quan sát]** Trong code, group `Post Content` ngoài cùng đã đúng: `alignfull + layout constrained`. Nhưng quy tắc constrained chỉ áp cho **con trực tiếp** của nó. Con trực tiếp của nó là hai group flex, không phải các đoạn văn bên trong bài viết. Các đoạn văn nằm sâu hơn hai cấp: `group (Post Content) > group (flex) > post-content > paragraph`. Width của paragraph do `layout` của chính `post-content` quyết định, không do group ngoài quyết định. Đây là điểm khác căn bản với classic theme, nơi `.entry-content { max-width:...}` khóa một lần là xong.

**[Suy luận]** Cùng lý do đó, chỉnh width của `<main>` (`layout: default` trong code) cũng không đổi được thân bài. `<main>` ở đây không phải constrained, và dù có đặt constrained thì nó cũng chỉ khóa con trực tiếp của nó.

---

## 2. Cơ chế của WordPress core — width đi qua ba lớp

### 2.1 Lớp 1: `theme.json` sinh ra hai biến CSS

**[Quan sát]** Tài liệu chính thức Theme Handbook, trang Layout: `settings.layout` chứa hai giá trị, `contentSize` là "default width for content", `wideSize` là "default wide alignment width, which is generally between the content size and full viewport width".

**[Quan sát]** Cùng trang: "`contentSize` is primarily useful for defining the width of a site's content area. Think of this as the default width of your site. You can break outside of this by applying the 'wide' or 'full' width to a block." Và: "`wideSize` defines a width for 'wide' blocks. To be useful, wide blocks must be nested within a block that is telling WordPress that its inner blocks should be limited to the 'content' size."

**[Quan sát]** Mã nguồn core `WP_Theme_JSON::get_root_layout_rules()` (file `wp-includes/class-wp-theme-json.php`) xác nhận: nếu `theme.json` có `contentSize` hoặc `wideSize`, core xuất chúng thành custom properties trên `body`: `--wp--style--global--content-size` và `--wp--style--global--wide-size`.

Áp vào WaveTuning: theo review branch ngày 2026-12-10, `theme.json` của WaveTuning đã khớp quyết định chốt: `contentSize: 760px`, `wideSize: 1280px`. Ipsum gốc là `contentSize: 640px`, `wideSize: 1280px` (đọc trực tiếp trunk ngày 09/12, đã đính chính số 600px cũ).

### 2.2 Lớp 2: class `is-layout-constrained` sinh ra quy tắc `max-width`

**[Quan sát]** Core sinh ra các quy tắc sau cho container constrained (tổng hợp từ nhiều nguồn độc lập, khớp nhau):

```css
body.is-layout-constrained >:where(:not(.alignleft):not(.alignright):not(.alignfull)) {
max-width: var(--wp--style--global--content-size);
margin-left: auto!important;
margin-right: auto!important;
}
body.is-layout-constrained >.alignwide {
max-width: var(--wp--style--global--wide-size);
}
body.is-layout-constrained >.alignfull {
max-width: none;
}
```

Nguồn: ghi chép layout WordPress 5.8+ và CSS-Tricks về constrained layout.

Ba hệ quả thực hành:

1. **Chỉ con trực tiếp mới bị khóa.** Selector dùng `>`, nên chỉ cấp con trực tiếp của container constrained mới nhận `max-width`. Đây là lý do §1.3.
2. **Đây là `max-width`, không phải `width`.** Một block hẹp hơn `contentSize` vẫn giữ width tự nhiên của nó, chỉ được căn giữa. Một block `alignwide` cũng chỉ được nới trần lên `wideSize`, không tự giãn ra đúng `wideSize`.
3. **Không có giá trị mặc định của core.** **[Quan sát]** Nếu theme không khai `contentSize` / `wideSize` trong `theme.json`, WordPress bỏ luôn khai báo `max-width` trong các quy tắc trên, và `layout: constrained` khi đó không khóa gì cả, mọi block chạy full width của container. WaveTuning đã khai đủ hai giá trị nên không rơi vào trường hợp này, nhưng đây là lỗi hay gặp khi copy template sang theme chưa khai layout.

### 2.3 Lớp 3: từng block có thể ghi đè `contentSize` / `wideSize` của riêng nó

**[Quan sát]** Trong Site Editor, khi chọn một block container (Group, Post Content, Columns, Query Loop), tab Layout có tùy chọn "Inner blocks use content width" và ô nhập content width / wide width riêng cho block đó. Tài liệu chính thức mô tả: chọn Post Content, bật "Inner blocks use content width" thì "any nested blocks within the Post Content block should be set to the `40rem` value defined for `settings.layout.contentSize`". Khi nhập số riêng, WordPress lưu thành `layout.contentSize` / `layout.wideSize` trong chính block comment, ghi đè giá trị global chỉ cho container đó.

**[Quan sát]** Tài liệu Block Supports: với constrained layout, editor có thể hiện control cho custom content/wide size khi `layout.allowCustomContentAndWideSize` được bật, mặc định là `true`. Giá trị riêng của container khác với giá trị global của theme: giá trị riêng ghi đè giá trị global.

Đây là cơ sở cho Cách C ở §4: chỉ đổi width cho template Single mà không đổi toàn site.

### 2.4 Thứ tự ưu tiên: Global Styles trong DB đè `theme.json` trên file

**[Quan sát]** CSS-Tricks ghi rõ: "If the Global Styles settings are different than what is defined in `theme.json`, then the Global Styles take precedence."

**[Suy luận]** Hệ quả cho ca này: nếu ai đó từng vào Site Editor > Styles > Layout và đổi Content width / Wide width, giá trị đó lưu trong DB (`wp_global_styles`, post type `wp_global_styles`) và sẽ đè `theme.json` của WaveTuning. Khi đó sửa `theme.json` sẽ trông như "không có tác dụng" dù code đúng. Trước khi kết luận `theme.json` sai, phải kiểm tra Styles > Layout trong Site Editor và, nếu cần, kiểm tra bản ghi global styles trên staging.

### 2.5 `useRootPaddingAwareAlignments` — biến cần kiểm tra, chưa khẳng định

**[Quan sát]** Từ WordPress 6.1, `useRootPaddingAwareAlignments: true` trong `theme.json` cho phép block `alignfull` thoát khỏi root padding (padding trái/phải của `body`) bằng margin âm có tính toán, thay vì bị kẹp bởi padding. Tính năng này mặc định `false`, theme phải bật tường minh.

**[Chưa biết]** Review branch 2026-12-10 không ghi WaveTuning có bật `useRootPaddingAwareAlignments` hay không, và bản local `~/workspace/skvn-marine` không có thư mục `wave-tuning` (chỉ có `frostshell-base` và `skvn-marine`), nên không đọc trực tiếp được trong lần research này. Nếu theme chưa bật, block `alignfull` (hero slider, ảnh full) có thể không chạm mép đúng như kỳ vọng, dù `post-content` đã đúng. Đây là mục kiểm tra trong §6, không phải kết luận.

### 2.6 Editor và frontend có thể khác nhau — chỉ tin frontend

**[Quan sát]** Pull request Gutenberg #49565 ghi nhận: post editor hiện giả định Post Content nằm trong constrained layout với wide mặc định; nếu block cha có content/wide riêng thì editor không tái hiện đúng, và "the only way to make sure the post editor layout conforms exactly... would be to look at the attributes of all its parent blocks, which would require a lot of complicated logic".

**[Suy luận]** Hệ quả: đừng kết luận width đúng/sai chỉ bằng cách nhìn canvas trong Site Editor hay Post Editor. Kiểm chứng cuối cùng là frontend đã render, đo bằng DevTools (computed `max-width` của `.wp-block-post-content > *` và của từng paragraph).

---

## 3. Các theme FSE làm thế nào — đối chiếu trực tiếp từ source

### 3.1 Bảng đối chiếu

| Theme | `contentSize` | `wideSize` | Mẫu `post-content` trong Single | Nguồn |
|---|---|---|---|---|
| Ipsum (WP 7.2, parent của WaveTuning) | 640px | 1280px | `{"align":"full","layout":{"type":"constrained"}}`, nằm trong group `alignfull + constrained`, một block duy nhất, không flex bọc ngoài, không `minWidth` | Đọc trunk 09/12; pattern `hidden-single.php` trong WP 7.2-beta2 |
| Twenty Twenty-Five | 645px | 1340px | Mẫu text-blog: `{"align":"full","layout":{"type":"constrained"}}` trong group `alignfull + constrained`; mẫu left-aligned là ngoại lệ có chủ đích, xem §3.2 | Nhiều nguồn khớp nhau: 645/1340 |
| Twenty Twenty-Four | khoảng 620–700px (dải, không khẳng định số chính xác cho bản đang chạy) | khoảng 1000–1200px | Cùng mẫu `alignfull + constrained` như TT25 | Dải giá trị theo tổng hợp các default theme |
| WaveTuning (child, quyết định 09/12) | **760px** | **1280px** | Đang lệch mẫu chuẩn: `alignwide + minWidth 1280px + flex bọc ngoài + trùng block` (xem §1) | Review branch 2026-12-10 §1 |

### 3.2 Ipsum — mẫu gốc mà WaveTuning nên quay về

**[Quan sát]** Pattern `ipsum/hidden-single` trong WordPress 7.2-beta2, file `patterns/hidden-single.php`, đoạn Post Content:

```php
<!-- wp:group {"metadata":{"name":"Post Content"},"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:post-content {"align":"full","layout":{"type":"constrained"}} /--></div>
<!-- /wp:group -->
```



Không có `alignwide` trên `post-content`, không có `dimensions.minWidth`, không có group flex bọc ngoài, chỉ một block `post-content`. Toàn bộ template Single của Ipsum đi theo một cấu trúc lặp lại: `main` group `layout constrained`, từng section là group `constrained`, section nào cần full-bleed thì `alignfull + constrained`, còn `post-content` luôn `alignfull + constrained` để chính nó full chiều ngang của section nhưng các block con bên trong nó bị khóa ở `contentSize`.

**[Suy luận]** Đây là ý đồ thiết kế: `post-content` phải rộng (full) để các block con bên trong nó có "đất" mà breakout ra wide/full khi cần; nếu bản thân `post-content` đã bị khóa ở 760px thì không block con nào breakout được ra 1280px nữa. Đặt `alignwide` lên `post-content` là đảo ngược ý đồ này: nó khóa luôn cả container ở 1280px thay vì để từng block con tự chọn content/wide/full.

### 3.3 Twenty Twenty-Five — hai mẫu, một chuẩn và một ngoại lệ có chủ đích

**[Quan sát]** Mẫu text-blog của TT25 (`patterns/template-single-text-blog.php`):

```html
<!-- wp:post-content {"align":"full","layout":{"type":"constrained"}} /-->
```

nằm trong group `alignfull + constrained`, giống hệt Ipsum.

**[Quan sát]** Mẫu left-aligned của TT25 (`patterns/template-single-left-aligned-content.php`) là ngoại lệ có chủ đích, và chính nó là bằng chứng cho Cách C ở §4:

```html
<!-- wp:post-content {"align":"wide","layout":{"type":"constrained","justifyContent":"left","contentSize":"800px"}} /-->
```



Ở đây dev TT25 muốn thân bài 800px, căn trái, trong một template mà global `contentSize` là 645px. Họ không sửa `theme.json`, không viết CSS, mà ghi đè ngay trong `layout` của `post-content`: `alignwide` + `contentSize: 800px`. Đây là cách chính thức để "template này width khác template khác".

### 3.4 Frost / Blockbase — ghi chú ngắn

Frost và Blockbase (hai parent từng được cân nhắc trước khi chốt Ipsum) cũng dùng cùng cơ chế `theme.json` + constrained, không có cơ chế width riêng. Không có bằng chứng nào cho thấy chúng xử lý `post-content` khác Ipsum hay TT25. Không đi sâu vì parent đã chốt là Ipsum.

---

## 4. Các dev đang xử lý thế nào — bốn cách, chọn theo phạm vi ảnh hưởng

### Cách A — Đổi global trong `theme.json` (khuyên dùng khi muốn đổi toàn site)

```json
{
"version": 2,
"settings": {
"layout": {
"contentSize": "760px",
"wideSize": "1280px"
}
}
}
```

- Phạm vi: mọi template, mọi post/page dùng constrained layout.
- Ưu: một nguồn sự thật, editor và frontend cùng đọc, không CSS riêng, không lệch khi đổi theme con.
- Nhược: đổi toàn site; nếu chỉ muốn Single khác Page thì không dùng cách này.
- Lưu ý: sau khi sửa file, kiểm tra lại Styles > Layout trong Site Editor, vì Global Styles trong DB đè `theme.json` (§2.4). Nếu DB đã có giá trị cũ, phải đổi cả ở đó hoặc reset về giá trị theme.

**[Quan sát]** Đây là cách tài liệu chính thức hướng dẫn đầu tiên, và là cách TT25/TT24/Ipsum dùng để đặt giá trị mặc định của chúng.

### Cách B — Đổi trong Site Editor > Styles > Layout (không chạm code)

Appearance > Editor > Styles > Layout, nhập Content width và Wide width. WordPress lưu vào global styles trong DB.

- Phạm vi: toàn site, giống Cách A, nhưng không sửa file theme.
- Ưu: nhanh, không deploy, user không cần code có thể tự làm.
- Nhược: giá trị nằm trong DB, không version control, đổi theme / reset style có thể mất; khó review bằng diff; và chính nó là nguyên nhân gây nhầm lẫn ở §2.4 nếu sau này ai đó sửa `theme.json` mà quên DB đang đè.
- Khuyên dùng: chỉ dùng để thử nghiệm nhanh trên staging, chốt số rồi ghi lại vào `theme.json` (Cách A) để làm nguồn sự thật.

### Cách C — Ghi đè riêng cho `post-content` trong template (khuyên dùng khi chỉ Single muốn width riêng)

```html
<!-- wp:post-content {"layout":{"type":"constrained","contentSize":"760px","wideSize":"1280px"}} /-->
```

Hoặc, theo đúng mẫu TT25 left-aligned khi muốn width khác global và căn trái:

```html
<!-- wp:post-content {"align":"wide","layout":{"type":"constrained","justifyContent":"left","contentSize":"800px"}} /-->
```

- Phạm vi: chỉ template chứa block đó.
- Ưu: không ảnh hưởng Page, Archive, Index; có version control vì nằm trong file template; là cách dev TT25 đã dùng cho template left-aligned (§3.3).
- Nhược: phải nhớ rằng đây là ghi đè, nếu sau này đổi global mà quên chỗ này thì Single sẽ không đổi theo; editor có thể không preview đúng 100% (§2.6).
- Trong Site Editor, thao tác tương đương: chọn Post Content > Layout > bật "Inner blocks use content width" > nhập Content width / Wide width riêng. Lưu ý thao tác này trong editor đôi khi lưu thành `layout.contentSize` trên chính `post-content`, đôi khi lưu trên group cha, tùy cấu trúc template lúc đó, nên sau khi làm bằng UI phải mở Code view kiểm tra block comment đã ghi đúng chỗ chưa.

**[Quan sát]** Hướng dẫn độc lập về custom single template cũng mô tả đúng cách này cho trường hợp "single posts only at 720px": giữ global, sửa Single template, chọn Post Content, đặt custom content width 720px, wide 1280px, markup lưu thành `<!-- wp:post-content {"layout":{"type":"constrained","contentSize":"720px","wideSize":"1280px"}} /-->`.

### Cách D — CSS riêng trong `style.css` (phương án cuối, chỉ khi ba cách trên không đủ)

```css
/* Chỉ dùng khi cần width mà layout system không biểu diễn được, ví dụ breakpoint riêng. */
.wp-block-post-content.is-layout-constrained >:where(:not(.alignwide):not(.alignfull)) {
max-width: 760px;
}
```

- Phạm vi: tùy selector, có thể toàn site hoặc một template (qua body class).
- Ưu: linh hoạt nhất, làm được cả responsive theo breakpoint.
- Nhược: phải thắng được specificity của core. **[Quan sát]** Core dùng selector `.is-layout-constrained > *:not(.alignwide):not(.alignfull)` với `margin-left/right: auto!important`; CSS tự viết với specificity thấp hơn sẽ bị đè, và dùng `!important` bừa bãi sẽ tạo nợ specificity. Tài liệu kỹ thuật về layout cascade cũng cảnh báo: CSS như `.hero { width: 100%}` không thắng được core selector `.is-layout-constrained > *:not(.alignwide):not(.alignfull)` vì kém specific hơn.
- Không dùng: `width: 100vw`, margin âm `50vw`, `overflow-x: hidden` để che tràn. Ba kỹ thuật này đã bị loại trong các quyết định WaveTuning trước đây (hero slider, landing canvas) vì gây lệch / tràn ngang trên mobile và không giải quyết được gốc.

### Bảng so sánh nhanh

| Cách | Phạm vi | Version control | Rủi ro chính |
|---|---|---|---|
| A. `theme.json` global | Toàn site | Có | Đổi toàn site, DB Global Styles có thể đè |
| B. Styles > Layout (UI) | Toàn site | Không (DB) | Mất khi reset, khó review |
| C. Ghi đè `layout` trên `post-content` | Chỉ template đó | Có | Quên khi đổi global; editor preview lệch |
| D. CSS riêng | Tùy selector | Có | Specificity, nợ `!important`, tràn ngang |

**[Đề xuất]** Cho WaveTuning: Cách A đã chốt (760/1280) là nguồn sự thật. Template Single hiện tại không cần Cách C trừ khi muốn Single có width riêng khác Page. Nếu muốn Single 760px như đã chốt thì chỉ cần khôi phục mẫu Ipsum (§5, Phương án 1), không cần thêm Cách C hay D.

---

## 5. Bản sửa đề xuất cho template Single của WaveTuning

### 5.1 Phương án 1 (khuyên dùng) — Khôi phục mẫu Ipsum, thân bài 760px

Thay toàn bộ khối Post Content hiện tại (hai group flex + hai `post-content`, xem §1.1) bằng:

```html
<!-- wp:group {"metadata":{"name":"Post Content"},"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:post-content {"align":"full","layout":{"type":"constrained"}} /--></div>
<!-- /wp:group -->
```

Đây là đoạn copy nguyên từ Ipsum `hidden-single.php`, chỉ khác tên metadata. Sau khi thay:

- Các paragraph, heading, list mặc định trong bài sẽ ở 760px (`contentSize` của WaveTuning).
- Ảnh / block nào user đặt `alignwide` trong bài sẽ breakout ra 1280px.
- Ảnh / block nào đặt `alignfull` sẽ full chiều ngang của section.
- Hero slider `alignfull` (nếu có trong bài) không bị kẹp 1280px, vì `post-content` đã full.
- Không còn nội dung trùng, không còn `minWidth` gây tràn mobile.

Các phần còn lại của template (Featured Image Wrapper, Post Title, Date/Categories, Tags, Author Card, Comments, Keep Reading) giữ nguyên, vì chúng đã đúng mẫu constrained và không liên quan đến lỗi này. Riêng Featured Image Wrapper hiện là `alignfull + constrained` với `post-featured-image alignwide`, đó là đúng mẫu Ipsum, không sửa.

### 5.2 Phương án 2 — Chỉ Single muốn width riêng, ví dụ 800px cho bài dài có code/bảng

Nếu sau khi thử Phương án 1 mà thấy 760px vẫn hẹp cho bài deep-tech có code và bảng (lý do ban đầu giữ 760px thay vì 640px của Ipsum), dùng Cách C, theo đúng mẫu TT25 left-aligned:

```html
<!-- wp:group {"metadata":{"name":"Post Content"},"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:post-content {"align":"wide","layout":{"type":"constrained","contentSize":"800px","wideSize":"1280px"}} /--></div>
<!-- /wp:group -->
```

Lưu ý: ở phương án này `alignwide` trên `post-content` là có chủ đích, đi kèm `contentSize` ghi đè, không phải `alignwide` trần như code cũ. Nếu chỉ muốn căn giữa mặc định thì bỏ `justifyContent`; chỉ thêm `"justifyContent":"left"` khi muốn căn trái như mẫu TT25.

Phương án 2 là **[Đề xuất]**, chưa phải quyết định. Cần chốt số (800px hay số khác) trước khi làm, vì số này sẽ thành ghi đè riêng của Single và không tự đổi theo global sau này.

### 5.3 Phương án 3 — Không làm

Giữ code hiện tại và chỉ sửa CSS để ép width. Không khuyên dùng, vì không sửa được lỗi trùng block (§1.2, lỗi 4) và vẫn để lại `minWidth` + flex gây tràn. Chỉ nhắc để loại trừ tường minh.

---

## 6. Checklist kiểm chứng trên staging (trước khi coi là xong)

1. **Xóa trùng:** tìm `wp:post-content` trong file template Single, chỉ còn đúng 1 lần. Kiểm tra frontend bài `tu-cau-truc`: nội dung chỉ xuất hiện một lần.
2. **Đo width thật:** mở bài trên frontend, DevTools, đo paragraph đầu tiên trong `post-content`: computed `max-width` phải là `760px` (Phương án 1) hoặc số đã chốt (Phương án 2), căn giữa bằng `margin-left/right: auto`.
3. **Đo wide/full:** chèn thử một ảnh `alignwide` và một ảnh `alignfull` trong bài test: wide phải tối đa 1280px, full phải chạm mép section (không bị kẹp 1280px, không tràn ngang).
4. **Đo mobile:** viewport 390px và 768px, kiểm tra không có thanh cuộn ngang. Code cũ với `minWidth: 1280px` chắc chắn tràn ở hai viewport này; sau sửa phải hết.
5. **Kiểm tra Global Styles đè:** Site Editor > Styles > Layout, xem Content width / Wide width đang là bao nhiêu. Nếu khác 760/1280 thì đó là giá trị trong DB đang đè `theme.json` (§2.4); đồng bộ lại trước khi kết luận.
6. **Kiểm tra `useRootPaddingAwareAlignments`:** mở `theme.json` của WaveTuning trên branch, xem có `"useRootPaddingAwareAlignments": true` trong `settings` không. Nếu không có, ghi vào báo cáo staging: block `alignfull` có chạm mép đúng không, hay vẫn bị root padding kẹp.
7. **Kiểm tra editor vs frontend:** đừng kết luận bằng canvas editor (§2.6). Kết luận bằng frontend đã render.
8. **Kiểm tra `theme.json` hợp lệ:** `python3 -m json.tool theme.json` không lỗi sau khi sửa (nếu có sửa Cách A/C qua file).

---

## 7. Câu hỏi còn mở (chưa chốt, không tự quyết)

1. **D1 — Width chốt cho thân bài Single là bao nhiêu?** Quyết định 09/12 đã chốt global 760px. Phương án 1 giữ đúng số đó. Phương án 2 (800px hoặc số khác cho bài code/bảng) chỉ làm khi user chốt số mới.
2. **D2 — Page có giữ cùng width với Single không?** Nếu Page cũng 760px thì Cách A là đủ, không cần Cách C. Nếu Page muốn khác Single thì mới cần ghi đè riêng.
3. **D3 — Global Styles trong DB hiện là bao nhiêu?** Chưa kiểm tra trên staging. Nếu DB đang đè `theme.json` thì phải xử lý đồng bộ trước.
4. **D4 — WaveTuning có bật `useRootPaddingAwareAlignments` không?** Chưa đọc được `theme.json` trên branch trong lần research này (bản local không có thư mục `wave-tuning`). Cần đọc trực tiếp trên branch trước khi kết luận về `alignfull`.
5. **D5 — Có muốn giữ khả năng breakout wide cho code block / bảng trong bài không?** Nếu có, Phương án 1 đã cho phép (block con `alignwide` ra 1280px). Nếu muốn code block mặc định đã wide mà không cần user đặt align tay, đó là việc khác, cần spec riêng.

---

## 8. Tài liệu tham khảo

- WordPress Theme Handbook, Layout — `settings.layout.contentSize / wideSize`: https://developer.wordpress.org/themes/global-settings-and-styles/settings/layout/
- WordPress Developer Reference, `WP_Theme_JSON::get_root_layout_rules()` — cách core sinh `--wp--style--global--content-size / wide-size`: https://developer.wordpress.org/reference/classes/wp_theme_json/get_root_layout_rules
- CSS-Tricks, Using The New Constrained Layout In WordPress Block Themes — `useRootPaddingAwareAlignments`, `contentSize / wideSize`, Global Styles đè `theme.json`: https://css-tricks.com/using-the-new-constrained-layout-in-wordpress-block-themes/
- Make WordPress Core, Updated editor layout support in 6.1 after refactor — constrained vs flow vs flex, class `is-layout-*`: https://make.wordpress.org/core/2022/10/10/updated-editor-layout-support-in-6-1-after-refactor/
- Constrained Layouts: Content, Wide and Full Width — bảng content/wide/full, ghi đè per-container, `allowCustomContentAndWideSize`: https://pcnmobile.com/using-constrained-layouts-in-wordpress-block-themes/
- Create A Custom Single Post Template — per-template override 720px trên `post-content`: https://wpsites.net/web-design/custom-single-post-template-custom-block-width/
- Ipsum `hidden-single.php` trong WordPress 7.2-beta2 — mẫu `post-content alignfull + constrained` gốc: https://corefiles.mysites.guru/pretty/wordpress/7.2-beta2/wp-content/themes/ipsum/patterns/hidden-single.php
- Twenty Twenty-Five, `template-single-left-aligned-content.php` — mẫu ghi đè `contentSize: 800px` trên `post-content`: https://gitlab.vyatka-it.ru/VyatkaIT/vyatkawp/-/blob/fd78244531bd1094553a27cbceab9ca8fe55a2e3/web/app/themes/twentytwentyfive/patterns/template-single-left-aligned-content.php
- Gutenberg PR #49565 — editor không tái hiện đúng layout khi block cha có content/wide riêng: https://github.com/WordPress/gutenberg/pull/49565
- How to Change the Width of a Blog Post on WordPress (3 Methods) — phân biệt classic Customize vs block theme `theme.json` / Single template: https://wcanvas.com/blog/how-to-change-the-width-of-a-blog-post-on-wordpress-3-methods/
- What Should Be Width Of WordPress Pages — TT25 645px / 1340px, TT24 khoảng 620–700px: https://buddyxtheme.com/what-should-be-width-of-wordpress-pages/
- Nội bộ: `WAVETUNING-001-answers-2026-12-09.md` (quyết định content 760 / wide 1280) và `WAVETUNING-001-review-branch-2026-12-10.md` §1 (xác minh `theme.json` WaveTuning khớp 5 câu chốt), trong `workspace/goals/fse-migration-from-generatepress/files/`.

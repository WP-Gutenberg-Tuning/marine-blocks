# 1.4.5 — Product summary, gallery, and Marine Block Enhancer

**Ngày:** 2026-12-04  
**Trạng thái:** PLANNED. Human chốt số **1.4.5**. Chưa start. Chưa code.  
**Current giữ:** V1 / 1.4.0. Không thuộc MB-01–MB-09. Không chiếm 1.4.4.  
**Nguồn:** hai ảnh trang sản phẩm Whole Octopus. Ảnh thứ hai có mũi tên và khoanh đỏ.

Agent triển khai đọc handoff `docs/workflows/prompts/agent-handoff-1.4.5-marine-block-enhancer.md` trước, rồi mục «Quy tắc WordPress và Rank Math» và «Chỉ dẫn agent — vỏ meta box» trong file này. Lượt đầu chỉ làm khung ghi đè kiểu Rank Math. Các mục «Triển khai đợt 1» và việc gom tab Layout, Visibility, Related làm sau.

Human yêu cầu: xem những chỗ được đánh dấu, ghi ngắn những gì cần xét, chưa viết giải pháp. Các trao đổi sau ghi thêm vào mục Nhật ký.

## Đã đọc

Ảnh human gửi. Source cùng vùng: `wp-content/themes/skvn-marine/inc/woocommerce.php` (`skvn_marine_woocommerce_single_quote_cta`), `inc/product-design.php` (default `showQuote` / `showContact` / `showTrust`), `style.css` khoảng gallery thumbnail, CTA, trust.

Chưa đo computed style trên trang đang chạy. Chưa mở WooCommerce CSS trong runtime. Nhận định từ ảnh + source theme ghi **quan sát**. Nhận định về vì sao thumbnail nhỏ ghi **suy luận**.

## Ảnh đang nói gì

Một cột ảnh bên trái, một cột summary bên phải. Summary có tiêu đề và mô tả tiếng Anh (`Whole Octopus`, `Frozen whole octopus, IQF.`). Phần human đánh dấu nằm dưới mô tả.

| Vùng | Dấu trên ảnh | Việc cần xét |
|---|---|---|
| Thumbnail dưới ảnh lớn | Khoanh lớn | Layout vỡ: ô nhỏ, khoảng trống lớn, hàng thứ hai chỉ còn 2 ô |
| Nút báo giá và nút liên hệ | Hai mũi tên | Cặp nút hardcode, chữ Việt, dòng chú thích nằm giữa hai nút |
| Ba ô trust | Khoanh ô VSATTP và ô bảo hành | Ba câu cố định cho mọi sản phẩm; câu bảo hành không khớp SKU thực phẩm |

Category, tag, nút phóng to trên ảnh lớn không được khoanh. Chưa đưa vào phạm vi.

## 1. Thumbnail gallery

**Quan sát.** Ảnh lớn ổn. Dưới nó có 6 thumbnail. Chúng không thành một dải sát nhau. Hàng trên 4 ô trải hết chiều ngang cột ảnh, mỗi ô là hình vuông nhỏ nằm trong một khoảng rộng. Hàng dưới chỉ 2 ô, lệch về bên trái. Ô đang chọn có viền xanh. Vài ô không chọn rất nhạt, gần như mất hình.

**Source theme.** `style.css` đặt `.flex-control-thumbs` thành grid 4 cột, `gap: 0.5rem`. `li` chỉ xóa margin. `img` có `aspect-ratio: 1 / 1` và `object-fit: cover`, không có `width: 100%`. Viền xanh là `.flex-active`. Theme không đụng `opacity`.

**Suy luận, chưa đo.** WooCommerce gallery (không nằm trong repo) thường đặt mỗi `li` rộng 25% và ảnh inactive mờ. Grid 4 cột của theme cộng với chiều rộng 25% đó khớp hình trên ảnh: mỗi ô grid đã là 1/4 cột, thumbnail lại chỉ chiếm một phần ô đó. Sáu ảnh thì hàng hai còn hai ô. Cần computed `width` của `li` và `img`, và rule `opacity`, trước khi coi đây là nguyên nhân.

**Chưa biết.** Trang này có đúng 6 ảnh hay flexslider đang nhân bản slide. Ảnh chụp một bề rộng; mobile chưa thấy. Theme chỉ `add_theme_support( 'woocommerce' )` trong `inc/setup.php`. Repo không khai báo `wc-product-gallery-slider`. Trang trên ảnh vẫn có một ảnh lớn và dải thumb, nên script gallery đang chạy từ chỗ khác ngoài source này.

### Thumbnail — một dãy, có mũi tên

Human 2026-12-04: theo kiểu ecom cơ bản, một dãy thumbnail, mũi tên trượt qua. Ảnh minh họa là dải ngang, ô kế tiếp lộ một phần, mũi tên ở mép.

**Không thêm thư viện JS.** Swiper trong plugin là cho block slider và carousel, không đưa sang gallery Woo của theme. FlexSlider nếu đang có trên trang thì thuộc ảnh lớn của WooCommerce, không cần một carousel thứ hai cho dải thumb.

Dải là danh sách ảnh sẵn có. Một hàng, tràn thì cuộn. Hai nút gọi cuộn danh sách đó. Hết chỗ thì ẩn mũi tên. Đủ ảnh trong một hàng thì không hiện mũi tên. Không có setting số cột mới.

**Ảnh lớn không autoplay.** WooCommerce 10.7.0 truyền `slideshow => false` trong `class-wc-frontend-scripts.php` (param `flexslider` của `wc-single-product`). Theme và plugin không lọc `woocommerce_single_product_carousel_options`. Ảnh đổi khi chọn thumbnail. Mũi tên của dải thumb cũng chỉ cuộn khi bấm.

**Autoplay làm được, chủ quản là plugin.** Không thêm thư viện. Bật bằng cách lọc `woocommerce_single_product_carousel_options` và đặt `slideshow` true. FlexSlider của Woo đã có `slideshowSpeed` 7000 ms.

WooCommerce 10.7.0 không có setting public cho tự chạy. Admin sản phẩm chỉ có hộp Product gallery để thêm ảnh. `slideshow => false` nằm trong `class-wc-frontend-scripts.php`, sửa bằng filter, không có ô trong WooCommerce → Settings hay Customizer.

Công tắc nằm trang setting plugin, cùng badge và URL nút. Một bộ cho cả site. Mặc định tắt, để trang hiện tại không tự chạy. Theme giữ CSS gallery, không giữ công tắc này: đổi theme thì hành vi phải còn, đúng luật feature mất theo theme thì thuộc plugin.

Giới hạn có sẵn của Woo: `animationLoop` đang false vì bật vòng lặp làm hỏng số trang PhotoSwipe. Autoplay chạy tới ảnh cuối thì dừng, chưa đổi giới hạn đó. `prefers-reduced-motion: reduce` thì không tự chạy. Chưa có công tắc riêng từng sản phẩm.

## 2. Hai nút

**Quan sát.** Nút trên nền navy, full width: “Yêu cầu báo giá sản phẩm này”, icon tài liệu. Dưới nút, giữa hai nút, một dòng xám rất nhỏ: “Phản hồi báo giá trong vòng 24h làm việc”. Nút dưới là viền, full width: “Liên hệ tư vấn trực tiếp”. Ở bề rộng ảnh này chữ không bị cắt. Cấp bậc nhìn thấy được: nút đặc đậm hơn nút viền.

**Source.** Cả hai nhãn, dòng chú thích, và icon SVG nằm trong `skvn_marine_woocommerce_single_quote_cta()`. Bật/tắt bằng `showQuote` và `showContact`, default đều `true`. Link liên hệ luôn là `home_url( '/lien-he/' )`. Chữ nút là `esc_html_e`, text domain theme. CSS: nút `width: 100%`, `white-space: nowrap`; dòng chú thích `0.625rem`, canh giữa.

**Điểm cần xét, chưa phải lỗi vỡ khung.** Cùng một khối summary, tên và mô tả sản phẩm tiếng Anh, hai nút tiếng Việt. Nội dung nút không lấy từ sản phẩm. Dòng “24h làm việc” tách hai nút ra. Human chỉ mũi tên, không ghi câu chữ mong muốn. Chưa kết luận nút sai hình hay sai nội dung.

## 3. Ba ô trust

**Quan sát.** Một hàng ba ô nền xanh nhạt, cách nút bằng một đường kẻ. Chữ in hoa, cỡ rất nhỏ, mỗi ô xuống hai dòng:

1. VSATTP Bộ Y Tế — human khoanh
2. Cold Chain Certified — tiếng Anh, nằm giữa hai câu tiếng Việt
3. Bảo hành 24 tháng — human khoanh

**Source.** Cùng hàm CTA. Chỉ hiện khi `showTrust` (default `true`). Ba nhãn và ba emoji (`🏅`, `❄️`, `✅`) viết thẳng trong PHP, không đọc chứng nhận hay field của sản phẩm. CSS: grid 3 cột, label `0.5625rem`, `uppercase`, `letter-spacing: 0.08em`. Dưới 600px chuyển một cột. Ảnh này không phải bề rộng đó.

**Điểm nội dung.** “Bảo hành 24 tháng” là câu của thiết bị. SKU trên ảnh là bạch tuộc đông lạnh IQF. Câu này đang hiện cho sản phẩm không có bảo hành kiểu đó. VSATTP và Cold Chain cũng là câu chung; ảnh không chứng minh SKU này có hay không có chứng nhận đó. Ba ô là một công tắc, không phải ba dữ liệu.

## 3. Chỗ đặt setting badge

Human 2026-12-04: làm mục 3 trước, hỏi setting ba badge để trong Customizer hay trong plugin.

**Hiện trạng.** Bật/tắt cả hàng đã có, tên ba câu thì chưa.

- Site: plugin Theme Design, nhóm Product page, option `skvn_product_design`, toggle Show trust signals. Không có ô nhập chữ.
- Từng sản phẩm: panel Product page, meta `_skvn_product_design`, cùng các khóa `show*`, chỉ khi bật override.
- Theme đọc qua `marine_blocks_get_product_design()` rồi in trong `skvn_marine_woocommerce_single_quote_cta()`.
- `inc/customizer.php` không chứa control trang sản phẩm. Hàm `skvn_marine_design_sidebar_contract()` chỉ khai báo capability `product` để plugin hiện nhóm đó. Font preset vẫn là `theme_mod`; product design thì không.

### Decision Memo — Setting ba badge

1. Vấn đề: Ba câu trust viết cứng trong theme; cần một chỗ sửa, và chỗ đó phải cùng owner với toggle đang có.
2. Phương án:
   - A: Customizer (`theme_mod`) — trade-off: quen với Appearance, nhưng tách chữ khỏi toggle `showTrust` đang ở plugin; hai nơi sửa một hàng.
   - B: Plugin, một bộ cho cả site, cạnh Show trust signals — trade-off: đúng owner hiện tại, sửa một lần; mọi SKU dùng chung, bạch tuộc vẫn mang câu của SKU khác nếu không đổi câu chung.
   - C: Plugin, bộ mặc định site cộng override từng sản phẩm, cùng kiểu option + meta như `showTrust` — trade-off: đúng vụ câu không khớp SKU; thêm UI và đường sanitize ở hai nơi.
3. Khuyến nghị: C. Ảnh Whole Octopus lệch vì câu bảo hành không phải dữ liệu của SKU đó. B chỉ đủ nếu human chấp nhận một bộ câu cho mọi sản phẩm. A tách owner.
4. Bằng chứng: `typography-settings.php` option `skvn_product_design` và toggle trong `theme-design.tsx`; meta resolve trong `modules/product-design/product-design.php` `marine_blocks_get_product_design()`; contract `inc/customizer.php` `skvn_marine_design_sidebar_contract()` capabilities có `product`, không có control badge; ba chuỗi trong `inc/woocommerce.php` khoảng dòng 147–157.
5. Tự kiểm chứng: mở ba file trên (khoảng 5 phút). Trong admin, Theme Design → Product page chỉ có toggle trust, không có ô chữ. Customizer không có mục ba badge.
6. Đảo ngược: 2 chiều nếu chưa có nội dung đã lưu theo schema mới. Sau khi site đã nhập chữ, đổi từ C về B cần quyết dữ liệu từng sản phẩm để đâu.
7. Default: Chưa chọn trước khi viết control thì dừng. Không thêm mục Customizer. Giữ ba câu hardcode.

Human 2026-12-04 chốt hướng **C**, chia hai đợt: đợt 1 là mặc định cả site; đợt 2 mới override từng sản phẩm.

### Đợt 1 — setting nào, để đâu

**Những gì nhìn thấy hôm nay không phải setting.** Mỗi ô chỉ có emoji và câu chữ viết trong PHP. Màu nền (`--skvn-color-sky-50`), viền, màu chữ (`--skvn-color-blue-700`), cỡ `0.5625rem`, uppercase là CSS chung cho cả hàng. Không có màu riêng từng badge.

**Đợt 1 cho sửa nội dung và màu của cả hàng.** Mỗi badge có hai ô:

- Text — câu hiển thị. Nội dung, được nhập tiếng Việt.
- Icon — chuỗi ngắn, cùng kiểu emoji đang dùng. Trống thì ô đó không có icon.

Màu là một bộ cho cả hàng, không phải từng badge. Human 2026-12-04: màu phải có định nghĩa, để trang không chọn thì dùng mặc định, một số trang sản phẩm thay được.

- Nền và chữ là hai lựa chọn trong palette slug đã có ở Related (`marine_blocks_pdp_related_action_color_slugs()`), không phải ô hex.
- Định nghĩa site: nền `skvn-sky-50`, chữ `skvn-blue-700`. Đây là màu đang chạy. Trang không ghi màu riêng thì dùng hai slug này.
- Viền giữ 12% của màu chữ, không thêm ô thứ ba.
- Đợt 2, trên từng sản phẩm: để trống một ô màu thì lấy định nghĩa site; chọn slug thì chỉ trang đó đổi ô đó.
- Cỡ chữ, uppercase, bo góc vẫn là CSS chung.

Nhãn form trong admin là tiếng Anh. `showTrust` giữ: tắt thì không in hàng.

**Giới hạn 3 badge.** Layout summary đang là hàng 3 cột; với 3 ô, chữ đã xuống hai dòng. Đợt 1 không thêm ô thứ tư. Badge không có text thì bỏ qua. Còn 0 badge thì không in hàng. Lưới theo số badge còn lại: 1, 2 hoặc 3 cột.

**Responsive giữ luật đang có.**

- Trên 600px: số cột bằng số badge.
- Từ 600px trở xuống: một cột (rule `.skvn-product-trust` hiện tại).
- Cột summary đầy ngang từ 900px là layout trang sản phẩm, đợt này không đổi.
- Không có câu chữ riêng cho mobile.

**Không làm editor UI ở đợt 1.** Form nằm trang setting của plugin, submenu dưới menu SKVN Marine, cùng kiểu trang Related products (`skvn-marine-pdp-related`). Không nhét vào nhóm Product page của Theme Design: nhóm đó là bật/tắt và enum, sanitizer `marine_blocks_sanitize_product_design()` bỏ khóa lạ. Badge để option riêng. Theme Design có thể có một link sang trang này, không phải form. Đợt 2 mới thêm override trên panel Product page của từng sản phẩm.

Ba câu đang hardcode là giá trị mặc định của option, để trang không đổi cho đến khi sửa trong setting.

### Hai nút — chữ và URL

Human 2026-12-04: hai nút chuyển tiếng Anh; phải có setting cho URL; chữ phải dịch được sau này.

**Chữ nằm trong code, không nằm trong option.** Option đã lưu không đi theo bản dịch. Chuỗi gốc tiếng Anh, bọc `esc_html_e` với text domain của chỗ render, để file dịch gắn sau. Polylang chưa bật; đợt này không kích hoạt.

Nguồn đề xuất, cùng nghĩa với câu Việt hiện tại:

- Nút báo giá: `Request a quote for this product`
- Dòng dưới nút báo giá: `Quote reply within 24 business hours`
- Nút liên hệ: `Contact us directly`

Dòng dưới nút không phải nút thứ ba, nhưng cùng khối và đang tiếng Việt. Đổi cùng lúc thì summary không còn lẫn hai ngôn ngữ.

**URL là setting site, cùng trang setting plugin với badge.**

- Liên hệ: đường dẫn trang, mặc định `/lien-he/` như `home_url( '/lien-he/' )` đang gán trong `skvn_marine_woocommerce_single_quote_cta()`.
- Báo giá: chỉ setting phần gốc. Mặc định `/request-a-quote/`. `product_id` vẫn gắn bằng `skvn_marine_get_product_quote_url()`, vì hợp đồng quote là `/request-a-quote/?product_id=123`. Không thay cả URL bằng một link tĩnh, nếu không form mất sản phẩm.

Đợt này không có URL riêng từng sản phẩm. Cùng hai nút ở archive và bài viết không nằm trong ảnh, chưa đổi.

## Thứ tự trong 1.4.5

Human 2026-12-04: setting ghi đè, trình bày kiểu Rank Math, làm trong milestone này. Các phần khác đem qua sau.

**Lượt này:** meta box Marine Block Enhancer, tab Trust. Ghi đè màu và badge của một sản phẩm. Không ghi đè thì trang giữ ba câu và màu đang hardcode.

**Sau:** trang Product summary, chữ nút tiếng Anh, URL, thumbnail một dãy, autoplay. Rồi mới đem panel Product page và Related products vào các tab Layout, Visibility, Related của Enhancer.

## Triển khai đợt 1

Spec của phần làm sau. Không phải lượt implement đầu.

### Việc cần xong

1. Trang setting plugin cho badge, màu cả hàng, hai đường dẫn, và autoplay ảnh lớn.
2. Summary đọc setting đó. Ba câu badge mặc định giữ nguyên cho đến khi sửa trong setting. Hai nút và dòng chú thích chuyển tiếng Anh trong code.
3. Thumbnail thành một dãy có mũi tên, không thêm thư viện.
4. Autoplay tắt sẵn. Bật trong setting thì ảnh lớn tự chuyển, tới ảnh cuối thì dừng.

### File được sửa

- `wp-content/plugins/marine-blocks/marine-blocks.php` — `require` module mới.
- `wp-content/plugins/marine-blocks/modules/product-summary/product-summary.php` — file mới. Option, sanitize, trang admin, filter autoplay.
- `wp-content/plugins/marine-blocks/modules/typography-settings/typography-settings.php` — thêm URL trang này vào snapshot Theme Design, cạnh `relatedSettingsUrl`.
- `wp-content/plugins/marine-blocks/src/design-sidebar/theme-design.tsx` — một link «Product summary», không thêm form.
- `wp-content/themes/skvn-marine/inc/woocommerce.php` — đọc setting, chữ nút, URL, in badge.
- `wp-content/themes/skvn-marine/style.css` — badge theo số ô và theo màu; dải thumbnail một hàng.
- `wp-content/themes/skvn-marine/assets/js/product-gallery.js` — file mới. Mũi tên thumbnail và dừng autoplay khi giảm chuyển động.

### File không sửa

- `themes/generatepress/**`
- `inc/customizer.php`
- `inc/product-design.php` và `marine_blocks_sanitize_product_design()` — không nhét badge vào `skvn_product_design`
- `src/product-design/panel.tsx` — đó là đợt 2
- `archive.php`, `single.php`, `search.php` — nhãn nút ngoài trang sản phẩm giữ nguyên
- Swiper, `package.json`, block slider, collection carousel

`skvn_marine_get_product_quote_url()` được các template khác gọi. Đổi phần gốc bên trong hàm thì archive và search đi theo đường dẫn mới. Không đổi chữ trên các template đó.

### Option

Tên: `skvn_product_summary`. Capability sửa: `manage_options`. Không dùng `theme_mod`.

```text
galleryAutoplay: false
quoteBasePath: /request-a-quote/
contactPath: /lien-he/
trustBackground: skvn-sky-50
trustText: skvn-blue-700
badges:
  - icon 🏅  text VSATTP Bộ Y Tế
  - icon ❄️  text Cold Chain Certified
  - icon ✅  text Bảo hành 24 tháng
```

Ba badge mặc định là nội dung đang hiện, để trang không đổi trước khi ai sửa setting. Chữ hai nút không nằm trong option.

Sanitize, cùng kiểu allowlist của `marine_blocks_sanitize_pdp_related()`:

- `galleryAutoplay`: chỉ `true` khi giá trị thật sự là true hoặc 1. Thiếu khóa thì false.
- Đường dẫn: chuỗi bắt đầu bằng `/`, không có scheme, không bắt đầu bằng `//`. Sai hoặc trống thì trả về mặc định của khóa đó. Lưu path, không lưu URL tuyệt đối.
- Màu: slug nằm trong `marine_blocks_pdp_related_action_color_slugs()`, bỏ slug rỗng. Sai thì `skvn-sky-50` và `skvn-blue-700`.
- Badge: tối đa 3. `text` qua `sanitize_text_field`, cắt 80 ký tự. `icon` cắt 16 ký tự. Thiếu text thì bỏ ô đó. Giữ thứ tự.
- Theme có bản default và sanitize trùng tên khóa, gọi plugin khi hàm plugin tồn tại. Cùng cách `skvn_marine_get_product_design()` gọi `marine_blocks_get_product_design()`. Ghi một dòng «keep in sync» ở cả hai phía.

### Trang admin

Submenu dưới `skvn-marine`, slug `skvn-marine-product-summary`, mẫu `marine_blocks_pdp_related_admin_menu()` và nonce của trang Related. Nhãn admin tiếng Anh, text domain `marine-blocks`.

Các ô:

- Gallery autoplay — checkbox, help: ảnh chạy tới tấm cuối thì dừng.
- Quote page path
- Contact page path
- Trust background — select slug
- Trust text — select slug
- Badge 1–3 — icon và text

Không có ô màu viền, không có ô tốc độ, không có ô chữ của hai nút. Lưu xong redirect kèm `updated=true`.

Theme Design chỉ thêm link tới `admin.php?page=skvn-marine-product-summary`, cạnh link Related. Sửa `theme-design.tsx` thì không tự chạy build. Cuối lượt đưa lệnh build cho human.

### Summary trên trang sản phẩm

Sửa `skvn_marine_woocommerce_single_quote_cta()` và `skvn_marine_get_product_quote_url()`.

Chữ, text domain `skvn-marine`, bọc `esc_html_e`:

- `Request a quote for this product`
- `Quote reply within 24 business hours`
- `Contact us directly`

`get_product_quote_url()` lấy `quoteBasePath` rồi `add_query_arg( array( 'product_id' => $product_id ), home_url( $path ) )`. Không có product id thì vẫn trả về `home_url( $path )`, không ghép id rỗng. Nút liên hệ dùng `home_url( $contactPath )`.

`showQuote`, `showContact`, `showTrust` giữ nguyên. `showTrust` tắt thì không in hàng badge dù option còn chữ.

In badge: bỏ ô không có text. Còn 0 thì không in `.skvn-product-trust`. Còn 1, 2 hoặc 3 thì in, gắn style inline chỉ hai biến, slug đã qua allowlist:

```text
--skvn-product-trust-bg: var(--wp--preset--color--{slug})
--skvn-product-trust-text: var(--wp--preset--color--{slug})
--skvn-product-trust-count: 1 | 2 | 3
```

Icon `esc_html`. Text `esc_html`. Không in emoji khi icon trống.

CSS hàng badge:

- Cột = `repeat(var(--skvn-product-trust-count, 3), minmax(0, 1fr))`.
- Nền và chữ lấy hai biến trên. Viền `color-mix(in srgb, var(--skvn-product-trust-text) 12%, transparent)`. Không thêm control.
- Dưới 600px vẫn một cột. Không đụng breakpoint 900px của summary.
- Cỡ chữ, uppercase, bo góc giữ.

CSS nút: bỏ `white-space: nowrap` ở `.skvn-product-cta-primary` và `.skvn-product-cta-secondary`. Câu tiếng Anh dài hơn câu Việt.

### Thumbnail

Không Swiper. Không FlexSlider thứ hai. Script của theme, enqueue chỉ `is_product()`, phụ thuộc `jquery` vì gallery Woo dùng jQuery, version `filemtime`.

Chạy sau sự kiện `wc-product-gallery-after-init` trên `.woocommerce-product-gallery` (WooCommerce 10.7.0, `single-product.js`). Không có dải `.flex-control-thumbs` thì dừng, không tạo slider khác.

CSS đè rule hiện tại của `.flex-control-thumbs`:

- `ul`: một hàng, `flex-wrap: nowrap`, `overflow: hidden`, bỏ grid 4 cột.
- `li`: bỏ float và width 25% của Woo, mỗi ô khoảng `4.5rem`, không co.
- `img`: `width: 100%`, `aspect-ratio: 1 / 1`, `object-fit: cover`, `opacity: 1`. Viền `.flex-active` giữ.

JS:

- Hai `button type="button"`, nhãn qua `wp_localize_script`: Previous images, Next images.
- Bấm thì cuộn đúng một ô. Đầu dải thì ẩn nút trước. Cuối dải thì ẩn nút sau. Hết trong một hàng thì ẩn cả hai.
- Khi ảnh lớn đổi, ô `.flex-active` phải nằm trong vùng nhìn. Cùng một hàm cuộn cho mũi tên và cho lần đổi ảnh.
- `prefers-reduced-motion: reduce`: nếu instance flexslider có trên gallery, đặt slideshow false và pause. Nghe `wc-product-gallery-after-init`. Không tự viết timer chuyển ảnh.

### Autoplay

Trong plugin, filter `woocommerce_single_product_carousel_options`:

- Option tắt: `slideshow` false.
- Option bật: `slideshow` true, `animationLoop` giữ false. Không đổi `slideshowSpeed`. FlexSlider của Woo đang là 7000 ms.
- Không filter `woocommerce_single_product_flexslider_enabled`. Không thêm `add_theme_support( 'wc-product-gallery-slider' )`. Trang đang có dải thumb nên slider đã chạy. Nếu một trang không có flexslider, ghi lại và dừng, không dựng gallery mới.

### Xong khi

- Setting lưu và đọc lại đúng. Badge thứ tư bị cắt. Badge không text bị bỏ. Màu lạ về `skvn-sky-50` / `skvn-blue-700`. Path `https://` hoặc `//` về default.
- Chưa sửa setting: ba badge cũ vẫn hiện. Hai nút và dòng chú thích là tiếng Anh. Link báo giá vẫn có `product_id`. Link liên hệ vẫn vào `/lien-he/`.
- `showTrust` tắt: không còn hàng badge.
- Đổi slug màu: nền và chữ đổi. Viền vẫn nhạt theo chữ.
- Sáu ảnh: một hàng, mũi tên cuộn, không có thư viện mới trên Network. Ảnh không chọn vẫn nhìn rõ. Ô đang chọn có viền xanh.
- Autoplay mặc định tắt. Bật lên thì ảnh tự sang và dừng ở ảnh cuối. Giảm chuyển động thì không tự sang.
- Archive và bài viết vẫn chữ cũ.

### Không làm

- Lượt đầu không làm trang Product summary, không đổi chữ nút, không sửa thumbnail, không bật autoplay, không gỡ panel Product page hay Related products.
- Customizer, hex, tốc độ autoplay, vòng lặp, Polylang.
- Sửa nhãn ở `archive.php`, `single.php`, `search.php`.
- Bump version, sửa `MILESTONES.md`, commit.

### Đợt 2 — từng mục override

Chưa code trong đợt 1. Cách hoạt động đã chốt như sau.

`showTrust` nằm tab Visibility. Tắt thì không in badge, dù tab Trust có list riêng.

| Mục | Trên một sản phẩm | Khi không ghi riêng |
|---|---|---|
| Nền, chữ | Hai select. Có lựa chọn Site default | Dùng slug của `skvn_product_summary` |
| Ba badge | Một công tắc Custom badges. Bật thì list của sản phẩm thay cả list site, tối đa 3, ô không text thì bỏ | Dùng list site |
| Hai URL, autoplay | Không có ô | Luôn lấy site |
| Chữ hai nút | Không có ô | Chuỗi tiếng Anh trong code, dịch bằng file dịch |

Màu để trống được vì ô trống nghĩa là «dùng site». Badge không làm vậy: ô text trống nghĩa là «không hiện ô này». Muốn bỏ câu bảo hành trên một SKU thì bật Custom badges và lưu list ngắn hơn. Tắt Custom badges thì xóa list riêng và trở lại list site.

Meta chỉ lưu khóa có ghi đè: `trustBackground`, `trustText` khi khác Site default, và `badges` khi Custom badges bật. Resolve: lấy option site, rồi đè từng khóa có trong meta. Không copy cả option vào meta lúc bật công tắc.

### Khung Marine Block Enhancer

Human 2026-12-04: override học cách trình bày của Rank Math và đặt tên **Marine Block Enhancer**. Cùng ngày: đem nguyên setting sản phẩm trên editor vào khung này, tách tab theo vai trò. Màu khung là mint của theme, không dùng màu Rank Math.

Đem được phần setting **của một sản phẩm**. Hai panel sidebar gỡ khi Enhancer có đủ ô của chúng:

- Product page, `src/product-design/panel.tsx`, meta `_skvn_product_design`.
- Related products, `src/pdp-related/panel.tsx`, meta `_skvn_pdp_related`.

Không đem setting cả site vào meta box. Trang Product summary, trang Related products, và nhóm Product page trong Theme Design vẫn là nơi sửa mặc định. Meta box chỉ ghi đè sản phẩm đang mở. Meta không gộp: mỗi nhóm giữ khóa cũ. Trust mới dùng `_skvn_product_summary`.

Tab theo vai trò:

| Tab | Việc của tab | Khóa giữ nguyên |
|---|---|---|
| Layout | Columns, ratio, width, gap, title size, specifications | `_skvn_product_design` |
| Visibility | Các toggle show, kể cả trust, quote, contact. Style nút quote | `_skvn_product_design` |
| Trust | Màu nền, màu chữ, Custom badges | `_skvn_product_summary` |
| Related | Các ô panel Related products hiện có | `_skvn_pdp_related` |

Mỗi tab giữ công tắc override và nút Use site default của nhóm đó. Trust thêm một dòng: URL, autoplay và chữ nút sửa ở Product summary của cả site.

Vỏ: một `add_meta_box` trên `product`, tiêu đề Marine Block Enhancer, tab ngang, nhóm bên trong đóng mở. Classic và block editor cùng meta box. Nhãn tiếng Anh, text domain `marine-blocks`.

Màu chỉ trong khung `.marine-blocks-enhancer`. Nền tab và vùng nhấn dùng `skvn-mint-100`. Chữ và gạch tab đang chọn dùng `skvn-teal-600`, vì mint-100 quá nhạt để làm chữ. Không dùng xanh, đỏ, vàng của Rank Math. Không copy điểm SEO, focus keyword, preview tìm kiếm, checklist, banner nâng cấp, class `rank-math-*`.

### Quy tắc WordPress và Rank Math

Đo trên máy local 2026-12-04. WordPress `7.1.4` (`wp-includes/version.php`). Rank Math `1.0.270` (`seo-by-rank-math/rank-math.php`). Không copy file CSS hay class của Rank Math.

**WordPress vẽ cái hộp.** `add_meta_box()` context `normal` nằm cột chính. Tiêu đề, nút kéo lên xuống, nút đóng mở là chrome của `.postbox`. Callback chỉ in phần trong `.inside`. Không dựng thêm một `.postbox` bên trong.

**Block editor giữ hộp ở dưới.** `wp-admin/includes/post.php` khoảng dòng 2437: meta box có `__back_compat_meta_box` true thì không đưa vào danh sách meta box mà script block editor quản. `do_meta_boxes()` vẫn in hộp vào form phía dưới. Rank Math làm đúng vậy trong `includes/admin/metabox/class-metabox.php` `add_main_metabox()`: context `normal`, và khi Gutenberg thì `'__back_compat_meta_box' => true`. Enhancer phải truyền cờ đó khi màn hình đang là block editor. Không có cờ, hộp có thể bị tính là meta box của block editor chứ không phải hộp rộng dưới bài.

**Tab và nhóm là component của WordPress, không phải HTML tự chế.** Ảnh Rank Math có `components-tab-panel__tabs` và `components-panel__body`. Đó là `TabPanel` và `PanelBody` của `@wordpress/components`. PHP của Rank Math không vẽ tab. `render_main_metabox()` chỉ in nonce và một div trống `#rank-math-metabox-wrapper`. Script gắn vào div đó. CSS metabox của Rank Math khai báo dependency `wp-components`, và `#rank_math_metabox .inside` đặt `margin: 0; padding: 0`.

**Lưu vẫn là form của meta box.** Rank Math `save_post` kiểm nonce in trong callback. Ô input nằm trong form meta box thì block editor gửi kèm lúc lưu bài. Không cần REST riêng cho lượt này.

**Màu admin không có biến theme.** `wp-admin` không load `style.css` của theme, nên `--skvn-color-mint-100` và `--skvn-color-teal-600` không có sẵn. Trong admin ghi hex: nền `#ddfaf4`, chữ và gạch `#0d9488`. Hai hex này là giá trị của hai slug đó trong `theme.json`.

**Không lấy từ Rank Math.** Điểm, focus keyword, preview kết quả tìm, checklist, banner nâng cấp, icon `rm-icon`, file `assets/admin/css/metabox.css`, class `rank-math-*`. Bố cục nhãn rộng khoảng 200px rồi tới control, thấy trong CSS của họ ở cột `#postbox-container-2`, là kiểu hàng ngang của hộp rộng. Lượt Trust được dùng kiểu hàng đó cho select và cặp icon/text. Không copy cả file.

File `docs/artifacts/marine-block-enhancer-trust-reference.html` chỉ là nội dung và màu. Nó không phải API. Tab và nhóm đóng mở phải là `TabPanel` và `PanelBody`.

### Chỉ dẫn agent — vỏ meta box

Đọc mục trên trước khi sửa `product-summary.php` hoặc `enhancer-admin.css`. Không thêm tab Layout, Visibility, Related trong lượt này.

- `add_meta_box` id `marine-block-enhancer`, context `normal`. Trên block editor truyền `__back_compat_meta_box` true. Callback in nonce và một mount `#marine-blocks-enhancer`. Không in `<button role="tab">` và không dùng `<details>` làm nhóm.
- Script admin, chỉ màn `post.php` / `post-new.php` của `product`. Dependency `wp-element`, `wp-components`, `wp-i18n`. Một `TabPanel`, một tab `trust`, nhãn Trust. Trong tab một `PanelBody` title Trust signals, mở sẵn.
- Trong `PanelBody`: dòng gợi ý đã có, hai `SelectControl`, một `CheckboxControl` Custom badges, ba cặp ô icon và text. Các control ghi vào input có `name` để `save_post_product` hiện tại còn nhận. Không đổi khóa meta và không đổi sanitize.
- CSS handle phụ thuộc `wp-components`. Selector gốc `#marine-block-enhancer .inside`. Padding và margin của `.inside` về 0. Nền tab `#ddfaf4`. Tab đang chọn: chữ và gạch dưới `#0d9488`. Không viền hộp thứ hai quanh nội dung. Không dùng `var(--skvn-color-*)` trong file admin.
- Ô badge chỉ hiện khi Custom badges bật. Dùng state của `CheckboxControl`, không dùng attribute `hidden` và không dùng selector CSS `~` cho việc đó.

## Chưa làm

- Chưa đo computed style thumbnail trên trang đang chạy.
- Human 2026-12-04 tách cả plan này thành **1.4.5**. 1.4.0 không làm các mục này. 1.4.4 vẫn chưa gán. Chưa start.

## Nhật ký

- **2026-12-04.** Human gửi ảnh Whole Octopus và ảnh đã khoanh thumbnail, hai nút, hai ô trust. Yêu cầu một file planning, viết ngắn, chỉ phân tích. Bản này là lần ghi đầu.
- **2026-12-04.** Human: làm mục 3 trước; hỏi setting ba badge để Customizer hay plugin. Ghi memo trong mục “Chỗ đặt setting badge”. Chưa code.
- **2026-12-04.** Human chốt hướng C: đợt 1 mặc định site, đợt 2 mới override từng sản phẩm. Hỏi setting giao diện (màu, icon, text), giới hạn, responsive, editor hay setting plugin. Ghi trong “Đợt 1 — setting nào, để đâu”. Chưa code.
- **2026-12-04.** Human: màu phải có định nghĩa, trang không chọn thì dùng mặc định, một số trang thay được. Sửa mục đợt 1: nền và chữ là palette slug của cả hàng. Chưa code.
- **2026-12-04.** Human: hai nút sang tiếng Anh; setting URL; chữ dịch được sau. Ghi mục “Hai nút — chữ và URL”. Chưa code.
- **2026-12-04.** Human: thumbnail một dãy có mũi tên, hỏi có cần thêm thư viện JS không. Ghi mục “Thumbnail — một dãy, có mũi tên”. Không thêm thư viện. Chưa code.
- **2026-12-04.** Human hỏi ảnh sản phẩm có autoplay không. Không. WooCommerce 10.7.0 để `slideshow` false; source theme/plugin không bật lại.
- **2026-12-04.** Human: trang ecom thường có tự chạy, hỏi làm được không và plugin hay theme quản. Làm được, không thêm thư viện. Công tắc site trong plugin, mặc định tắt. Ghi trong mục thumbnail. Chưa code.
- **2026-12-04.** Human hỏi Woo ẩn setting tự chạy hay có setting public. Không có ô admin. Chỉ có filter `woocommerce_single_product_carousel_options`.
- **2026-12-04.** Human: các điểm đã chốt, viết plan chi tiết trong file này để agent khác làm. Thêm mục «Triển khai đợt 1». Chưa code.
- **2026-12-04.** Human hỏi setting override từng sản phẩm để đâu. Sidebar editor sản phẩm, panel Product page. Ghi trong mục «Không làm». Đợt 2 vẫn chưa code.
- **2026-12-04.** Human hỏi từng mục override làm thế nào. Màu trống thì lấy site. Badge là cả list. URL, autoplay và chữ nút không override. Ghi mục «Đợt 2 — từng mục override». Chưa code.
- **2026-12-04.** Human: override học Rank Math, tên Marine Block Enhancer. Ghi mục «Khung Marine Block Enhancer». Một tab Trust. Không copy SEO. Chưa code.
- **2026-12-04.** Human: đem nguyên setting sản phẩm qua Enhancer, tab theo vai trò, màu mint. Ghi lại mục khung. Setting cả site không chuyển vào meta box. Đợt 2 vẫn chưa code.
- **2026-12-04.** Human: tách ra để làm 1.4.5. Cả plan này là 1.4.5. Current vẫn 1.4.0. 1.4.4 không dùng. Chưa start.
- **2026-12-04.** Human: prompt chuyển giao. Ghi đè kiểu Rank Math làm trong 1.4.5. Các mục khác đem qua sau. Handoff `docs/workflows/prompts/agent-handoff-1.4.5-marine-block-enhancer.md`.
- **2026-12-04.** Human: chưa có mockup riêng, rồi hỏi cứ bắt chước Rank Math được không. Được cái vỏ: hộp rộng, tab ngang, nhóm đóng mở. Màu mint giữ. Không copy SEO, điểm, preview, checklist, class `rank-math-*`.
- **2026-12-04.** Human hỏi có gì để agent tham khảo. Thêm `docs/artifacts/marine-block-enhancer-trust-reference.html`. Handoff trỏ tới file đó.
- **2026-12-04.** Human: tìm quy tắc WordPress và Rank Math dùng lại được, ghi vào plan, sửa chỉ dẫn agent trong plan, không sửa handoff. Thêm mục «Quy tắc WordPress và Rank Math» và «Chỉ dẫn agent — vỏ meta box». Nguồn: WP 7.1.4 `post.php`, Rank Math 1.0.270 `class-metabox.php`.
- **2026-12-04.** Lưới trust theo số badge đã có trong source. Bước tiếp: vỏ meta box chuyển sang `TabPanel` và `PanelBody`, cờ `__back_compat_meta_box` khi block editor. Script `enhancer-admin.js`, không build npm.
- **2026-12-04.** Human: làm sẵn 4 tab, chỗ chưa làm ghi Under development, ghi pattern vào convention. Luật tại CONVENTION A4.5. Hộp này là Woo, không phải sidebar FSE. Layout, Visibility, Related chỉ hiện câu Under development.

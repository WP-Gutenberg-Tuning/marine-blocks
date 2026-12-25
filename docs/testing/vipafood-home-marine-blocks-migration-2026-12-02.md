# Vipafood Home — Marine Blocks sau khi đổi plugin

Ngày đo: **2026-12-02**. Phạm vi: ghi nhận trang đã render sau khi bật plugin `marine-blocks` trên onsite. Không sửa source, không chạy công cụ đổi tên bài, không build, không deploy.

Trang: [https://vipafood.com/home/](https://vipafood.com/home/) (post **143**).
Plugin trên site: `wp-content/plugins/marine-blocks/`. Plugin cũ `skvn-marine-blocks` không còn file bootstrap (HTTP 404 lúc 06:43 UTC).

Nhãn: **[OBSERVED]** = đọc từ HTML tải về lúc 2026-12-02, HTTP 200, 109.507 byte. **[INFERRED]** = khớp HTML và chỗ CSS/JS được đăng ký, chưa mở DevTools trên trình duyệt.

## 0. Kết luận

Bài Home vẫn là block tên cũ `skvn-marine/*`. Plugin mới vẽ được HTML của các block đó. Phần không sang là CSS và JS mà WordPress chỉ gắn vào tên block mới `marine-blocks/*`.

Carousel sản phẩm là ngoại lệ: CSS và JS của nó được gọi từ trong hàm render, nên trang có tải và có 3 sản phẩm. Hero slider, category grid và responsive spacer có HTML nhưng không có file style/script của chính block đó trên trang.

Ảnh category trống và nút hero không có link là dữ liệu đã lưu, không phải mất trong lúc đổi tên plugin.

## 1. Điều kiện

- Plugin **Marine Blocks** đã activate. Lỗi trước đó (06:40 UTC) là thiếu `compat/public-functions.php`; sau khi đưa thư mục `compat` lên, trang chủ trả 200.
- Công cụ `wp marine-blocks rename-blocks` chưa chạy. Nội dung bài không bị viết lại.
- Theme vẫn là `skvn-marine`. Class `skvn-*` trong theme giữ nguyên.

## 2. Những gì còn trên trang [OBSERVED]

Thứ tự trong `entry-content`:

1. Hero slider, 1 slide. Ảnh `Vinh-Phat-Food-Ocean-Blackfin-Barracuda-1-scaled.webp`. Hai dòng heading “Premium Vietnamese Seafood” và “Fresh, Sustainable, Export-Ready”. Nút “Request Custom Quote”.
2. Responsive spacer.
3. Why Choose Us: 4 card (Sustainability, Premium Quality, Global Compliance, Reliable Supply Chain), icon SVG từ theme `assets/images/why-choose/`.
4. Nhóm nền mint: heading “Featured Products”, rồi Product Category Grid 6 term: RED SNAPPER, YELLOW TAIL SCAD, GROUPER, BARRAMUNDI, ANCHOVY, BLACK POMFRET.
5. Heading “Featured Products” lần hai, rồi product carousel: Whole Octopus, Octopus Cut, Vannamei, mỗi card có nút Request quote.
6. Một group rỗng và một paragraph rỗng ở cuối nội dung bài.
7. Footer page render qua theme (`skvn-footer-page`). Không phải block plugin.

Class block trên HTML vẫn là tên cũ, ví dụ `wp-block-skvn-marine-slider`, `wp-block-skvn-marine-slide`, `wp-block-skvn-marine-card`, `wp-block-skvn-marine-responsive-spacer`, `wp-block-skvn-marine-product-category-grid`.

## 3. Asset plugin thực sự có trong HTML [OBSERVED]

Chỉ ba URL plugin:

- `https://vipafood.com/wp-content/plugins/marine-blocks/assets/css/product-card.css`
- `https://vipafood.com/wp-content/plugins/marine-blocks/build/collection-view.ts.css`
- `https://vipafood.com/wp-content/plugins/marine-blocks/build/collection-view.ts.js`

Không có `build/style-view.ts.css` (CSS slider), không có script view của slider, không có `build/style-index.ts.css` (CSS category grid), không có `assets/css/responsive-spacer.css`.

Theme `style.css` vẫn được tải. Trong theme, `.skvn-card` có rule. `.skvn-slider` và `.skvn-category-grid` không có trong `style.css` của theme; hai bộ đó nằm trong CSS plugin nêu trên.

Nút hover và font heading/body có CSS inline của plugin/theme (button hover, `--skvn-font-heading`, `--skvn-font-body`). Hai phần này có trên trang.

## 4. Vì sao một phần có da, một phần không [INFERRED]

WordPress chỉ enqueue style và view script khai báo trên đúng block type đang có trong bài. Bài còn tên `skvn-marine/*`. Bản đăng ký tên cũ dùng để render HTML, không mang theo style handle và view script của tên `marine-blocks/*`.

Carousel khác đường đó: render của product collection tự gọi CSS/JS card và `collection-view`. Vì vậy carousel có file và có sản phẩm, còn slider, category grid và spacer thì không.

Hệ quả nhìn thấy nếu mở trang không có cache che:

- Hero có chữ và ảnh trong DOM, thiếu CSS chiều cao và JS Swiper của slider.
- Lưới category có 6 tên và link, thiếu CSS grid của block.
- Spacer chỉ còn biến `--skvn-spacer-*` trên element, thiếu rule `height` trong `responsive-spacer.css`, nên khoảng co lại.
- Why Choose Us còn hình card vì class `.skvn-card` thuộc theme.

## 5. Không phải mất do đổi tên

- **Ảnh category.** Cả 6 term đều render placeholder “Hình sắp cập nhật”. Đó là trạng thái block khi term không có thumbnail dùng được. Đổi tên không sửa term meta `thumbnail_id`.
- **Nút hero.** Thẻ `<a class="wp-block-button__link">` của “Request Custom Quote” không có `href`. Nội dung nút đã lưu như vậy.
- **Footer, menu, font.** Thuộc theme và trang footer, không thuộc namespace block của plugin.

## 6. Cách kiểm lại nếu dựng trang mới

1. Mở `https://vipafood.com/home/` sau khi lưu bài bằng block `marine-blocks/*`.
2. View source. Block plugin trên trang phải là `wp-block-marine-blocks-*`, không còn `wp-block-skvn-marine-*` nếu bài đã được viết lại hoặc chèn mới.
3. Với một slider trên trang, phải có CSS `style-view` và script view của `marine-blocks`.
4. Với Product Category Grid, phải có CSS `style-index` của `marine-blocks`. Ảnh category chỉ hiện khi term có thumbnail.
5. Với responsive spacer, phải có `responsive-spacer.css` và element có chiều cao khác 0.
6. Carousel sản phẩm phải vẫn tải `collection-view.ts.css` và `collection-view.ts.js`.

Pass: mỗi block plugin trên trang có đúng file CSS/JS của tên `marine-blocks/*`, và HTML không phụ thuộc class `wp-block-skvn-marine-*` để có hình. Fail: HTML còn tên cũ mà stylesheet của block đó vắng, trong khi file đó tồn tại trong `wp-content/plugins/marine-blocks/`.

## 7. Follow-up sau rename nội dung (CSS class wrapper)

Khi bài đã dùng block `marine-blocks/*`, class wrapper trên frontend là `wp-block-marine-blocks-*`. Một số CSS plugin/theme vẫn chỉ nhắm `wp-block-skvn-marine-*` (alignfull, card grid). Ledger defect + hướng sửa + tham chiếu GeneratePress / WordPress core: [marine-blocks-migration-css-namespace-audit-2026-12-03.md](marine-blocks-migration-css-namespace-audit-2026-12-03.md).

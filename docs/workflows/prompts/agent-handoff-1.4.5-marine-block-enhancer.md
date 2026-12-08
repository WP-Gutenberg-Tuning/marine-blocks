# Handoff — 1.4.5 Marine Block Enhancer (ghi đè)

**Created:** 2026-12-04  
**Routing:** `CODE_NOW`. Human đã chốt milestone và cách làm. Không hỏi lại chỗ đặt, số version, hay có đem tab khác vào không.

Copy khối `text` dưới cho agent implement.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu

Lượt này của V1 / 1.4.5 chỉ làm setting ghi đè từng sản phẩm, trình bày kiểu Rank Math, tên Marine Block Enhancer.

Plan: .context/planning/117_VER_1_4_5_PDP_SUMMARY_AND_ENHANCER_PLANNING.md
Đọc mục «Thứ tự trong 1.4.5», «Đợt 2 — từng mục override», «Khung Marine Block Enhancer».
Không làm mục «Triển khai đợt 1».

Mở docs/artifacts/marine-block-enhancer-trust-reference.html trong trình duyệt trước khi sửa CSS admin. Đó là vỏ cần bám: hộp rộng, một tab Trust, nhóm mở, màu mint. Không copy SEO của Rank Math.

Current vẫn 1.4.0. Không bump metadata, không sửa MILESTONES acceptance thành PASS, không commit.

## Làm trong lượt này

Một meta box add_meta_box trên post type product, tiêu đề Marine Block Enhancer. Classic editor và block editor dùng cùng meta box (hiện dưới trình sửa, không nhét vào sidebar hẹp).

Một tab: Trust.

Trong tab:

- Màu nền và màu chữ. Lựa chọn đầu Site default, lưu chuỗi rỗng. Các lựa chọn còn lại là slug trong marine_blocks_pdp_related_action_color_slugs(), bỏ slug rỗng. Không ô hex.
- Custom badges. Tắt thì không lưu list riêng. Bật thì tối đa 3 cặp icon và text. Ô không có text thì bỏ. Icon cắt 16 ký tự, text cắt 80, cả hai sanitize_text_field.
- Một dòng tiếng Anh: quote URL, contact URL, autoplay và button labels are edited later for the whole site.

Ô màu trống nghĩa là dùng màu đang có trên trang (CSS hiện tại: nền skvn-sky-50, chữ skvn-blue-700). Không copy màu đó vào meta.
Custom badges tắt nghĩa là giữ ba câu đang hardcode trong skvn_marine_woocommerce_single_quote_cta().
Custom badges bật nghĩa là list sản phẩm thay cả ba câu đó. List rỗng thì không in hàng badge.

showTrust của panel Product page giữ nguyên. Tắt thì không in badge dù meta có list.

Meta key _skvn_product_summary. Không ghi vào _skvn_product_design. Không tạo option skvn_product_summary trong lượt này.

Đăng ký meta theo mẫu marine_blocks_register_product_design_meta() trong modules/product-design/product-design.php: type object, single, show_in_rest schema additionalProperties false, auth_callback edit_post, sanitize_callback. Nonce và capability edit_post khi lưu từ meta box.

Theme, trong skvn_marine_woocommerce_single_quote_cta(), đọc meta đã sanitize nếu hàm plugin tồn tại. Không có meta thì in đúng ba badge và không gắn biến màu. Có màu riêng thì gắn inline:

--skvn-product-trust-bg: var(--wp--preset--color--{slug})
--skvn-product-trust-text: var(--wp--preset--color--{slug})

Slug phải nằm trong allowlist trước khi in. Viền dùng color-mix 12% của màu chữ khi có biến chữ. Không có biến thì CSS cũ giữ nguyên.

## Vỏ, học Rank Math

Học cái khung: meta box có tiêu đề, tab ngang, nhóm bên trong đóng mở được.

Không copy SEO, điểm, focus keyword, preview Google, checklist, banner nâng cấp, HTML đã dán, class rank-math-*, icon Rank Math.

Màu chỉ trong .marine-blocks-enhancer. Nền tab và vùng nhấn: skvn-mint-100. Chữ và gạch tab đang chọn: skvn-teal-600. Nhãn admin tiếng Anh, text domain marine-blocks.

CSS admin enqueue riêng trên màn sửa product, handle riêng, filemtime. Không đưa vào bundle block.

## File được sửa

- wp-content/plugins/marine-blocks/marine-blocks.php — require module mới.
- wp-content/plugins/marine-blocks/modules/product-summary/product-summary.php — file mới. Meta, sanitize, meta box, resolve.
- CSS admin của khung, đặt trong plugin và enqueue từ module đó.
- wp-content/themes/skvn-marine/inc/woocommerce.php — in badge theo meta.
- wp-content/themes/skvn-marine/style.css — chỉ phần .skvn-product-trust dùng biến màu khi biến có mặt. Không sửa thumbnail.

## Không làm

- Không trang Product summary, không option site, không link Theme Design.
- Không đổi chữ hai nút, không setting URL, không autoplay, không thumbnail.
- Không gỡ và không sửa src/product-design/panel.tsx, src/pdp-related/panel.tsx.
- Không tab Layout, Visibility, Related. Các panel đó đem vào Enhancer ở lượt sau.
- Không Customizer, không generatepress, không Swiper, không Polylang.
- Không đổi archive.php, single.php, search.php.

## Xong khi

- Sản phẩm không mở Custom badges và không chọn màu: summary giống hiện tại, ba câu cũ, màu cũ.
- Bật Custom badges, xóa câu bảo hành, lưu: chỉ còn badge còn text. Tắt Custom badges, lưu: ba câu cũ trở lại.
- Chọn màu chữ khác Site default: chữ badge đổi, viền nhạt theo chữ đó. Đưa về Site default: màu CSS cũ.
- Show trust signals tắt: không còn hàng badge.
- Panel Product page và Related products vẫn ở sidebar.
- Không có request thư viện JS mới trên trang sản phẩm.

Cuối lượt không chạy npm build nếu không sửa file src của plugin. Nếu có sửa, chỉ ghi lệnh build để human chạy, không tự chạy.
```

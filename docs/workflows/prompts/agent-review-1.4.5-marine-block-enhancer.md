# Review — 1.4.5 Marine Block Enhancer, lượt Trust

**Ngày:** 2026-12-04  
**Đối tượng:** bản implement theo `docs/workflows/prompts/agent-handoff-1.4.5-marine-block-enhancer.md`.

Copy khối `text` dưới cho agent vừa nộp báo cáo.

```text
Bản báo cáo chưa được nhận là xong. Khung đúng hướng. Đường badge tùy chỉnh bị đứt, và ô nhập không hiện khi vừa bật. Hai chỗ đó đã được sửa trong source. Không revert. Việc còn lại là sửa lưới khi ít hơn 3 badge, rồi kiểm trên sản phẩm thật và gửi evidence.

## Giữ

Những phần này đúng handoff, không viết lại:

- Meta box add_meta_box, context normal, tiêu đề Marine Block Enhancer, một tab Trust, nhóm details.
- Meta _skvn_product_summary, schema additionalProperties false, auth edit_post, nonce trên save_post_product.
- Màu là select, Site default lưu rỗng, slug lấy từ marine_blocks_pdp_related_action_color_slugs(), không có ô hex.
- Custom badges tắt thì không ghi khóa badges. Bật thì tối đa 3, text trống thì bỏ, icon 16, text 80.
- Theme chỉ đổi badge khi showTrust bật. Không có khóa badges thì in ba câu cũ. Slug màu qua allowlist rồi mới in biến --skvn-product-trust-bg và --skvn-product-trust-text.
- style.css dùng biến đó, fallback sky-50 và blue-700, viền color-mix 12%. Không sửa thumbnail.
- CSS admin scoped .marine-blocks-enhancer, nền mint-100, chữ và gạch tab teal-600, có fallback hex. Không class Rank Math.
- Chưa đụng panel Product page, Related products, URL, chữ nút, autoplay, thumbnail, MILESTONES, version.

## Đã sửa, không revert

1. marine_blocks_sanitize_product_summary_meta() trước đây chỉ giữ badges khi còn customBadges. Meta đã lưu không có khóa đó, chỉ có badges. marine_blocks_get_product_summary() gọi lại sanitize, nên list bị bỏ và trang in lại ba câu cũ. List rỗng cũng không tới frontend. Điều kiện giờ là customBadges hoặc khóa badges đã có. Hàm marine_blocks_sanitize_product_summary_badges() tách riêng.

2. Ô badge có attribute hidden và không có script, nên bật Custom badges không thấy ô nhập cho đến khi tải lại. Checkbox và khối badge giờ là anh em trong .marine-blocks-enhancer__custom-row. CSS .marine-blocks-enhancer__custom:checked ~ .marine-blocks-enhancer__badges mới hiện ô. Không đưa attribute hidden trở lại. Không tách checkbox ra khỏi div đó, nếu không selector hết tác dụng.

## Phải làm

Lưới .skvn-product-trust vẫn là repeat(3, 1fr). Xóa một badge thì hàng còn một ô trống. Khi in 1 hoặc 2 badge, số cột phải bằng số badge. Ba badge vẫn ba cột. Dưới 600px vẫn một cột, rule hiện có giữ nguyên. Gắn --skvn-product-trust-count trên cùng div với hai biến màu. Không thêm setting.

Sau đó kiểm trên một sản phẩm thật, gửi lại kết quả từng dòng, không viết "đã xong" nếu thiếu dòng:

- Không bật Custom badges, không chọn màu: ba câu cũ, màu cũ.
- Bật Custom badges: ba ô hiện ngay, không cần tải lại.
- Xóa câu bảo hành, lưu, mở frontend: không còn câu đó, không còn ô trống.
- Tắt Custom badges, lưu: ba câu cũ trở lại.
- Chọn màu chữ khác Site default: chữ đổi, viền nhạt theo chữ. Trả về Site default: màu cũ.
- Show trust signals tắt: không còn hàng badge.
- Panel Product page và Related products vẫn ở sidebar.

Chạy và dán output:

php -l wp-content/plugins/marine-blocks/modules/product-summary/product-summary.php
php -l wp-content/themes/skvn-marine/inc/woocommerce.php

## Không làm

Không trang Product summary, không option site, không URL, không đổi chữ nút, không autoplay, không thumbnail, không tab Layout, Visibility, Related, không gỡ hai panel sidebar, không bump, không commit.
```

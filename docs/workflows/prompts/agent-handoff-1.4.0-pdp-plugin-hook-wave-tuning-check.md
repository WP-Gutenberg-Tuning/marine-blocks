# Handoff — PDP related sau Decision B: Wave Tuning có cần chuyển gì không?

> Prompt cho agent kiểm tra độc lập. Repo: `D:\Github\skvn-marine` (WSL: `/mnt/d/Github/skvn-marine`).
> Đọc trước: `.context/planning/121_VER_1_4_0_PDP_PLUGIN_HOOK_AND_HERO_FILL_3A_EXECUTION_PLAN.md`,
> `docs/ideations/pdp-related-theme-plugin-independence.md`,
> tension RESOLVED_ACTIVE 2026-11-15 trong `.context/TENSIONS_ACTIVE.md`.
> KHÔNG sửa code trong lượt này — chỉ điều tra và trả lời.

## 1. Bối cảnh

Project SKVN Marine đang ở milestone **V1 / 1.4.0 — Marine Blocks Migration**.
Plugin `marine-blocks` (trước là `skvn-marine-blocks`) là bộ block + settings
độc lập theme. Theme cũ là `skvn-marine` (child GeneratePress, classic Woo);
theme mới **`wave-tuning`** là FSE (Ipsum child, block templates) đang phát triển
song song trên nhánh `feature/marine-blocks-wave-tuning`.

Tính năng **PDP related products** (đổi card related Woo trên trang sản phẩm) trước
đây tách hai lớp:

- Plugin: option `skvn_pdp_related`, meta `_skvn_pdp_related`, panel Gutenberg +
  classic meta, presenter HTML/CSS card (`marine_blocks_render_product_card(..., 'related')`).
- Theme `skvn-marine` (`inc/pdp-related.php`): chuỗi hook WooCommerce swap loop —
  `woocommerce_output_related_products_args` (count/columns),
  `woocommerce_before/after_template_part` flag related.php,
  `wc_get_template_part` đổi `content-product` → adapter
  `inc/templates/related-product-card.php` (gọi presenter của plugin).
  Bug onsite 2026-11-15: cập nhật plugin mà không cập nhật theme → related vẫn native Woo (DP-11 / Pitfall 12).

## 2. Quyết định human 2026-12-22 (Decision B, plan 121)

Hook Woo + adapter template **chuyển vào plugin**:

- `wp-content/plugins/marine-blocks/modules/pdp-related-settings/pdp-related-hook.php` (mới) —
  7 hàm hook Woo, prefix `marine_blocks_pdp_related_*`, đăng ký qua
  `marine_blocks_pdp_related_register_hooks()`; require + gọi từ `pdp-related-settings.php`.
- `wp-content/plugins/marine-blocks/modules/pdp-related-settings/templates/related-product-card.php` (mới) — adapter template trong plugin (`__DIR__`, không `get_stylesheet_directory()`).
- Theme `skvn-marine/inc/pdp-related.php` + `inc/templates/related-product-card.php`
  giờ **fallback-only**: chỉ đăng ký hook khi
  `! function_exists( 'marine_blocks_pdp_related_register_hooks' )` (window compat
  plugin cũ). Đánh dấu xóa cùng `compat/` sau MB pass.

Kết quả chủ đích: plugin tự sở hữu toàn bộ runtime — chỉ cài plugin + Woo là đủ,
không phụ thuộc theme.

## 3. Câu hỏi cần trả lời

**Wave Tuning có cần chuyển/làm thêm phần PDP gì không để dùng được tính năng related?**

Kiểm chứng bằng quan sát source (mỗi mục ghi file:line làm bằng chứng):

1. `wp-content/themes/wave-tuning/` có code PDP related nào không?
   (grep `pdp-related`, `pdp_related`, `related` trong `functions.php`, `inc/`,
   templates, theme.json). Kết quả kỳ vọng khi viết handoff này: **không có**.
2. Sau Decision B, plugin hook có phụ thuộc gì của theme `skvn-marine` không?
   (grep `skvn_marine_` trong `pdp-related-hook.php`, trong
   `templates/related-product-card.php`, và trong `collection-render/cards.php`
   — presenter `marine_blocks_render_product_card`). Nếu còn chuỗi
   `skvn_marine_*` trên path runtime related thì ghi rõ — đó là dependency còn sót.
3. Adapter `related-product-card.php` trong plugin có gì theme-specific không
   (class CSS, `get_stylesheet_directory`, wrapper class…)? CSS card nằm đâu
   (plugin `assets/css/product-card.css` hay theme style)?
4. Trang sản phẩm của Wave Tuning: Woo render related qua template nào?
   FSE có thể render `woocommerce/single-product` bằng template block hoặc
   template PHP `single-product.php` — xác nhận hook `wc_get_template_part` +
   `woocommerce_before/after_template_part` có còn chạm được loop related khi
   trang sản phẩm render bằng block template (`woocommerce/single-product`) hay không.
   Đây là điểm nghi ngờ chính: nếu Wave Tuning dùng block template cho single
   product, swap template-part của Woo **có thể không chạy** như classic.
5. Panel bật tính năng (Gutenberg panel trên PDP + admin SKVN Marine → Related
   products) có register trong bối cảnh FSE theme không (đăng ký từ plugin, kỳ
   vọng không phụ thuộc theme — kiểm `enqueue_block_editor_assets` bootstrap).

## 4. Đầu ra mong muốn (format)

Trả lời theo từng mục 3.1–3.5, mỗi mục:

- Kết luận (Có / Không / Có nhưng… / Cần test runtime).
- Bằng chứng: file:line (quan sát, không suy luận).
- Nếu cần làm thêm: liệt kê chính xác việc + file, kèm lý do.
- Nếu chỉ cần test runtime: viết case kiểm vào mục này, không code.

Đặc biệt trả lời rõ câu điểm 4 (block template vs template-part swap) — đây là
cái có thể làm feature gãy trên Wave Tuning dù Decision B đã chuyển hook vào plugin.

## 5. Giới hạn

- KHÔNG sửa source. KHÔNG đổi MILESTONES/tension — chỉ điều tra, kết quả agent
  chính sẽ hợp nhất.
- KHÔNG tự đánh dấu PASS runtime — source mới của plan 121 chưa build, chưa
  onsite kiểm (runbook `docs/testing/hero-fill-transparent-and-pdp-plugin-hook-1.4.0.md`).
- KHÔNG sửa `themes/generatepress/**`.
- Ghi label quan định cho mọi nhận định không thấy trực tiếp trong repo.

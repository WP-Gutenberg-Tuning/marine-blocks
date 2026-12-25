# V1 / 1.4.0 — WP-A PDP related hook về plugin (Decision B) + WP-B Hero fill 3α

**Created:** 2026-12-22.
**Status: PASS theo human 2026-12-25.** Human xác nhận PDP hook đã xong, không lỗi; Hero fill chưa thấy lỗi onsite. Không đòi thêm evidence tool. Mock tests
PASS: `pdp-related-hook-plugin.test.php` 14, `pdp-related-hooks.test.php` 16 (fallback
theme), `hero-fill-transparent.test.php` 5. Runbook:
`docs/testing/hero-fill-transparent-and-pdp-plugin-hook-1.4.0.md`.
**Human chốt 2026-12-22:**
- **Decision 1 (PDP related): chọn B** — hook Woo + adapter template nằm plugin.
- **Decision 2 (Hero fill): chọn 3α + 4D.**

Authority: memo so sánh `docs/ideations/pdp-related-and-hero-fill-decision-memo-2026-12-22.md`;
ideation gốc `docs/ideations/pdp-related-theme-plugin-independence.md` và
`docs/ideations/promoted/slider/hero-slider-transparent-fill-1.4.x.md`.
Nhánh: làm trên `main`. Không bump metadata. Không đổi **MB-01–MB-09**.
Không đụng `themes/generatepress/**`.

---

## WP-A — PDP related: hook Woo chuyển vào plugin (Decision B)

### Hiện trạng (quan sát)

- Toàn bộ chuỗi hook nằm ở theme `wp-content/themes/skvn-marine/inc/pdp-related.php`
  (dòng 212–424): `wp_enqueue_scripts` enqueue card assets,
  `woocommerce_before/after_template_part` flag related.php,
  `woocommerce_output_related_products_args` (count/columns),
  `wc_get_template_part` swap `content-product` → adapter
  `inc/templates/related-product-card.php` (gọi
  `skvn_marine_related_shared_product_content`).
- Adapter chỉ là wrapper gọi presenter plugin
  `marine_blocks_render_product_card($product, ..., 'related')`.
- Plugin `modules/pdp-related-settings/pdp-related-settings.php` đã own
  option/meta/panel/classic meta nhưng **không có hook Woo nào** (chỉ init/meta box/admin/ajax/editor bootstrap).
- Theme `functions.php:20` require `inc/pdp-related.php`.

### Thiết kế

1. **File mới** `wp-content/plugins/marine-blocks/modules/pdp-related-settings/pdp-related-hook.php`:
   - Chuyển 7 hàm theme sang prefix `marine_blocks_pdp_related_*`:
     `enqueue_card_assets`, `mark_loop`, `unmark_loop`, `products_args`,
     `template_part`, `is_woo_default_content_product`, `shared_product_content`.
     Logic giữ nguyên 1:1 (loop flag global, gate `wc_get_loop_prop('name') === 'related'`,
     `WC_TEMPLATE_DEBUG_MODE`, path compare có realpath + suffix fallback,
     try/finally restore 5 loop actions, sanitize-on-read).
   - Global `skvn_marine_related_*` đổi tên `marine_blocks_pdp_related_*` (internal,
     không có consumer ngoài).
   - Getter gọi thẳng `marine_blocks_get_pdp_related()` (plugin resolve sẵn có), bỏ
     lớp delegate theme.
   - Hàm đăng ký: `marine_blocks_pdp_related_register_hooks()` — `add_action`/`add_filter`
     như theme hiện tại; được require + gọi từ `pdp-related-settings.php` (guard
     `class_exists('WooCommerce')` khi gọi từng filter là đủ — Woo filter chỉ có hiệu lực khi Woo active).
   - **Marker chống double-hook:** plugin định nghĩa hàm
     `marine_blocks_pdp_related_register_hooks()`; theme file fallback chỉ đăng ký khi
     hàm này **không tồn tại** (window compat theme cũ + plugin cũ — xem bước 3).
2. **Adapter template di chuyển:** `inc/templates/related-product-card.php` →
   `wp-content/plugins/marine-blocks/modules/pdp-related-settings/templates/related-product-card.php`.
   - `template_part` filter trả `__DIR__ . '/templates/related-product-card.php'`
     (thay `get_stylesheet_directory()`).
   - Bên adapter: gọi `marine_blocks_pdp_related_shared_product_content($product)`
     (tên mới).
3. **Theme gỡ source:**
   - `inc/pdp-related.php`: xóa toàn bộ phần hook + adapter helper (dòng 206–424);
     giữ defaults/sanitize/getter ở đầu file (vẫn dùng bởi plugin absent fallback và
     test hiện có) **nhưng đổi thành fallback-only**: đăng ký hook chỉ khi
     `! function_exists('marine_blocks_pdp_related_register_hooks')` — ghi comment
     "fallback khi plugin cũ; xóa sau MB pass".
   - Giữ `inc/templates/related-product-card.php` làm fallback cùng điều kiện — xóa
     file này cùng đợt dọn `compat/` sau MB pass; comment đánh dấu.
   - Cập nhật header docblock cả hai file (không chép nội dung cũ).
4. **Test:** mở rộng `tools/tests/pdp-related-hooks.test.php` (+ file mới
   `tools/tests/pdp-related-hook-plugin.test.php` nếu cần tách):
   - Mock WP/Woo: filter được register từ plugin (không từ theme); adapter path trả
     về trong plugin; các gate (is_product, is_active, template debug, path compare,
     loop name) vẫn PASS như bộ test theme cũ (chỉ đổi tên hàm/global).
   - Giữ nguyên bộ test theme cũ PASS ở chế độ fallback (plugin hàm không tồn tại).

### Acceptance WP-A

- [ ] Chỉ cài plugin + theme SKVN Marine: PDP product page với Override + Use SKVN
      related cards ON → hiện SKVN card (không native Woo) — MB-06 evidence.
- [ ] Theme fallback: tĩnh mock plugin-cũ (hàm không tồn tại) → theme hook vẫn swap (window compat).
- [ ] Shop page / upsells: không bị swap (chỉ related loop).
- [ ] `php -l` PASS mọi file; test mock PASS; human chạy build/lint.
- [ ] Onsite pilot: related card hiển thị đúng như trước migration (human visual).
- [ ] Inventory archive card plan 060 (cùng pattern presenter-plugin + adapter-theme):
      ghi kết luận vào plan — **không tự gộp** trừ khi human lệnh.

---

## WP-B — Hero `fill-transparent` chỉ khi không ảnh (3α)

### Hiện trạng (quan sát)

- PHP hero: `modules/slider-render/slider-render.php:690-703` — gắn
  `skvn-slide--fill-transparent` chỉ theo `fill_mode`, **không kiểm `$has_image`**.
- PHP step: `modules/step-slider-render/step-slider-render.php:583-594` — đúng:
  `if ($has_image) {...} elseif ('transparent') {...}`.
- TS dùng chung `src/slide/fill.ts` (`getSlideFillClassSuffix`) — được
  `slide/edit.tsx`, `slide/save.tsx`, `step-slide/edit.tsx`, `step-slide/save.tsx`,
  `step-slide/deprecated.tsx` import; hiện trả suffix `transparent` **không phân biệt hasImage**
  (fill.ts:68-69) → cả editor preview lẫn markup tạm chưa khớp PHP 3α.
- **4D đã thoả:** grep toàn plugin (`src/`, `build/`, `assets/css/`) **không còn `@import`
  nào** (kiểm 2026-12-22). Chỉ cần ghi evidence, không code.

### Thiết kế

1. **TS** `src/slide/fill.ts`:
   - Thêm `shouldApplyFillTransparent(mode, hasImage)` (export): `mode === 'transparent' && ! hasImage`.
   - Sửa `getSlideFillClassSuffix(attributes, preset)` để tự suy `hasImage` từ
     `backgroundImageId` (>0) hoặc legacy `backgroundImageUrl` (non-empty) và chỉ
     trả `skvn-slide--fill-transparent` khi `shouldApplyFillTransparent`.
   - Vì hàm dùng chung slide + step-slide, thay đổi này align TS về contract một
     nghĩa (khớp PHP step hiện có; hero PHP đổi ở bước 2). Step save/edit khi có ảnh
     sẽ ngừng gắn transparent class — đúng contract, editor preview khớp frontend.
2. **PHP** — helper chung theo DRY (tension 2026-11-18):
   - Thêm `marine_blocks_should_apply_fill_transparent( $mode, $has_image )` ở
     `modules/slider-render/slider-render.php` ngay cạnh
     `marine_blocks_normalize_slide_fill_mode()`.
   - Hero render (dòng ~690): gắn `skvn-slide--fill-transparent` chỉ khi helper trả
     true (mode transparent + không ảnh); `custom` giữ nguyên; **có ảnh + transparent
     → không class nào** → CSS default hero gradient giữ nền cho đến khi `<img>` decode (fix H1).
   - Step render: đổi điều kiện `elseif` sang gọi helper chung (không đổi behavior).
3. **Editor preview:** `slide/edit.tsx` nhận hiệu ứng qua `getSlideFillClassSuffix`
   đã sửa; kiểm preview hero có ảnh + transparent hiển thị gradient (khớp frontend).
4. **2B (optional, KHÔNG làm trong đợt này):** `fetchpriority="high"` cho ảnh slide
   đầu hiển thị. Human chưa chốt open question 3 — chỉ code khi human gõ thêm lệnh.
5. **Regression note (release):** content đã lưu `transparent` + có ảnh → sau deploy
   hiện gradient dưới ảnh. Ghi vào MILESTONES entry khi tick; QA hero pages có cấu
   hình đó (vipafood `/home/` là case kiểm chính).

### Acceptance WP-B

- [ ] Hero + có ảnh + attr transparent: HTML **không** chứa
      `skvn-slide--fill-transparent`; cold cache / throttle 3G: không hero trắng.
- [ ] Hero không ảnh + transparent: vẫn transparent (behavior cũ giữ).
- [ ] Step slide: markup + editor preview không regress (compare DOM trước/sau).
- [ ] Editor preview hero khớp PHP frontend cho mọi fill mode (default/custom/transparent ± ảnh).
- [ ] Không `@import` trong bundle (4D evidence — đã thoả, chỉ ghi).
- [ ] Test model mới (nếu thêm `tools/tests/hero-fill-transparent.test.*`) PASS; build/lint human.

---

## Trình tự thực hiện

1. Lưu plan này (đã xong khi tạo file); move tension 2026-11-15 (PDP) sang
   `TENSIONS_ACTIVE.md` `RESOLVED_ACTIVE` decision B; tension 2026-11-25 (hero) ghi
   decision 3α+4D (4D đã thoả — evidence grep); cập nhật MILESTONES §1.4.0 scope addition.
2. WP-B trước (ít rủi ro, độc lập) → build.
3. WP-A (chuyển hook, chạm theme) → php -l + test mock.
4. Ghi runbook test `docs/testing/` (hero cold-load + PDP onsite) cho human.
5. Human chạy build + lint:

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

6. Onsite human kiểm (runbook), agent thu evidence → tick acceptance.

## Files

| File | Hành động |
|---|---|
| `wp-content/plugins/marine-blocks/src/slide/fill.ts` | 3α TS helper + guard |
| `wp-content/plugins/marine-blocks/modules/slider-render/slider-render.php` | 3α PHP helper + hero render |
| `wp-content/plugins/marine-blocks/modules/step-slider-render/step-slider-render.php` | DRY — gọi helper chung |
| `wp-content/plugins/marine-blocks/modules/pdp-related-settings/pdp-related-hook.php` | MỚI — hooks Woo + shared content (từ theme) |
| `wp-content/plugins/marine-blocks/modules/pdp-related-settings/templates/related-product-card.php` | MỚI — adapter (từ theme) |
| `wp-content/plugins/marine-blocks/modules/pdp-related-settings/pdp-related-settings.php` | require + register hook |
| `wp-content/themes/skvn-marine/inc/pdp-related.php` | Gỡ hook, fallback guard |
| `wp-content/themes/skvn-marine/inc/templates/related-product-card.php` | Đánh dấu fallback (xóa sau MB pass) |
| `tools/tests/pdp-related-*.test.php` (+ mới) | Mock tests |
| `.context/TENSIONS_*.md`, `.context/MILESTONES.md`, runbook | Docs |

## Verification tổng

- Build + lint (human, lệnh trên) PASS.
- `tools/tests/pdp-related-*.test.php` + test fill model PASS.
- Onsite: hero cold-load không trắng (không dựa loading); step slider không regress;
  PDP related card hiện đúng như trước khi chuyển hook.
- Không regression: shop page, upsells, slider static, carousel.

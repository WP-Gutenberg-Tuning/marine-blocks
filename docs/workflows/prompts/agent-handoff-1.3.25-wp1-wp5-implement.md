# Prompt — Implement WP1–WP4 (1.3.25)

Ngày: **2026-11-24**. Planning WP1–WP5 đã khóa trong plan 092. Human copy khối `text` bên dưới = **CODE_NOW** WP1 → WP2 → WP3 → WP4.

WP5 không nằm trong lệnh này. WP6 đã có source, không làm lại.

```text
Bạn làm việc trong D:\Github\skvn-marine (repo source theme/plugin — không phải WP runtime root).

Current: V1 / 1.3.25 — Plugin convention gap.
Nhiệm vụ: CODE_NOW implement WP1, rồi WP2, rồi WP3, rồi WP4 theo plan 092. Không viết lại plan. Không hỏi lại “có implement không?”. Không làm WP5. Không đụng WP6. Không bump metadata. Không commit, không push, không zip/deploy. Không chạy npm run build / php -l. Không kết luận runtime PASS.

Plan source of truth:
.context/planning/archived/plugin/convention/092_VER_1_3_25_WP1_WP5_EXECUTION_PLAN.md

Chỉ mục gap (không thay 092):
.context/planning/archived/plugin/convention/084_VER_1_3_25_PLUGIN_CONVENTION_GAP_AUDIT.md

Đọc trước khi sửa file đầu tiên:
1. AGENTS.md — current, routing, command responsiveness. CODE_NOW vì human đã giao prompt này.
2. .context/GLOBAL.md (A2, A13), .context/MILESTONES.md §1.3.25, .context/TENSIONS_OPEN.md (scan), .context/modules/PLUGIN_SKVN_MARINE_BLOCKS.md [manual].
3. Plan 092 hết file. Số dòng trong 092 là baseline 2026-11-24: đối lại source trước khi sửa. Lệch dòng thì sửa theo selector, không chép số cũ.
4. .context/PITFALLS.md đúng entry DP-12 (WP1) và DP-06 [CORRECTED] (WP4). Không đọc hết pitfall. Không digest CONVENTION.md.
5. docs/standards/css-layout-safety-contract.md trước WP1 và WP2.
6. Convention: L0 (Chỉ mục + 0.1–0.5) cộng hàng của gói đang code. WP1/WP2: A9, A9.1, A9.3, A1–A3. WP3: A5.11, A5.10, A5.2. WP4: A3 enqueue. Không đọc hết CONVENTION.md.
7. Mẫu reset, chỉ đọc: wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css dòng reset alignfull. Không sửa file Step Slider.

Ghi khối "Đã đọc" khi giao từng gói. Một gói xong rồi mới gói sau. Không trộn hunk. Trần 5 file source mỗi gói, đúng list 092.

## Đã khóa — không chọn lại

- WP1 chỉ CSS. Không sửa modules/slider-render/slider-render.php. Giữ chuỗi alignfull cứng. Không thêm default contentWidth. Không đưa reset vào editor.css. Không body.skvn-full-width-canvas, không 100vw, không -50vw, không overflow-x để che bleed. Không đụng rule carousel overflow-x (~style.css collection) và không xóa @import Inter.
- WP2: assets/css/accordion.css và assets/css/card-chrome.css, handle riêng, filemtime, dependency rỗng. Nối handle, không gỡ skvn-marine-blocks-motion. Không import hai file CSS này từ src/index.ts. Không xóa rule theme style.css. Fallback token đúng bảng 092 §5.4. Giữ !important đã có trong đoạn copy grid, có comment, không thêm !important mới.
- WP3: helper selectControlValue. Fallback chỉ trên value của SelectControl. Không setAttributes khi render hoặc useEffect. Không thêm default trong block.json.
- WP4: heading-number frontend chuyển wp_enqueue_scripts + wp_add_inline_style, handle skvn-heading-number, dependency rỗng. Xóa echo style. Không sửa src/pdp-related/panel.tsx và src/product-design/panel.tsx — resolver đã ở src/shared/plugin-document-setting-panel.tsx.
- WP5: không làm (Tested up to, readme.txt, comment Swiper !important).
- WP6: không sửa button-hover CSS/PHP, contract CSS extension, inventory HMGP, plan 089/090.
- Metadata đã là 1.3.25. Không bump.
- UI plugin tiếng Anh. Không sửa themes/generatepress/**. Không global replace skvn.

## File được sửa

WP1 (4):
- wp-content/plugins/skvn-marine-blocks/src/slider/style.css
- wp-content/plugins/skvn-marine-blocks/src/collection/style.css
- wp-content/plugins/skvn-marine-blocks/src/feature-showcase/style.css
- wp-content/plugins/skvn-marine-blocks/src/product-category-grid/style.css

WP2 (3):
- wp-content/plugins/skvn-marine-blocks/assets/css/accordion.css (mới)
- wp-content/plugins/skvn-marine-blocks/assets/css/card-chrome.css (mới)
- wp-content/plugins/skvn-marine-blocks/skvn-marine-blocks.php

WP3 (đúng 5 file 092 §6.3):
- wp-content/plugins/skvn-marine-blocks/src/shared/select-value.ts (mới)
- wp-content/plugins/skvn-marine-blocks/src/accordion/edit.tsx
- wp-content/plugins/skvn-marine-blocks/src/card-grid/edit.tsx
- wp-content/plugins/skvn-marine-blocks/src/slider/edit.tsx
- wp-content/plugins/skvn-marine-blocks/src/collection/controls.tsx

WP4 (1):
- wp-content/plugins/skvn-marine-blocks/modules/core-control/features/post-heading-numbers.php

Docs, sau khi source WP1–WP4 xong, không trộn vào “commit” vì lượt này không commit:
- Tạo docs/testing/plugin-convention-gap-1.3.25.md theo 092 §9, case T-W1 đến T-W4. Status từng case: Chưa làm. URL trang để trống cho human điền.
- Sửa status plan 092: từng gói SOURCE DONE hoặc dừng ở gói nào, chưa runtime PASS. Không tick checkbox acceptance trong .context/MILESTONES.md.

## Dừng và hỏi human khi

- Selector plan 092 không còn khớp class thật trên wrapper (thiếu skvn-slider, skvn-collection, skvn-feature-showcase, hoặc skvn-category-grid).
- Cần file ngoài list gói đang làm.
- WP2: register_block_type ghi đè style_handles làm mất motion hoặc làm Accordion/Card kéo cả bundle skvn-marine-blocks-editor.
- WP4: muốn sửa resolver panel vì đoán package. Chỉ dừng nếu đã đọc shared resolver và thấy cả ba đường đều không còn trong source. Việc Console trên WP đích là của human, không phải lý do đổi code.
- Cần đổi save, class frontend, hoặc default JSON.

Không dừng để hỏi lại: giữ alignfull cứng, handle CSS riêng, không xóa theme, không thêm default contentWidth, không làm WP5, không đụng WP6.

## Xong lượt thì báo

- Gói nào source xong, file đã sửa.
- Checklist 092 §11: mục nào source đạt, mục nào chờ human.
- Chưa PASS T-W1–T-W4.
- Lệnh để human tự chạy, nguyên văn, agent không chạy:

source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;

WP2 thêm: sau build, zip hoặc thư mục plugin phải còn assets/css/accordion.css và assets/css/card-chrome.css.

Evidence human gửi lại: output build/lint; với T-W1 thì getComputedStyle marginLeft/width khi không có body.skvn-full-width-canvas; với T-W2 thì ảnh Accordion và Card Grid khi không load style.css theme SKVN; với T-W4 thì handle skvn-heading-number trên single post và kết quả Console ba đường PluginDocumentSettingPanel.
```

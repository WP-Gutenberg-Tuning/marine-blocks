# V1 / 1.4.0 — Đổi tên Marine Blocks — Plan thực thi

Created: **2026-12-01**.
Status: **MB-01–MB-09 PASS theo human 2026-12-22 ("Mb pass toàn bộ, tôi đã test").** R1–R3 source đã commit trên `feature/1.4.0-marine-blocks-migration`. R4 chưa mở. Chưa chạy công cụ nội dung trên site. Follow-up còn treo (không là carry mới, ghi lại để dọn): chạy R4 + rename tool trên site, xóa `compat/rename-blocks*` và file tạm sau khi site đã ổn. Human 2026-12-25 chốt `compat/` giữ đến 1.5.0 rồi xóa; PASS theo human là acceptance evidence, không đòi thêm evidence tool.
Current: **V1 / 1.4.0 — Marine Blocks Identity & Compatibility Migration** (IN PROGRESS; metadata 1.4.0; source vẫn `skvn-*`).
Nhánh làm việc đã có: `feature/1.4.0-marine-blocks-migration`. Mọi commit đổi tên nằm trên nhánh này. Không đổi tên trên `main`.

Authority: plan [047](047_VER_1_4_0_MARINE_BLOCKS_MIGRATION_PLANNING.md) là quyết định tên và luật replace. File này chỉ xếp thứ tự. Acceptance vẫn **MB-01–MB-09**. Plan [111](archived/plugin/layout/111_VER_1_4_0_GROUP_CANVAS_COLOR_EXECUTION_PLAN.md) chỉ được code sau khi **R1** của file này đã nằm trên nhánh. Đã loại bỏ 2026-12-03: không code Canvas Color.

Human 2026-12-01: lập plan đổi tên. Cách đã chốt từ 2026-11-04: replace theo nhóm inventory, không find-replace chữ `skvn` trên cả repo hoặc database. Theme giữ `skvn-marine`.

---

## 1. Mục tiêu

Đổi identity plugin sang Marine Blocks mà bài đã lưu, option và class của theme vẫn chạy. Không gộp CSS, option key và namespace block vào một lượt replace.

| Giữ nguyên trong 1.4.0 | Đổi ở R1 |
|---|---|
| Theme slug, prefix `skvn_marine_`, `theme.json`, class trong `style.css` của theme | Tên plugin, folder, file bootstrap, text domain, package |
| Chuỗi option/meta ở mục 4 | Hàm và hằng `skvn_marine_blocks_` / `SKVN_MARINE_BLOCKS_` trong plugin |
| Class `skvn-*` đã nằm trong HTML tĩnh hoặc CSS theme | Tên block trong `block.json`: `skvn-marine/*` → `marine-blocks/*` |
| Lịch sử milestone, tension, decision cũ | Pattern trong repo đang ghi `wp:skvn-marine/` |
| GeneratePress | Tooling zip/deploy trỏ folder mới |

Version làm việc giữ **1.4.0**. Không reset `0.0.1`. Không coi public launch.

---

## 2. Inventory lúc viết plan (2026-12-01)

Implementer đối lại bằng grep trước khi sửa. Số lệch thì ghi số mới, không chép số cũ.

**12 block** trong `src/*/block.json`: slider, slide, step-slider, step-slide, accordion, card-grid, card, feature-showcase, product-collection, post-collection, product-category-grid, responsive-spacer.

**Dynamic** — `render_callback` trong `skvn-marine-blocks.php`: slider, slide, step-slider, step-slide, feature-showcase, post-collection, product-collection, product-category-grid. HTML wrapper sinh lúc render. Comment `<!-- wp:skvn-marine/... -->` vẫn nằm trong bài.

**Static** — có `save.tsx`, không có `render_callback` ở bootstrap: accordion, card, card-grid, responsive-spacer. Class trong `save.tsx` nằm trong bài đã lưu.

**Theme gọi hàm plugin** (đổi cùng commit với hàm, không để theme gọi tên đã xóa):

- `inc/preloader.php` — `skvn_marine_blocks_get_preloader`
- `inc/typography.php` — `skvn_marine_blocks_get_typography`
- `inc/product-design.php` — `skvn_marine_blocks_get_product_design`
- `inc/pdp-related.php` — `skvn_marine_blocks_get_pdp_related`, `skvn_marine_blocks_pdp_related_is_active`, `skvn_marine_blocks_render_product_card`, `skvn_marine_blocks_enqueue_product_card_assets`
- `inc/woocommerce.php` — `skvn_marine_blocks_render_product_card`, `skvn_marine_blocks_enqueue_product_card_assets`
- `single.php` — `skvn_marine_blocks_get_sidebar_content`, `skvn_marine_blocks_get_post_toc`

**Pattern theme** có comment block: `patterns/why-choose-us.php`, `patterns/page-under-construction.php`, `patterns/b2b-seafood-feature-showcase.php`, `patterns/card-grid-test.php`.

**Tooling** hardcode folder: `tools/build-deploy-artifact.mjs`, `tools/package-plugin-zip.sh` (đối chiếu lúc R1), các test `tools/tests/*` require đường dẫn plugin.

---

## 3. Option và meta — không đổi chuỗi

Hằng PHP được đổi tên. **Giá trị chuỗi giữ nguyên**, vì WordPress lưu serialized và đếm độ dài. Không `UPDATE` SQL.

| Chuỗi giữ | Việc của hằng |
|---|---|
| `skvn_preloader` | Preloader |
| `skvn_image_upload_seo` | SEO upload |
| `skvn_marine_blocks_step_fill_presets` | Step fill presets |
| `skvn_typography` | Typography |
| `skvn_product_design` | Product design |
| `skvn_pdp_related` | PDP related option |
| `skvn_core_controls` | Core controls |
| `skvn_heading_number` | Heading number |
| `skvn_sidebar_content` | Sidebar blog |
| `skvn_footer_page_id` | Footer page. Theme `inc/footer.php` cũng đọc chuỗi này bằng hằng `SKVN_MARINE_FOOTER_PAGE_OPTION` — không đổi hằng theme |
| `skvn_footer_background_preset` | Footer background |
| `skvn_header_actions` | Header actions |

Meta giữ chuỗi: `_skvn_pdp_related`, `_skvn_product_design`, `_skvn_image_upload_seo_pending`, `_skvn_certifications`, `_skvn_moq`, `_skvn_lead_time`, `_skvn_spec_sheet_url`.

Ajax action (`wp_ajax_skvn_marine_*`) là tên request trong plugin, không phải option. Đổi đồng bộ PHP và JS trong R1. Không đụng chuỗi option ở trên.

---

## 4. Thứ tự

Mỗi mục một commit. Diff phải đọc được theo một nhóm. Không Ctrl+Shift+H cả repo.

### R0 — Plan

File này. Không sửa source.

### R1 — Identity source

Chỉ khi human nói implement.

1. `git mv` folder `wp-content/plugins/skvn-marine-blocks` → `wp-content/plugins/marine-blocks`, và `skvn-marine-blocks.php` → `marine-blocks.php`. Commit riêng, trước mọi replace chữ.
2. Trong folder plugin, replace có diff theo token, đúng thứ tự:
   - `skvn-marine-blocks` → `marine-blocks` (text domain, package, handle chữ đó)
   - `skvn_marine_blocks_` → `marine_blocks_`
   - `SKVN_MARINE_BLOCKS_` → `MARINE_BLOCKS_`
   - `"skvn-marine/` và `wp:skvn-marine/` → `marine-blocks/`
3. Cùng commit bước 2: sáu file theme ở mục 2, bốn pattern, tooling và test path. Không sửa `style.css` / `theme.json` của theme. Không đổi hàm `skvn_marine_` (không có `_blocks_`).
4. Header plugin: Plugin Name **Marine Blocks**. Menu top-level đổi nhãn hiển thị sang Marine Blocks. Không thêm option đổi tên menu.
5. Wrapper PHP: mỗi hàm public mà theme gọi (danh sách mục 2) giữ tên cũ gọi sang tên mới, có comment gỡ sau 1.4.0. Wrapper cho consumer deploy plugin trước theme. Hàm chỉ dùng nội bộ không cần wrapper.

**Cấm trong R1:** substring `skvn` đứng một mình; class CSS; chuỗi option/meta; `themes/generatepress/**`; lịch sử `.context/MILESTONES_HISTORY.md` và `TENSIONS_HISTORY.md`; rewrite bài trong database.

### R2 — Block cũ vẫn render

Đăng ký `marine-blocks/*` là tên chuẩn. Đăng ký thêm `skvn-marine/*` cùng `render_callback` cho tám block dynamic, để bài cũ không invalid trước khi chạy công cụ R3.

Bốn block static: đăng ký tên cũ trỏ cùng `save`/metadata để editor không báo unsupported. Không rewrite HTML trong R2.

Gỡ đăng ký tên cũ không nằm trong 1.4.0.

### R3 — Công cụ nội dung

Lệnh WP-CLI trong plugin, không chạy lúc activate.

- Chỉ đổi tên block `skvn-marine/<slug>` → `marine-blocks/<slug>` qua `parse_blocks` / `serialize_blocks`, kể cả block lồng nhau.
- Không sửa attribute, class, URL, option.
- Dry-run in số bài, số block, id bỏ qua. Lần chạy hai trên dữ liệu đã chuyển phải là 0.
- Không chạy production cho đến khi human chỉ site. Runbook `docs/testing/marine-blocks-migration-1-4-x.md` viết trước lần chạy đó, có URL thật. Không bịa URL trong plan.

### R4 — CSS, chỉ sau bảng owner

Không mở R4 trong cùng tuần với R1 nếu bảng chưa có.

| Loại class | 1.4.0 |
|---|---|
| Có trong `wp-content/themes/skvn-marine/style.css` | Giữ `skvn-` |
| `save.tsx` ghi vào bài (card, card-grid, accordion, spacer) | Giữ `skvn-` ở cả markup và CSS |
| Chỉ có trong CSS/JS plugin, không có trong bài và không có trong theme | Được đổi `marine-blocks-*` bằng một commit riêng, kèm diff danh sách selector |

Dynamic render được đổi class chỉ khi selector theme không phụ thuộc class đó. Nếu theme phụ thuộc, giữ class đến một commit cặp theme+plugin, vẫn không replace hàng loạt.

---

## 5. Ngoài scope

Không hút vào commit đổi tên:

- Plan 111 Canvas Color — sau R1, acceptance GCC-* riêng. Đã loại bỏ 2026-12-03: không code.
- PDP related adapter theme/plugin (tension OPEN 2026-11-15). Chưa chọn B hoặc C thì không chuyển hook Woo.
- Căn giữa page theo meta GeneratePress (tension OPEN 2026-11-25).
- Hero `fill-transparent` khi có ảnh (tension 1.4.x).
- Kho 1.4.x: Post Page, settings UX, slider start, inserter, heading thẻ Category Grid.
- Step Slider specificity `(0, 7, 0)` (tension 2026-12-01). Giữ nguyên lúc đổi tên file.

---

## 6. Kiểm

R1 xong chưa phải MB PASS. Human build và lint. Agent không tự `npm run build`.

Trước khi nhận R1: `git diff` không chứa `style.css` theme trừ khi một dòng không phải class `skvn-` bị lẫn; không chứa chuỗi option ở mục 3 trong vai trò giá trị mới; `grep` theme không còn lời gọi `skvn_marine_blocks_` ngoài các wrapper (wrapper nằm trong plugin).

MB-01 đến MB-09 giữ nguyên ở MILESTONES. R3 dry-run và pilot site là bằng chứng MB-05/MB-08, không phải hệ quả của R1.

---

## 7. Default nếu chưa nói thêm

R1 được code khi human nói implement trên nhánh `feature/1.4.0-marine-blocks-migration`.

R2 và R3 dùng mục 3 và mục 4 của file này: giữ chuỗi option, giữ class `skvn-` đã lưu, đăng ký song song tên block đến hết 1.4.0, công cụ nội dung không tự chạy lúc activate. Muốn đổi một default thì nói trước commit của phase đó.

---

## 8. Note trao đổi sau — folder `compat/` (2026-12-02)

- **Vai trò:** lớp compatibility tạm thời của migration, ba file:
  1. `compat/public-functions.php` — alias `skvn_marine_blocks_*` → `marine_blocks_*` cho consumer (theme SKVN, archive adapter) chưa gọi API mới. Guard `function_exists`, không deprecation notice (chạy frontend mỗi view).
  2. `compat/rename-blocks.php` — parse block tree, đổi `blockName` `skvn-marine/*` → `marine-blocks/*`; giữ nguyên attributes/class/URL/option.
  3. `compat/rename-blocks-command.php` — WP-CLI command dry-run/rename saved content (commit `9b6c181`), chỉ load khi `WP_CLI`.
- **Điều kiện remove:** theme consumer đã gọi hết `marine_blocks_*` VÀ toàn bộ saved content đã rename sang `marine-blocks/*` (sau MB pass). Header các file ghi điều kiện này.
- **Lỗi deploy đã gặp (AP-17, `.context/PITFALLS.md`):** gói rename thêm `require compat/` vào bootstrap (`marine-blocks.php:709,712`) nhưng không sửa `tools/build-deploy-artifact.mjs` → zip thiếu `compat/` → cài lên runtime fatal ngay khi activate. Đã fix packaging (copy + assert) + note trong pitfall; zip mới sau fix chưa đóng lại.
- **Bài học:** mỗi folder runtime mới khi thêm `require` phải vào packaging cùng task; verify bằng `unzip -l` + smoke load `wp eval` trước khi giao zip.

---

## 9. Nhật ký trao đổi — 2026-12-02

Ledger phiên làm việc migration; tra lại tại đây trước khi hỏi lại agent.

- **AP-17 ĐÃ ĐÓNG.** Zip `build/marine-blocks.zip` build 2026-12-02 16:45 (sau commit fix `646793f`), verified `unzip -l`: đủ 3 file `compat/` + `modules/`. Chưa có evidence bản zip lỗi từng được cài onsite.
- **Chính sách migration onsite — human chốt:** không chạy migration tự động, **dựng tay lại các block** trên onsite. Option/meta giữ nguyên chuỗi nên settings sống sót qua cài đè. R3 (WP-CLI rename) thành **optional per-site** — dùng dry-run làm công cụ inventory. Note này thay đổi kế hoạch gốc của R3 cho onsite hiện tại.
- **Lỗi WP-CLI onsite:** host cPanel thiếu extension `iconv` (fatal trong Symfony polyfill của WP-CLI toolkit) → đường 1 (bật iconv) bị bỏ, chọn **đường 2: admin tool không cần WP-CLI**.
- **SOURCE MỚI 2026-12-02 — admin rename tool:** `compat/rename-blocks-admin.php` — trang **Tools → Marine Blocks Rename Blocks** (capability `manage_options` + nonce, nút Dry run / Execute confirm, bảng Post ID + số block đổi, dùng lại `marine_blocks_rename_block_tree`). Require trong `marine-blocks.php:711-713` guard `is_admin()`. PHP lint PASS cả hai file; **không cần npm build** (thuần PHP). File tạm — xóa cùng `compat/` sau MB pass.
- **Quy tắc đã nhắc human:** chỉ MỘT plugin active (`marine-blocks`); cài song song `skvn-marine-blocks` + `marine-blocks` gây duplicate registration/menu/option — plan cấm tường minh.
- **Trạng thái khi đóng phiên:**
  - R1: source xong, trên nhánh `feature/1.4.0-marine-blocks-migration`.
  - R2 (đăng ký song song tên block cũ): **chưa code** — việc tiếp theo được đề xuất.
  - R3: tool có (CLI + admin), **chưa chạy trên site nào**; dry-run đầu tiên pending; evidence về sau.
  - R4 (CSS class): chưa mở, chờ bảng owner.
  - **2026-12-03 — Bugbot CSS/pattern/rename:** ledger `docs/testing/marine-blocks-migration-css-namespace-audit-2026-12-03.md` (BB-01–BB-05). Mẫu selector đôi: `assets/css/responsive-spacer.css`. Pattern slug trust-strip: theme slug vẫn `skvn-marine/trust-strip`, không `marine-blocks/trust-strip`. Human chọn BB-05B → implement plan [114](114_VER_1_4_0_MARINE_BLOCKS_BUGBOT_REMEDIATION_EXECUTION_PLAN.md), handoff `docs/workflows/prompts/agent-handoff-1.4.0-marine-blocks-bugbot-remediation.md`.
  - MB-01–MB-09: chưa mục nào PASS. **Cập nhật 2026-12-22 — human xác nhận "Mb pass toàn bộ, tôi đã test" → MB-01–MB-09 PASS theo human.** R4 và rename tool trên site chưa chạy/không có evidence số; các mục này không mở lại trạng thái PASS, còn treo là follow-up dọn dẹp (R4 + tool trên site + xóa `compat/`) khi human yêu cầu. Human 2026-12-25 chốt `compat/` giữ đến 1.5.0 rồi xóa; PASS theo human là acceptance evidence.
- **Quy trình đã giao human (onsite):** backup DB → Dry run (ghi số) → Execute → Dry run lần 2 phải = 0 → gửi kết quả để ghi evidence.
- **Evidence Dry run onsite lần 1 (2026-12-02, admin tool):** còn **3 bài / 19 block** `skvn-marine/*` — post ID 221 (10 block), 567 (4), 877 (5); skipped 0. Con số này vừa là inventory cho chính sách dựng tay, vừa là baseline trước Execute. Execute + dry-run lần 2 (=0) chưa chạy.
- **2026-12-11 — nhãn inserter:** human sửa tay `build/*/block.json`, chiều cùng ngày chốt ba category Marine Slider / Marine Collection / Marine Layout. Spec ở plan [119](119_VER_1_4_0_INSERTER_BLOCK_TITLES_EXECUTION_PLAN.md) mục 7. Không gộp vào R1–R4.

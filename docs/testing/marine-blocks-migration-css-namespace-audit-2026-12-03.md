# Marine Blocks migration — Bugbot audit CSS / pattern / rename (2026-12-03)

Ngày: **2026-12-03**. Nguồn: review Bugbot trên nhánh `feature/1.4.0-marine-blocks-migration` (so với `main`). Phạm vi: defect kỹ thuật cần sửa source hoặc ghi nợ có chủ đích — **chưa** nghiệm thu runtime.

Liên quan: plan [.context/planning/112_VER_1_4_0_MARINE_BLOCKS_RENAME_EXECUTION_PLAN.md](../../.context/planning/112_VER_1_4_0_MARINE_BLOCKS_RENAME_EXECUTION_PLAN.md), onsite ledger [vipafood-home-marine-blocks-migration-2026-12-02.md](vipafood-home-marine-blocks-migration-2026-12-02.md), layout contract [docs/standards/css-layout-safety-contract.md](../standards/css-layout-safety-contract.md).

---

## Tóm tắt

Sau R1, block đăng ký `marine-blocks/*` → WordPress bọc frontend class `wp-block-marine-blocks-{slug}`. Nhiều CSS plugin và theme vẫn chỉ nhắm `wp-block-skvn-marine-*`. Một pattern theme tham chiếu slug pattern không tồn tại. Công cụ rename chỉ quét `posts.post_content`. Preload step-slider chỉ nhận tên block mới.

**Mẫu đúng trong repo (tham chiếu nội bộ):** `wp-content/plugins/marine-blocks/assets/css/responsive-spacer.css` — comment + selector đôi namespace.

---

## BB-01 — Alignfull / width: CSS chỉ legacy block class

| | |
|---|---|
| **Mức** | High |
| **Vị trí** | `wp-content/plugins/marine-blocks/src/step-slider/style.css` (~L14); cùng kiểu trong `src/slider/style.css`, `src/collection/style.css`, `src/feature-showcase/style.css`, `src/product-category-grid/style.css` và bản build `build/style-*.css` sau `npm run build` |
| **Triệu chứng** | Block `marine-blocks/step-slider` (và slider, collection, v.v.) có `alignfull` vẫn bị margin/width GeneratePress; full-bleed sai trên trang không có canvas SKVN |
| **Nguyên nhân** | Selector dạng `.entry-content .wp-block-skvn-marine-step-slider...` không khớp wrapper mới `.wp-block-marine-blocks-step-slider` |

### Cách giải quyết (đề xuất)

1. Mỗi rule gắn `wp-block-skvn-marine-*`, thêm cặp selector `.wp-block-marine-blocks-*` cùng phần còn lại của selector (giữ class scoped `skvn-*` / `alignfull` như hiện tại).
2. Sao chép mẫu từ `assets/css/responsive-spacer.css` (comment “both namespaces”).
3. Sửa trong `src/**/*.css` rồi `npm run build` trong `wp-content/plugins/marine-blocks/`; không chỉ sửa `build/` tay.
4. Kiểm tra trên trang **không** có `body.skvn-full-width-canvas`: step-slider/slider alignfull không tràn ngang (scrollbar dọc bật).

### Tham khảo bên ngoài / chuẩn dự án

| Nguồn | Dùng để |
|---|---|
| **WordPress Block Editor** — [Block registration (block name)](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-registration/#block-name) | Namespace `marine-blocks/foo` → class wrapper `wp-block-marine-blocks-foo` (dấu `/` thành `-`) |
| **GeneratePress** (parent theme, **không sửa** `themes/generatepress/`) | Rule `.alignfull` với margin âm / `calc(100% + …)` là lý do cần neutralize trong **plugin** |
| `docs/decisions/canvas-alignment-and-generatepress-exit.md` | Owner canvas theme vs width block plugin (A13 / DP-12) |
| `docs/standards/css-layout-safety-contract.md` | Specificity tối thiểu `(0,3,1)`, `width: 100%` thay vì `100vw` |

### Acceptance BB-01

- [ ] DevTools: element có class `wp-block-marine-blocks-step-slider` nhận rule margin `0` / `width: 100%` khi có `alignfull`
- [ ] `getBoundingClientRect().width` ≈ width `.entry-content` (có scrollbar dọc)

---

## BB-02 — Card grid: `card-chrome` và theme thiếu class wrapper mới

| | |
|---|---|
| **Mức** | High |
| **Vị trí** | `wp-content/plugins/marine-blocks/assets/css/card-chrome.css` (~L27–41); `wp-content/themes/skvn-marine/style.css` (~L1781–1791) |
| **Triệu chứng** | `marine-blocks/card` trong `.skvn-card-grid` không `height: 100%` / `flex: unset`; lưới card lệch chiều cao hoặc flex của Columns tranh grid |
| **Nguyên nhân** | Child selector chỉ `.wp-block-skvn-marine-card` |

### Cách giải quyết (đề xuất)

1. Plugin `card-chrome.css`: thêm `.wp-block-marine-blocks-card` song song mọi chỗ có `.wp-block-skvn-marine-card` trong `.skvn-card-grid`.
2. Theme `style.css`: cùng bổ sung (theme own layout surface card grid marketing).
3. Pattern đã chèn `marine-blocks/card` (ví dụ `patterns/card-grid-test.php`) — kiểm tra sau build.

### Tham khảo bên ngoài / chuẩn dự án

| Nguồn | Dùng để |
|---|---|
| WordPress (block class naming) | Như BB-01 |
| **Core block Columns** (`wp-block-columns` / `wp-block-column`) | Flex mặc định của column có thể đè card nếu không reset `flex` trên wrapper block con — xem computed style khi FAIL |
| Nội bộ: `responsive-spacer.css` | Pattern selector đôi namespace |

### Acceptance BB-02

- [ ] Pattern card grid 3 cột: các card cùng hàng có chiều cao đồng đều với nội dung ngắn/dài khác nhau
- [ ] HTML dùng `wp-block-marine-blocks-card`

---

## BB-03 — Pattern slug `trust-strip` sai trong under-construction

| | |
|---|---|
| **Mức** | Medium |
| **Vị trí** | `wp-content/themes/skvn-marine/patterns/page-under-construction.php` L87 |
| **Triệu chứng** | Chèn pattern “Under construction” → block Pattern trống / “Pattern không tìm thấy”; trust strip không render |
| **Nguyên nhân** | Comment `<!-- wp:pattern {"slug":"marine-blocks/trust-strip"} /-->` nhưng file pattern khai báo `Slug: skvn-marine/trust-strip` trong `patterns/trust-strip.php` L4 |

### Cách giải quyết (đề xuất)

1. **Conservative (khuyến nghị ngắn hạn):** đổi L87 thành `skvn-marine/trust-strip` — khớp `patterns/homepage-test.php` L43 và header `trust-strip.php`.
2. **Không** đổi slug pattern sang `marine-blocks/trust-strip` trong R1 trừ khi human chốt đổi slug **toàn theme** (pattern slug thuộc theme `skvn-marine`, không phải namespace block plugin — xem plan 112 mục 1).

### Tham khảo bên ngoài / chuẩn dự án

| Nguồn | Dùng để |
|---|---|
| **WordPress Patterns** — [Registering patterns](https://developer.wordpress.org/themes/features/block-patterns/#registering-block-patterns) | Slug pattern = `{text-domain}/{slug}` trong header PHP pattern theme |
| Plan 112 | Giữ theme identity `skvn-marine`; chỉ comment block `wp:marine-blocks/...` đổi trong R1, không tự suy pattern slug đổi theo plugin |

### Acceptance BB-03

- [ ] Site Editor / inserter: pattern under-construction hiển thị trust strip đủ 3 item
- [ ] Không warning pattern missing trong editor

---

## BB-04 — Preload step-slider view script chỉ `has_block` tên mới

| | |
|---|--- |
| **Mức** | Low (perf, không functional nếu enqueue render vẫn chạy) |
| **Vị trí** | `wp-content/plugins/marine-blocks/marine-blocks.php` ~L658 (`marine_blocks_preload_step_slider_view`) |
| **Triệu chứng** | Trang còn `skvn-marine/step-slider` trong post content không được preload `<link rel="preload">` cho view script |
| **Nguyên nhân** | Chỉ `has_block( 'marine-blocks/step-slider', $post )` |

### Cách giải quyết (đề xuất)

1. Điều kiện OR: `has_block( 'marine-blocks/step-slider', $post ) || has_block( 'skvn-marine/step-slider', $post )` trong giai đoạn compat (đến khi nội dung hết tên cũ).
2. Khi R2 đăng ký alias block cũ vẫn enqueue cùng handle, preload nên mirror logic enqueue (grep `step-slider` trong `marine-blocks.php`).

### Tham khảo bên ngoài / chuẩn dự án

| Nguồn | Dùng để |
|---|---|
| [has_block()](https://developer.wordpress.org/reference/functions/has_block/) | Tham số là block name trong serialized content, không phải CSS class |
| Nội bộ: plan 112 R2 | Đăng ký song song tên block cũ — preload phải nhất quán với enqueue |

### Acceptance BB-04

- [ ] View source: trang chỉ có `<!-- wp:skvn-marine/step-slider` vẫn có preload handle view (nếu handle registered)

---

## BB-05 — Rename tool không quét widget block / options

| | |
|---|---|
| **Mức** | Low (data drift; có thể render qua alias PHP nếu R2 có) |
| **Vị trí** | `wp-content/plugins/marine-blocks/compat/rename-blocks-command.php`, `compat/rename-blocks-admin.php` — SQL chỉ `{$wpdb->posts}` `post_content` |
| **Triệu chứng** | Sidebar/widget area vẫn chứa `<!-- wp:skvn-marine/...` sau Execute rename trên bài viết |
| **Nguyên nhân** | Block-based widgets lưu markup trong option (không phải bảng `posts`) |

### Cách giải quyết (đề xuất)

**Chọn một (cần human cho scope R3):**

| Phương án | Việc làm | Trade-off |
|---|---|---|
| **A — Ghi nợ + runbook** | Document: sau rename bài, kiểm tay widget **Appearance → Widgets** / Site Editor template parts; dựng lại block hoặc chạy SQL tùy chỉnh (không khuyến nghị SQL tay) | Ít code; onsite manual |
| **B — Mở rộng tool** | Walk `wp_options` cho `widget_block` (và tương tự nếu có), parse JSON/widget instance, gọi lại `marine_blocks_rename_block_tree` | Đúng data model WP; cần test kỹ serialized |

**Human 2026-12-03: chọn B.** Execution plan: [.context/planning/114_VER_1_4_0_MARINE_BLOCKS_BUGBOT_REMEDIATION_EXECUTION_PLAN.md](../../.context/planning/114_VER_1_4_0_MARINE_BLOCKS_BUGBOT_REMEDIATION_EXECUTION_PLAN.md). Handoff: [agent-handoff-1.4.0-marine-blocks-bugbot-remediation.md](../workflows/prompts/agent-handoff-1.4.0-marine-blocks-bugbot-remediation.md).

Baseline inventory: chính sách onsite 2026-12-02 (plan 112 §9) — **dựng tay block**, rename tool optional; BB-05B bổ sung widget khi site dùng block widgets.

### Tham khảo bên ngoài / chuẩn ngoài repo

| Nguồn | Dùng để |
|---|---|
| **WordPress 5.8+ Block widgets** — [Block-based widgets](https://developer.wordpress.org/block-editor/how-to-guides/widgets/block-based-widgets/) | Markup block nằm trong widget instance, option `widget_block` |
| **WordPress `wp_options`** | Không có API “rename all blocks everywhere”; tool custom phải liệt kê option keys |
| **WP-CLI** `wp widget list` / `wp option get widget_block` | Inventory thủ công trước khi code phương án B |

### Acceptance BB-05

- [ ] Dry-run báo cả posts lẫn widget (nếu B) HOẶC checklist onsite A: không còn `skvn-marine/` trong widget sau migration

---

## Thứ tự sửa đề xuất (implementation)

1. **BB-01 + BB-02** — CSS đôi namespace + build plugin; patch theme `style.css` card grid.
2. **BB-03** — một dòng pattern slug (quick win).
3. **BB-04** — một điều kiện PHP preload.
4. **BB-05** — quyết định A vs B (human); không chặn MB-01 nếu chọn A và onsite không dùng block widgets.

---

## Lệnh human sau khi sửa CSS plugin

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Onsite: các bước §6 trong [vipafood-home-marine-blocks-migration-2026-12-02.md](vipafood-home-marine-blocks-migration-2026-12-02.md) + acceptance BB-01/02 ở trên.

---

## Trạng thái

| ID | Trạng thái |
|---|---|
| BB-01 | Đã có source (2026-12-03, dual namespace trong `src/**/*.css` + `editor.css`; chờ `npm run build` + DevTools kiểm chứng) |
| BB-02 | Đã có source (2026-12-03, `card-chrome.css` + theme `style.css`; chờ build + smoke card grid) |
| BB-03 | Đã có source (2026-12-03, pattern slug `skvn-marine/trust-strip`; chờ kiểm inserter onsite) |
| BB-04 | Đã có source (2026-12-03, preload OR legacy block name; chờ view-source kiểm chứng) |
| BB-05 | Đã có source — **B**. Human 2026-12-03: không test chi tiết (ít trang cài plugin). Không dry-run/Execute widget trong đợt này. |

Milestone: **V1 / 1.4.0** — không coi PASS MB-* chỉ vì document này.
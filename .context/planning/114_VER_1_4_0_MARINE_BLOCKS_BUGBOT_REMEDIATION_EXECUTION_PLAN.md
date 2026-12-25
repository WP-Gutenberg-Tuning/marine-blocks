# V1 / 1.4.0 — Bugbot remediation (BB-01–BB-05) — Execution plan

Created: **2026-12-03**.  
Status: **PLANNED — chờ agent implement.**  
Human: chọn **BB-05 phương án B** (mở rộng công cụ rename sang option/widget).  
Authority: ledger [docs/testing/marine-blocks-migration-css-namespace-audit-2026-12-03.md](../../docs/testing/marine-blocks-migration-css-namespace-audit-2026-12-03.md).  
Nhánh: `feature/1.4.0-marine-blocks-migration`. Không bump metadata. Không chạy Execute trên production trừ lệnh human.

Handoff prompt (copy cho agent implement): [docs/workflows/prompts/agent-handoff-1.4.0-marine-blocks-bugbot-remediation.md](../../docs/workflows/prompts/agent-handoff-1.4.0-marine-blocks-bugbot-remediation.md).

---

## 1. Mục tiêu

Sửa năm finding Bugbot (2026-12-03) đủ để:

1. Block `marine-blocks/*` nhận CSS layout/alignfull và card-grid giống legacy wrapper class.
2. Pattern under-construction resolve đúng trust-strip.
3. Preload step-slider hoạt động trong cửa sổ compat tên block cũ.
4. Dry-run / Execute rename quét thêm **widget block** (và surface option được allowlist), không chỉ `posts.post_content`.

Reviewer (agent/m human sau implement) dùng **mục 8** làm gate; không coi PASS MB-* chỉ vì merge code.

---

## 2. Phạm vi file

### Được sửa

| Phase | File |
|---|---|
| P1 CSS | `wp-content/plugins/marine-blocks/src/**/style.css` (slider, step-slider, collection, feature-showcase, product-category-grid), `assets/css/card-chrome.css` |
| P1 theme | `wp-content/themes/skvn-marine/style.css` (chỉ rule `.skvn-card-grid > .wp-block-*-card`) |
| P1 pattern | `wp-content/themes/skvn-marine/patterns/page-under-construction.php` |
| P2 preload | `wp-content/plugins/marine-blocks/marine-blocks.php` |
| P3 rename | `compat/rename-blocks.php`, `compat/rename-blocks-command.php`, `compat/rename-blocks-admin.php` |
| Tests | `tools/tests/marine-blocks-rename-*.test.php` (mới hoặc mở rộng) |
| Docs | Cập nhật trạng thái BB-* trong `docs/testing/marine-blocks-migration-css-namespace-audit-2026-12-03.md` |

### Cấm

- `wp-content/themes/generatepress/**`
- Global find-replace `skvn` trong DB hoặc repo
- Đổi slug pattern `trust-strip` sang `marine-blocks/*` (theme identity vẫn `skvn-marine`)
- Xóa `compat/` hoặc đổi chuỗi option (plan 112 mục 3)

### Build

Sau P1: human chạy `npm run build` trong `wp-content/plugins/marine-blocks/` (agent output lệnh, không bắt buộc agent chạy qua tool).

---

## 3. P1 — BB-01 & BB-02 (CSS dual namespace)

### 3.1 Quy tắc implement

**Mẫu bắt buộc:** `wp-content/plugins/marine-blocks/assets/css/responsive-spacer.css` — comment + mỗi selector có cả:

- `.wp-block-marine-blocks-{slug}`
- `.wp-block-skvn-marine-{slug}`

Không xóa legacy selector cho đến khi MB pass và human quyết bỏ compat class trên wrapper.

### 3.2 BB-01 — Danh sách file (grep trước khi sửa)

Chạy (implementer):

```bash
rg 'wp-block-skvn-marine' wp-content/plugins/marine-blocks/src wp-content/plugins/marine-blocks/assets/css --glob '*.css'
```

Ít nhất:

- `src/step-slider/style.css` (~L14 alignfull neutralize)
- `src/slider/style.css`
- `src/collection/style.css`
- `src/feature-showcase/style.css`
- `src/product-category-grid/style.css`

`src/step-slider/editor.css` / `build/*`: sửa **source** `src/` trước; rebuild tạo `build/`.

**Rationale layout:** `docs/standards/css-layout-safety-contract.md` — plugin own `width:100%; margin:0` cho `.alignfull`, specificity ≥ GeneratePress `(0,3,1)`. **Không** sửa GeneratePress parent.

**Tham khảo ngoài:** [Block registration — block name](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-registration/#block-name) (`marine-blocks/foo` → class `wp-block-marine-blocks-foo`).

### 3.3 BB-02 — Card chrome

- `assets/css/card-chrome.css`: mọi `.wp-block-skvn-marine-card` trong `.skvn-card-grid` → thêm `.wp-block-marine-blocks-card`.
- `themes/skvn-marine/style.css` ~L1781–1791: tương tự.

**Tham khảo ngoài (kiểm visual):** Core Columns flex trên `.wp-block-column` — khi FAIL, xem computed `flex` trên wrapper card.

### 3.4 Acceptance P1

- [ ] `rg` không còn rule **chỉ** legacy mà thiếu cặp marine trong các file P1 (trừ comment/docs).
- [ ] Build plugin xong; `build/style-*.css` chứa selector mới.
- [ ] Smoke: HTML có `wp-block-marine-blocks-step-slider.alignfull` nhận rule margin/width (local DevTools hoặc human).

---

## 4. P2 — BB-03 & BB-04 (nhanh)

### BB-03

File: `patterns/page-under-construction.php` L87.

- Đổi `marine-blocks/trust-strip` → **`skvn-marine/trust-strip`** (khớp `trust-strip.php` header L4 và `homepage-test.php` L43).

**Tham khảo:** [Registering block patterns](https://developer.wordpress.org/themes/features/block-patterns/#registering-block-patterns) — slug pattern ≠ namespace block plugin.

### BB-04

File: `marine-blocks.php`, hàm `marine_blocks_preload_step_slider_view`.

- Gate preload: `has_block( 'marine-blocks/step-slider', $post ) || has_block( 'skvn-marine/step-slider', $post )`.
- Đối chiếu mọi chỗ enqueue step-slider view — preload mirror enqueue (grep `step-slider`).

**Tham khảo:** [has_block()](https://developer.wordpress.org/reference/functions/has_block/).

### Acceptance P2

- [ ] Pattern under-construction không reference slug lạ.
- [ ] Unit/manual: post content chỉ `skvn-marine/step-slider` vẫn vào nhánh preload (mock `has_block` hoặc fixture post).

---

## 5. P3 — BB-05 phương án B (rename widget + options)

### 5.1 Hiện trạng

- Logic tree: `marine_blocks_rename_block_tree()` trong `compat/rename-blocks.php`.
- CLI + admin **duplicate** vòng lặp posts; SQL `post_content LIKE '%<!-- wp:skvn-marine/%'`.
- Widget block lưu markup trong option **`widget_block`**, dạng multi-widget (giống widget cũ).

### 5.2 Tham khảo WordPress (bắt buộc đọc trước code)

| Nguồn | Ghi chú |
|---|---|
| [Block-based widgets](https://developer.wordpress.org/block-editor/how-to-guides/widgets/block-based-widgets/) | Instance field `content` chứa block markup |
| Core `wp-includes/widgets/class-wp-widget-block.php` | Cấu trúc instance `content` (đối chiếu version WP runtime local 6.x) |
| [parse_blocks() / serialize_blocks()](https://developer.wordpress.org/reference/functions/parse_blocks/) | Cùng pipeline với posts |
| WP-CLI (human inventory) | `wp option get widget_block --format=json` |

**Không** tham khảo plugin migration bên thứ ba làm chuẩn bảo mật; chỉ học data shape nếu cần.

### 5.3 Thiết kế refactor (DRY — bắt buộc)

Tránh thêm bản copy thứ ba của vòng posts. Tách trong `rename-blocks.php`:

```text
marine_blocks_content_has_legacy_blocks( string $content ): bool
marine_blocks_rename_post_content( string $content, int &$renamed ): string|false
  // false = không đổi; string = serialize_blocks sau tree rewrite

marine_blocks_rename_all_posts( bool $execute ): array{ posts, blocks, skipped, details }

marine_blocks_rename_widget_block_option( bool $execute ): array{ widgets, blocks, skipped, details }
  // đọc get_option( 'widget_block', array() ), walk instances

marine_blocks_run_rename_migration( bool $execute ): array
  // merge counts posts + widgets; details keyed by surface
```

CLI `__invoke` và admin page gọi **một** `marine_blocks_run_rename_migration()`.

### 5.4 Widget option — chi tiết

1. ` $option = get_option( 'widget_block', array() );` — nếu không phải array, skip + log skipped.
2. Với mỗi key numeric (widget instance id):
   - Lấy `$instance['content']` nếu string non-empty.
   - Nếu không chứa `<!-- wp:skvn-marine/`, continue.
   - `$new = marine_blocks_rename_post_content( $content, $renamed )`.
   - Nếu `$new !== false`, gán lại `$instance['content']` = `$new`.
3. Execute: `update_option( 'widget_block', $option, false )` chỉ khi có thay đổi (so sánh serialized hoặc flag dirty).
4. **Không** đổi keys `_multiwidget`, title, hoặc field không phải `content`.

### 5.5 Allowlist mở rộng (phase 3b — cùng PR nếu grep thấy match)

Sau khi widget_block xong, chạy inventory **một lần** trên DB local (human hoặc agent WSL):

```sql
SELECT option_name FROM wp_options
WHERE option_value LIKE '%<!-- wp:skvn-marine/%'
  AND option_name NOT IN ('widget_block')
LIMIT 50;
```

- Nếu chỉ transients/cache → **không** quét mù; ghi trong PR "no extra options".
- Nếu có `theme_mods_*` hoặc option theme chứa block markup → thêm handler **chỉ** khi structure đã document (parse string field, không `unserialize` tùy tiện option lạ).
- **Không** UPDATE toàn bộ `wp_options` bằng SQL replace.

**FSE / reusable:** `wp_block`, `wp_template`, `wp_template_part` đã nằm trong bảng `posts` — query hiện tại không loại `post_type` → giữ nguyên; verify bằng dry-run có liệt kê template nếu site có.

### 5.6 Admin UI & CLI output

Mở rộng báo cáo (dry-run + execute):

```text
posts: N — post blocks: B1
widgets: W — widget blocks: B2
total blocks: B1+B2
skipped: ...
```

Admin table: thêm section "Widget instances" (widget id → blocks renamed). Giữ English UI (product language AGENTS.md).

Xác nhận Execute: cập nhật copy confirm — "posts **and widget areas**".

### 5.7 Tests (không cần DB WordPress đầy đủ)

1. Giữ `tools/tests/marine-blocks-rename-tree.test.php`.
2. Thêm `tools/tests/marine-blocks-rename-content.test.php`:
   - Input string với `<!-- wp:skvn-marine/card` → output có `marine-blocks/card`, `innerHTML` class legacy giữ nguyên (như tree test).
   - Widget-shaped array fixture: một instance `content` → helper đổi tên block, instance khác untouched.
3. Nếu tách `marine_blocks_rename_widget_block_option` phụ thuộc `get_option`, test chỉ pure functions hoặc inject array parameter `marine_blocks_rename_widget_block_instances( array $option, bool $execute )`.

Chạy:

```bash
php tools/tests/marine-blocks-rename-tree.test.php
php tools/tests/marine-blocks-rename-content.test.php
```

### 5.8 Acceptance P3 (BB-05-B)

- [ ] Dry-run local: widget chứa `skvn-marine/*` được đếm (W ≥ 1 trên site test, hoặc fixture test + human ghi "no widgets on local").
- [ ] Execute trên **DB dev**: `wp option get widget_block` trước/sau — chỉ `content` đổi tên block; serialized PHP hợp lệ.
- [ ] Dry-run lần 2: tổng block = 0 (posts + widgets).
- [ ] Không regression: post rename behavior giữ như commit cũ (counts trên 3 post onsite baseline vẫn hợp lý).

---

## 6. Thứ tự implement (agent)

```text
P2 (BB-03, BB-04)  → 1 commit nhỏ, ít conflict
P1 (BB-01, BB-02)  → 1 commit + human build
P3 (BB-05-B)       → 1 commit refactor + tests
Docs               → trạng thái BB trong audit doc
```

Prefix commit gợi ý: `feature patch: marine blocks bugbot bb-...`

---

## 7. Tension / không làm trong plan này

- **R2** đăng ký block name cũ song song — không thay thế P1 CSS; vẫn cần dual selector.
- **R4** rename class `wp-block-skvn-marine-*` trong saved HTML — **ngoài** scope; chỉ đổi `blockName` trong comment.
- Onsite **dựng tay** (plan 112 §9) vẫn hợp lệ; tool mở rộng phục vụ site dùng widget + migrate nội dung.

---

## 8. Reviewer checklist (agent review sau implement)

Implementer phải gửi lại: danh sách file, output 2 test PHP, diff stat, ảnh/chữ DevTools hoặc dry-run admin (screenshot).

| # | Kiểm | Fail nếu |
|---|---|---|
| R1 | Mỗi file P1 có cặp selector marine + skvn | Chỉ sửa `build/` không sửa `src/` |
| R2 | GP alignfull: rule match `wp-block-marine-blocks-*` | Chỉ legacy class |
| R3 | Trust-strip slug `skvn-marine/trust-strip` | `marine-blocks/trust-strip` trên pattern PHP |
| R4 | Preload OR legacy block name | Chỉ marine |
| R5 | CLI + admin dùng shared runner, không 3 bản loop | Copy-paste lệch |
| R6 | Widget: chỉ field `content`, `update_option` có guard | SQL mass replace options |
| R7 | Tests pass; tree test không đổi behavior cũ | |
| R8 | `php -l` trên file PHP đổi | |
| R9 | Audit doc BB-* → "Đã có source" / "Chờ kiểm chứng" | |

Reviewer **không** tự Execute trên production. Human backup DB trước Execute.

**Human 2026-12-03:** R6 không test chi tiết. Plugin mới cài trên vài trang, chưa có nhiều widget/option. Review source (chỉ đụng field `content`, không SQL replace) là đủ. Không dry-run/Execute widget, không sửa autoload `update_option` trong đợt này.

---

## 9. Trạng thái

| ID | Plan |
|---|---|
| BB-01..04 | Mục 3–4 |
| BB-05 | Mục 5 — **phương án B**. Review 2026-12-03: R6 source đủ, **không test chi tiết** (human: ít trang cài plugin). |

Milestone: **1.4.0 IN PROGRESS** — remediation ≠ MB pass.
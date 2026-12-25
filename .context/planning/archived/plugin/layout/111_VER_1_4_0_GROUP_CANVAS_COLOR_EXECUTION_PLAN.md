# Core Group Canvas Color — 1.4.0 trailing (sau đổi tên) — đã loại bỏ

> Đã loại bỏ 2026-12-03. Source plugin đã gỡ. Thân tài liệu dưới đây giữ nguyên để blame. Không implement lại từ file này.

**Status:** PLANNED — chưa start. Human **2026-12-01:** làm trong **V1 / 1.4.0**, **sau** gói đổi tên source (P1 plan [047](047_VER_1_4_0_MARINE_BLOCKS_MIGRATION_PLANNING.md)). Không thay thế acceptance **MB-01–MB-09**; acceptance riêng **GCC-*** bên dưới.

**Spec nguồn:** `docs/ideations/skvn-canvas-color-spec.md` (gitignored). Bản spec dùng naming trước migration; **lúc code** dùng cột “Đích (sau P1)” ở mục 4, không implement hai lần đổi tên.

**Current:** V1 / 1.4.0 — Marine Blocks Identity & Compatibility Migration (IN PROGRESS).

---

## 1. Vấn đề

Setting Background gốc của `core/group` tô theo hộp layout (None / Wide / Full). Muốn nền section tràn hai mép site nhưng nội dung giữ Wide 1200px phải chọn Full width — buộc chung chiều rộng nền và nội dung.

## 2. Giải pháp (giữ nguyên spec)

Attribute màu palette riêng + CSS `box-shadow` / `clip-path` (không `100vw`), Core Control feature `group_canvas_color`. Chi tiết UX, edge cases, geometry test: spec ideation mục 3–9, 13–14.

## 3. Vì sao **sau P1**, vẫn trong **1.4.0**

| Lý do | Ghi chú |
|---|---|
| Tránh đụng file migration hai lần | `registry.php`, `core-control.php`, `src/core-controls/*`, text domain, handles đổi trong P1 |
| Attribute mới, chưa ship | Đặt tên đích Marine Blocks ngay, **không** ship `skvnCanvasColor` rồi migrate lại trong P2 |
| MB gate không bị loãng | GCC-* độc lập; đóng 1.4.0 migration vẫn cần MB-*; Canvas Color là **trailing** hoặc pilot cùng site sau MB pilot |
| Không chen queue 1.4.1+ | Human chốt gắn **1.4.0 trailing**, không lấy số 1.4.1 / 1.4.2 / 1.4.3 |

**Cổng bắt đầu (hard gate):** R1 của plan [112](112_VER_1_4_0_MARINE_BLOCKS_RENAME_EXECUTION_PLAN.md) đã nằm trên nhánh: folder plugin `marine-blocks/`, bootstrap `marine-blocks.php`, text domain `marine-blocks`, PHP prefix `marine_blocks_`, block namespace `marine-blocks/*`. Nếu R1 chưa xong: chỉ được chạy **R0** (research), không commit feature.

**Cổng song song (soft):** P2/P3 migration có thể chạy cùng lúc với E0–E3 nếu không conflict file; ưu tiên không rebase liên tục lên `registry.php` / `config.ts` đang đổi trong P1.

## 4. Mapping tên — spec ideation → đích sau P1

| Thành phần | Spec ideation (tham chiếu) | Đích sau P1 (dùng khi code) |
|---|---|---|
| Panel UI | Canvas Color | Canvas Color (English, i18n `marine-blocks`) |
| Core Control id | `group_canvas_color` | `group_canvas_color` (key settings, giống `button_hover`) |
| Registry label | Core Group Canvas Color | Core Group Canvas Color |
| Block attribute | `skvnCanvasColor` | `marineBlocksCanvasColor` |
| Class marker | `has-skvn-canvas-color` | `has-marine-blocks-canvas-color` |
| CSS variable | `--skvn-canvas-color` | `--marine-blocks-canvas-color` |
| Frontend handle | `skvn-marine-core-group-canvas` | `marine-blocks-core-group-canvas` |
| TS folder | `src/core-controls/group-canvas/` | giữ path tương đối trong plugin đã rename |
| PHP feature file | `features/group-canvas.php` | `features/group-canvas.php` |
| Render callback | `skvn_marine_blocks_render_*` | `marine_blocks_render_group_canvas_color` |
| Enqueue | `skvn_marine_blocks_enqueue_*` | `marine_blocks_enqueue_group_canvas_frontend_style` |
| JS namespaces | `skvn-marine/group-canvas-*` | `marine-blocks/group-canvas-*` |
| Theme dependency | `skvn-marine-style` | `skvn-marine-style` (theme identity giữ) |
| Palette tokens | `--wp--preset--color--<slug>` | không đổi; theme `skvn-marine` owns palette |

Không sửa `theme.json` trong task này (token xám Featured Products = task theme riêng, spec mục 15). Không sửa `themes/generatepress/**`.

## 5. Gói thực hiện

### R0 — Research (trước hoặc song song P1 cuối)

Bắt buộc từ spec mục 11; output ngắn trong PR/commit message hoặc ghi chú runbook:

1. Attribute `core/group` gốc — tên class `has-background` / `has-*-background-color`, không trùng `marineBlocksCanvasColor`.
2. Vị trí `InspectorControls` đặt panel Canvas Color cạnh Background.
3. Reset/Clear Background gốc không xóa attribute canvas.
4. Đọc `theme.json` lấy slug palette hợp lệ tại thời điểm code (không hardcode list trong spec).
5. Specificity `background` trên `.wp-block-group` (DevTools).
6. HTML mẫu từ `render_block_core/group` (có/không `style`, Group lồng Group).

Đọc thêm (đã có trong AGENTS): `docs/standards/css-layout-safety-contract.md`, `docs/standards/gutenberg-block-extension-css-contract.md`.

### E0 — Scaffold Core Control

- Entry `group_canvas_color` trong registry + `DEFAULTS` / `types.ts` (`default: false`).
- `require_once` feature PHP khi bật.
- `GROUP_CANVAS_ATTRIBUTES` đăng ký **luôn** qua `blocks.registerBlockType` (không phụ thuộc toggle), tiền lệ `button_hover`.
- Import `src/core-controls/group-canvas/` từ `src/core-controls/index.ts`.
- `attributes.ts`, stub `index.tsx`, `style.css` editor.

### E1 — Editor UX

- `BlockEdit`: panel Canvas Color khi `isCoreControlEnabled( 'group_canvas_color' )`; palette-only; slug vào attribute; Clear → `''`.
- `BlockListBlock`: `wrapperProps` — class + `var(--wp--preset--color--<slug>)` trên wrapper ngoài; **không** `wrapperStyle` trong `BlockEdit`.
- Editor CSS selector: `.has-marine-blocks-canvas-color .wp-block-group { ... }` (spec 9.3).

### E2 — Frontend PHP + CSS

- Filter `render_block_core/group`: sanitize slug, deny invalid → HTML gốc; hợp lệ → class + inline var trên **cùng** `.wp-block-group`; enqueue inline style handle.
- CSS inline (spec 9.3) với tên biến/class đích; audit không `100vw` / `calc(50% - 50vw)`.
- Tests `tests/core-control-group-canvas.test.mjs` — mock render HTML + handle/dep assertions (spec 14).

### E3 — Evidence

- Runbook `docs/testing/core-group-canvas-color-1.4.0.md` (URL, steps, geometry snippet spec 14).
- Human: build/lint WSL (AGENTS §3), onsite visual desktop/mobile, `scrollWidth <= clientWidth`.
- Promote `docs/decisions/core-control-group-canvas-color.md` trong cùng đợt implement (tiền lệ button hover).

## 6. Ngoài phạm vi

Giữ nguyên spec mục 3: không gradient/ảnh, không block mới, không WindPress class, không GP, không setting width mới. Không gộp token theme mới. Không đổi queue 1.4.1 → 1.4.3. Không coi GCC PASS là MB PASS.

## 7. File (sau P1 — path plugin `marine-blocks`)

**Tạo mới**

- `modules/core-control/features/group-canvas.php`
- `src/core-controls/group-canvas/attributes.ts`
- `src/core-controls/group-canvas/index.tsx`
- `src/core-controls/group-canvas/style.css`
- `tests/core-control-group-canvas.test.mjs`

**Sửa**

- `modules/core-control/registry.php`
- `modules/core-control/core-control.php`
- `src/core-controls/index.ts`
- `src/core-controls/config.ts`
- `src/core-controls/shared/types.ts`

**Cấm:** `themes/generatepress/**`, `theme.json` (token mới), bundle enqueue thay `wp_add_inline_style`.

## 8. Acceptance (GCC-*)

Tất cả **Chưa làm**. Chỉ PASS khi có evidence runtime; source ≠ PASS.

| ID | Nhóm | Hành vi mong đợi | Evidence |
|---|---|---|---|
| GCC-UI-01 | Block UI | Wide + Canvas Color: nền tràn mép site, nội dung giữ wide | Screenshot FE + box content width |
| GCC-UI-02 | Block UI | None + Canvas Color: nền tràn, hộp ~contentSize | Screenshot + width measure |
| GCC-UI-03 | Block UI | Không canvas: giống Group trước feature | Diff HTML / visual |
| GCC-UI-04 | Block UI | Background + Canvas khác màu: trong hộp = core bg, hai bên = canvas | Visual + spec mục 13 |
| GCC-UX-01 | Editor UX | Chọn màu → preview tràn trên canvas; Clear → mất | Editor screenshot |
| GCC-UX-02 | Editor UX | Toggle Core Control off: panel ẩn, attr giữ; on lại → hiệu ứng trở lại | Attribute inspector |
| GCC-TECH-01 | Technical | Slug lạ / rỗng: không class, không enqueue | Test mock + saved markup |
| GCC-TECH-02 | Technical | Mock PHP: class + var trên cùng `.wp-block-group` | `core-control-group-canvas.test.mjs` |
| GCC-TECH-03 | Technical | Handle inline + dep theme; no `100vw` in CSS | Test grep + DevTools |
| GCC-GEO-01 | Technical | `scrollWidth <= clientWidth` có scrollbar dọc | Console snippet spec 14 |
| GCC-IND-01 | Technical | MB-06 matrix: plugin-only zip + theme SKVN, Group canvas đúng; WindPress on/off không regression layout block | Matrix ghi trong runbook |

## 9. Product copy (English)

Dùng nguyên văn khi implement (Core Control `description`, i18n `marine-blocks`). Public/marketing dài hơn nằm tại `docs/product/marketplace-selling-points.md` §6–§7.

**Admin — một dòng (registry `description`):**

```text
Add a Canvas Color control to core/group so section backgrounds span the full site width while inner content keeps Wide or Content width—without switching the group to Full width.
```

**Stuck point (một câu, intro / marketplace):**

```text
Gutenberg ties Group background width to layout width, so a full-bleed section background forces Full width and pulls your content with it—Canvas Color separates band color from content width.
```

## 10. Lệnh start

1. Human xác nhận P1 đủ cổng (hoặc waive bằng văn bản trong chat + cập nhật plan này).
2. Human lệnh **implement** / **CODE_NOW** (routing AGENTS).
3. Agent chạy R0 → E0–E3; không bump metadata / không chuyển milestone trừ lệnh.

Commit prefix đề xuất: `feature patch: core group canvas color (1.4.0 trailing)`.

## 11. Tension / conflict

| Tension | Mức | Xử lý |
|---|---|---|
| 047 mặc định “không hút feature vào 1.4.0” | low | Human 2026-12-01 chọn **trailing trong 1.4.0 sau đổi tên**; MB-* vẫn bắt buộc; GCC-* riêng |
| `100vmax` trong shadow/clip | low | Rationale trong decision/runbook; audit viewport như spec |
| Group lồng sâu / ancestor overflow | low | Ngoài cam kết; ghi trong runbook, không vá trong v1 |
| Attribute tên mới sau P1 | low | Không ship tên `skvn*` cho feature mới |

## 11.5 Chi tiết implement bổ sung (agent planning 2026-12-02, duyệt cùng session)

Bản chi tiết đầy đủ lưu tại plan session; tóm tắt gói:

### R0 — cách làm cụ thể

1. Attribute + class nền core `core/group`: đọc `@wordpress/block-library` / `wp-includes/blocks/group/` — kỳ vọng `backgroundColor` + `style.color.background`, class đánh dấu `has-background`. Khác thì sửa điều kiện `:not(...)`.
2. Panel: `InspectorControls group="styles"`, đặt sau Background gốc.
3. Clear ghi `marineBlocksCanvasColor: ''`; Reset Background gốc không đụng attribute canvas (độc lập).
4. Palette runtime: PHP `wp_get_global_settings( array( 'color', 'palette' ) )`; TS `useSetting( 'color.palette.theme' )` fallback `color.palette`. KHÔNG hardcode 10 slug trong spec mục 7.
5. Specificity: DevTools trên Group có `has-<slug>-background-color`; selector (0,2,0)/(0,3,0) dự kiến đủ, nâng theo hợp đồng nếu theme mạnh hơn, không `!important`.
6. DOM: `render_block_core/group` trả `<div class="wp-block-group …" style="…">`; Group lồng Group là các block độc lập, không cần ancestor.

### E0 — Scaffold (6 điểm chốt)

- `registry.php`: entry `group_canvas_color`, description English nguyên văn mục 9, `default: false`.
- `core-control.php` `marine_blocks_load_core_control_features()`: `require_once features/group-canvas.php` khi bật.
- `shared/types.ts`: `group_canvas_color: boolean;` vào `CoreControlsConfig`.
- `config.ts`: `DEFAULTS.group_canvas_color = false`.
- `index.ts`: `import './group-canvas';`.
- `src/core-controls/group-canvas/attributes.ts`: `marineBlocksCanvasColor: { type: 'string', default: '' }`.

### E1 — Editor UX

- `blocks.registerBlockType` vô điều kiện gắn attributes (tiền lệ button-hover).
- `editor.BlockEdit` chỉ khi core/group + `isCoreControlEnabled( 'group_canvas_color' )`: palette từ `useSetting`, panel swatch-only (không hex picker, không alpha, không gradient); chọn → slug vào attribute; Clear → `''`.
- `editor.BlockListBlock` wrapperProps: class `has-marine-blocks-canvas-color` + `'--marine-blocks-canvas-color': var(--wp--preset--color--<slug>)`. Không `wrapperStyle` trong BlockEdit.
- `style.css` editor: selector `.has-marine-blocks-canvas-color .wp-block-group` (box-shadow/clip-path, `:not(.has-background)` cho background), comment rationale `100vmax` cạnh rule.

### E2 — Frontend PHP + tests

- `features/group-canvas.php`: filter `render_block_core/group`; sanitize slug regex `[a-z0-9]+(-[a-z0-9]+)*` (tiền lệ `marine_blocks_sanitize_preset_slug`); validate với palette runtime — slug lạ/rỗng trả HTML gốc, không enqueue; hợp lệ → preg_replace_callback thẻ mở (merge class + style có sẵn, `esc_attr`), class + var trên **cùng** `.wp-block-group`; enqueue static-once handle `marine-blocks-core-group-canvas`, dep `skvn-marine-style` chỉ khi registered/enqueued, `wp_add_inline_style`.
- CSS frontend selector `.wp-block-group.has-marine-blocks-canvas-color` — hai rule shadow/clip + background `:not(.has-background)`.
- Audit: không `100vw` / `calc(50% - 50vw)` / `overflow-x`.
- `tests/core-control-group-canvas.test.mjs`: source asserts (handle, register không URL bundle, dep theme, cấm viewport units) + mock transform mirror PHP (hợp lệ / rỗng / slug lạ / Group lồng Group).

### E3 — Evidence

- Runbook `docs/testing/core-group-canvas-color-1.4.0.md` (URL, preconditions, steps, geometry snippet mục 14, evidence GCC-GEO-01 + GCC-IND-01 matrix).
- Decision `docs/decisions/core-control-group-canvas-color.md` trong cùng đợt (rationale `100vmax`, one-owner width, palette runtime sanitize).
- Bàn giao human: build/lint WSL (AGENTS §3) + `node tests/core-control-group-canvas.test.mjs` + onsite theo runbook.

### Commit

4 commit `feature patch: core group canvas color (1.4.0 trailing)`: scaffold / editor ux / php+tests / docs. ≤5 file mỗi commit. GCC-* chỉ PASS khi có evidence runtime human.

## 12. Self-check khi submit code

Khớp AGENTS §8 + block extension contract: sanitize-at-read, `BlockListBlock` cho wrapper, specificity ≥ theme, plugin-only CSS zip, English UI strings `marine-blocks`, ≤5 file mặc định mỗi commit (chia commit nếu cần).
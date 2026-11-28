# PITFALLS_ARCHIVE.md — SKVN Marine

> Bản ghi **đầy đủ** của các pitfall đã digest sang `.context/CONVENTION.md` (kết quả 0.5.3: «đã có luật»).
> File active `.context/PITFALLS.md` chỉ giữ stub + mã DP/AP; agent đọc luật tại CONVENTION, không đọc archive trừ khi cần evidence/case study.
>
> **Đặt tên file (đã chốt repo):** `PITFALLS_ARCHIVE.md` — số nhiều, cặp với `PITFALLS.md`, cùng pattern `TENSIONS_HISTORY.md`.
> **Tên thay thế nếu sau này tách loại:** `PITFALLS_DIGESTED.md` (chỉ convention) · `PITFALLS_SUPERSEDED.md` (gộp cả entry chỉ còn lịch sử không digest).

## Chỉ mục archive

| Mã | Digest | Luật CONVENTION | Archive |
|---|---|---|---|
| DP-06 | 2026-11-19 (self-check) | A5.11 | § DP-06 |
| DP-12 | 2026-11-19 | A9.1, A9.2, A9.3, Recipe 15 | § DP-12 |

---

### DP-06 — React Error #130 (`args[]=undefined`) khi mở Category Grid Details: tên component không tồn tại trong runtime `wp.components` [CORRECTED 2026-11-10]

**File liên quan:** `src/product-category-grid/design.tsx`, `build/index.ts.js`, `wp-includes/js/dist/components.js` (WP runtime)

**Xảy ra:** 2026-11-10 — sau khi P2 thêm `ToggleGroupControl`/`ToggleGroupControlOption` vào Details group, mở Details trong design sidebar → `Minified React error #130; args[]=undefined`. Editor crash khi mở Details; frontend không ảnh hưởng (render path editor-only).

#### Root cause đúng (verify bằng runtime dist)

React #130 = **JSX element type `undefined`** — lỗi đến từ định danh component trong JSX, không bao giờ từ giá trị prop.

1. `design.tsx` import tên plain (`ToggleGroupControl`, `ToggleGroupControlOption`) — npm typings v34 đã ổn định tên này nên build pass.
2. `dependency-extraction-webpack-plugin` externalize `@wordpress/components` → `wp.components` (bundle chỉ chứa property access, không kèm code component).
3. Core dist WP 7.1 chỉ export `__experimentalToggleGroupControl`, `__experimentalToggleGroupControlOption`, `__experimentalToggleGroupControlOptionIcon` — **không có tên plain**.
4. Runtime `wp.components.ToggleGroupControlOption` = `undefined` → `<ToggleGroupControl />` render ở `design.tsx:243` khi mở Details → #130.

Bằng chứng: grep export map trong `wp-includes/js/dist/components.js` (WP 7.1 local, cùng major production 7.1.4); `build/index.ts.js` có đúng 1 property access `ToggleGroupControlOption`; crash chỉ xảy ra ở render path duy nhất dùng identifier đó (Details group).

#### Fix — human xác nhận Option B (2026-11-10)

Thay bằng `BaseControl` + `ButtonGroup` + `Button` (`isPressed`, `icon`, `label` + `showTooltip`, `variant="secondary"`, `disabled` theo `showDescription`) — API stable nhiều năm, precedent sẵn trong `slider/edit.tsx:316-331`. Behavior giữ nguyên: help khi description off, prior value kept, tooltip 4 icon. Delta so §3.2 plan061 (spec `ToggleGroupControl`) đã human duyệt — ledger plan061 2026-11-10. Không bundle `@wordpress/components`.

Option A (dùng tên `__experimental*`) bị loại vì để lại technical debt: tên experimental có thể bị xóa khi core lật sang tên plain → crash #130 tái phát sau một core update, không automated test nào bắt được.

**Trạng thái: human xác nhận onsite 2026-11-11 — build/deploy xong, "các setting đã ổn", crash #130 không còn ở Details.** Code P1+P2+fix+P3 (reset keys, 2026-11-11) vẫn uncommitted (câu "đã fix và commit vào codebase" ở cuối bản ghi cũ là sai — chưa commit tới thời điểm này).

#### Checklist tránh lặp lại

1. Import từ `@wordpress/components`: verify tên export tồn tại trong `wp-includes/js/dist/components.js` của core runtime đang target — build-time typings ≠ runtime dist.
2. Ưu tiên API stable; `__experimental*` chỉ dùng khi chấp nhận rủi ro core update và có kế hoạch fallback.
3. React #130 → debug bắt đầu bằng "định danh nào trong JSX nhánh này undefined", không phải "prop nào undefined".
4. Không bundle `@wordpress/components` (nặng, trái convention).

#### Lần hai — `NumberControl` (cùng pattern, 2026-11-11)

Production report: Action group crash #130 khi chọn Custom width / Custom corners (rời Pill) / Custom spacing — đúng lúc `BoundedNumberControl` (conditional) render lần đầu. Verified bằng runtime dist với **lookbehind grep**: core WP 7.1 chỉ có `__experimentalNumberControl`, không có `NumberControl` plain (`NumberControl : 0`); `RangeControl`/`TextControl`/`SelectControl`/`ToggleControl`/`BaseControl`/`ButtonGroup` đều có plain export — giữ nguyên. Cross-check nhất quán: `ColumnNumberControl` trong `edit.tsx` (code cũ ở HEAD, chạy onsite ổn) wrap `TextControl type="number"`, không phải `NumberControl`.

Fix (cùng chuẩn stable-API Option B): 4 chỗ JSX — `design.tsx` `BoundedNumberControl` + `collection/controls.tsx` (shadow offset X/Y, frame padding) — chuyển sang `<TextControl type="number" min max step>`. `resolveMedia*` nhận `value: unknown` nên onChange string chạy nguyên logic; `BoundedNumberControl` giữ draft-gating (onChange chỉ set khi finite/integer/in-range, onBlur reset về giá trị hợp lệ).

Bài học thêm: grep export map phải dùng **lookbehind** — pattern không anchored làm `NumberControl` "khớp 1 lần" vì là chuỗi con của `__experimentalNumberControl`, dễ kết luận ngược rằng plain export tồn tại.

**Onsite:** human build/deploy và xác nhận "các setting đã ổn" (2026-11-11) — Custom inputs mở không #130. Gate riêng cho Collection shadow/padding nếu chưa test thì kiểm trong đợt T-test chính thức (runbook).

#### Bản ghi đầu tiên (SUPERSEDED — sai premise, sai cơ chế, "fix" là no-op)

#### Mô tả lỗi

Khi mở block **SKVN Product Category Grid** trong WordPress Editor và tương tác với các控制 (toggle "Show description", chọn "Description display" Excerpt/Full text), console hiển thị:

```
Minified React error #130;
args[]=undefined;
```

Lỗi này khiến block preview không thể hiển thị (không render được), nhưng block vẫn hoạt động ở frontend sau khi publish.

#### Nguyên nhân

Lỗi do **`attributes.descriptionDisplay` có thể là `undefined`** khi block load đầu tiên, và code không có fallback phù hợp cho hai trường hợp sau:

> Nguyên nhân chính - Thiếu pattern handling undefined values trong Gutenberg block

##### 1. `SelectControl` value prop (edit.tsx)

**Trước (gây lỗi):**
```tsx
<SelectControl
  label={__( 'Description display', 'skvn-marine-blocks' )}
  onChange={...}
  options={[
    { label: __('Excerpt', ...), value: 'excerpt' },
    { label: __('Full text', ...), value: 'full' },
  ]}
  value={ attributes.descriptionDisplay === 'full' ? 'full' : 'excerpt' }  // <-- Khi undefined -> 'excerpt' nhưng có thể gây React error
/>
```

Khi `attributes.descriptionDisplay` là `undefined`, biểu thức `undefined === 'full'` trả về `false`, nên value rơi về `'excerpt'`. Tuy nhiên, trong một số trường hợp React khi value thay đổi từ `undefined` sang `'excerpt'` có thể trigger re-render với props undefined, gây lỗi #130.

##### 2. `descriptionDisplay()` helper function (preview.tsx)

**Trước (gây lỗ):**
```tsx
function descriptionDisplay( attributes ): 'excerpt' | 'full' {
  return attributes.descriptionDisplay === 'full' ? 'full' : 'excerpt';
}
```

Cũng có cùng vấn đề: khi `attributes.descriptionDisplay` là `undefined`, function trả về `'excerpt'` nhưng có thể không xử lý đúng trong logic downstream.

#### Chi tiết kỹ thuật

##### Flow gây ra lỗi:

1. Block load đầu tiên -> `attributes.descriptionDisplay` chưa được set (undefined)
2. Sử dụng `SelectControl` với value tính toán trên
3. React detect change props -> re-render component
4. `descriptionDisplay()` function gọi với `undefined` value
5. `PreviewCard` component render với `descriptionText` là `record.descriptionText ?? ''` nhưng `descriptionDisplay` kết quả có thể gây inconsistency
6. React DevTools/minified code báo lỗi #130 về undefined value

##### Root cause analysis:

- **Missing default value**: `descriptionDisplay` attribute mặc định trong `block.json` là `"excerpt"`, nhưng khi block export/import hoặc load từ saved content, value có thể bị mất hoặc undefined.
- **No null/undefined check**: Code không có guard explicit cho trường hợp undefined.
- **React prop inconsistency**: Value prop thay đổi giữa undefined -> 'excerpt' trong render cycle.

#### Giải pháp đã áp dụng

##### Sửa đổi `wp-content/plugins/skvn-marine-blocks/src/product-category-grid/edit.tsx`

```tsx
// Trước:
value={ attributes.descriptionDisplay === 'full' ? 'full' : 'excerpt' }

// Sau:
value={
  attributes.descriptionDisplay === 'full'
    ? 'full'
    : attributes.descriptionDisplay === 'excerpt'
    ? 'excerpt'
    : 'excerpt'  // Fallback explicit cho undefined/case khác
}
```

##### Sửa đổi `wp-content/plugins/skvn-marine-blocks/src/product-category-grid/preview.tsx`

```tsx
// Trước:
function descriptionDisplay( attributes ): 'excerpt' | 'full' {
  return attributes.descriptionDisplay === 'full' ? 'full' : 'excerpt';
}

// Sau:
function descriptionDisplay( attributes ): 'excerpt' | 'full' {
  const display = attributes.descriptionDisplay;
  return display === 'full'
    ? 'full'
    : display === 'excerpt'
    ? 'excerpt'
    : 'excerpt'; // Fallback mặc định cho undefined/case khác
}
```

#### Ngăn chặn tương lai

##### 1. Luôn có fallback explicit

```ts
// Luôn kiểm tra đủ 3 trường hợp:
value === 'full' ? 'full' : value === 'excerpt' ? 'excerpt' : 'excerpt'
```

##### 2. Kiểm tra attribute defaults trong block.json

Đảm bảo `descriptionDisplay` có default rõ ràng:
```json
"descriptionDisplay": {
  "type": "string",
  "default": "excerpt"
}
```

##### 3. Sử dụng utility function

Có thể tạo helper function reusable:

```ts
function safeDescriptionDisplay(attributes): 'excerpt' | 'full' {
  const display = attributes.descriptionDisplay;
  if (display === 'full') return 'full';
  if (display === 'excerpt') return 'excerpt';
  return 'excerpt'; // default
}
```

##### 4. Test case

Thêm test case cho:
- Block load với saved content có `descriptionDisplay: "full"`
- Block load với saved content có `descriptionDisplay: "excerpt"`  
- Block load với saved content `descriptionDisplay` bị remove/missing (undefined)

#### Bình luận

Lỗi này là một ví dụ điển hình về importance của **handling undefined values** trong Gutenberg block development, đặc biệt khi làm việc với attributes có default value nhưng có thể bị mất khi block được export/import hoặc cậpgrade.

Cẩn thận với pattern:
- `attr === 'value1' ? 'value1' : 'value2'` - Khi attr là undefined, pattern này vẫn chạy nhưng có thể gây side effect
- Luôn có explicit `else` clause hoặc normalize value trước khi dùng

---
*Lưu ý [CORRECTED 2026-11-10]: câu "đã fix và commit vào codebase" ở bản đầu là sai — toàn bộ thay đổi đang uncommitted; "fix" ternary trong `edit.tsx`/`preview.tsx` là no-op (giữ như defensive style, human review khi commit); root cause đúng và fix Option B xem phần đầu DP-06.*
---

---

### DP-12 — `npm run build` / zip plugin ≠ theme `style.css`; GP `.alignfull` bleed còn khi reset chỉ nằm theme [2026-11-19]

- **Case:** onsite `https://minhhaifishery.com/test-page-2/` Step Slider tràn ngang. Human đã build plugin đầy đủ. Viewport 1920: `clientWidth` 1905, `scrollWidth` 1945, `.skvn-step-slider` width 1985, `x=-40`, `margin-left:-40px`. Theme live `style.css?ver=1794791780` (2026-11-16 08:16 +07). Plugin live `style-frontend.ts.css?ver=1795023969` (2026-11-19 00:46 +07).
- **Root cause:** GeneratePress **inline** `#generate-style-inline-css` `body:not(.no-sidebar) .entry-content .alignfull { margin-left:-40px; width:calc(100% + 80px); }` thắng. Neutralize local nằm theme `body.skvn-full-width-canvas .site-content .entry-content .alignfull` — **không** vào `npm run build` hay zip plugin. Plugin Step Slider `width:100%` không đủ specificity. Cùng đêm plugin chrome (heading `#f5f7fa`, clamp 3.9rem, tab blur) **đã** lên vì nằm CSS plugin.
- **Không phải:** CSS plugin “sai” so với artifact (Play ẩn, progress `#7ec8e3`, không counter 01/04, tab cuộn, không trừ header — Plan 081 Cấm). Không phải overflow-x. Không phải mũi tên `left:1rem` sai — offset đúng trên slider đang `x=-40`.
- **Chống tái diễn:** CSS block cần để đúng hình/đúng width đi cùng zip plugin. Neutralize GP `.alignfull` của **chính block** nằm plugin, selector ≥ `(0,3,1)`, không đòi `body.skvn-full-width-canvas`. Theme adapter canvas giữ cho mọi `.alignfull` trên SKVN — không xóa, không coi là đủ cho độc lập plugin. Sau sửa Step Slider: `.entry-content .wp-block-skvn-marine-step-slider.skvn-step-slider.alignfull` trong `src/step-slider/style.css` (specificity `(0,4,0)`).
- **Audit 2026-11-19 (source, không chuyển hàng loạt):**

| Surface | Evidence | Owner đúng | Lượt này |
|---|---|---|---|
| Step Slider full-bleed | `block.json` align default `full`; PHP `get_block_wrapper_attributes` → `alignfull`; reset **đã** vào plugin CSS | Plugin block box | **Moved** |
| Theme canvas `.alignfull` | `style.css` `body.skvn-full-width-canvas .site-content .entry-content .alignfull` — canvas mọi block SKVN (từ 0.5.0; bump specificity uncommitted 2026-11-19 để thắng GP `(0,3,1)`). Không phải chrome Step Slider | Theme canvas | **Keep** |
| Slider (`skvn-marine/slider`) | `slider-render.php` ~403 hard-code `alignfull`; `block.json` default `wide`; plugin CSS không neutralize GP | Plugin reset (list) | List only |
| Product/Post Collection | `collection/controls.tsx` `contentWidth===full` → `alignfull`; không có plugin GP reset | Plugin reset khi Full | List only |
| Product Category Grid | `block.json` align default `wide`; GP `.alignwide` cùng math `-40/+80` | Plugin hoặc canvas (wide) | List only |
| Feature Showcase | `supports.align` wide/full; không plugin GP reset | Plugin nếu dùng Full | List only |
| PDP related swap | Theme `inc/pdp-related.php` — DP-11 / tension 1.4.0 | Plugin (1.4.0) | Already tracked |
| Card Grid chrome | Theme `style.css` ~1779 `.wp-block-skvn-marine-card`; `src/card-grid/` không có `style.css` | Plugin chrome + theme SKVN enhance | List only |
| `--skvn-*` tokens | Plugin consume theme tokens | A13 token debt | Accepted debt |
| Theme preloader Hero | `inc/preloader.php` ~304 query `.skvn-slider--hero` | Theme site shell (OK) | N/A |

- **Fixed (source 2026-11-19):** plugin Step Slider reset; GLOBAL A13; AGENTS.md Marine Blocks; CONVENTION; canvas decision amendment; css-layout-safety. **Chưa runtime PASS.** Cần `npm run build` plugin rồi upload **plugin** (không cần chờ theme cho overflow block này).
- **Casebook:** `docs/debug-casebook/PITFALLS.md` Pitfall 13.

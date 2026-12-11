# V1 / 1.3.25 — WP1–WP5 — Plan thực thi chi tiết

Created: **2026-11-24**.
Status: **SOURCE DONE WP1–WP4 (2026-11-24) — chưa runtime PASS, chưa build human.** WP5 chưa làm. WP6 giữ ngoài file này.
Current: **V1 / 1.3.25 — Plugin convention gap**.

Human **2026-11-24:** viết chi tiết các plan ngắn trong audit [084](084_VER_1_3_25_PLUGIN_CONVENTION_GAP_AUDIT.md) (WP1–WP5). WP6 giữ ở [089](089_VER_1_3_25_HOVER_MARKER_PRESET_CASCADE_REPAIR_PLAN.md) và [090](090_VER_1_3_25_WP6_HOVER_MARKER_CASCADE_EXECUTION_PLAN.md) — source WP6 đã có, không làm lại ở đây.

Prompt implement WP1–WP4: `docs/workflows/prompts/agent-handoff-1.3.25-wp1-wp5-implement.md`. Chỉ có hiệu lực khi human copy khối `text` cho agent. File này vẫn không phải lệnh code. WP5 không nằm trong prompt đó.

Baseline đọc **2026-11-24** trên source hiện tại. Số dòng dưới đây là số lúc viết plan. Trước khi sửa, implementer đối lại đúng dòng; nếu lệch, ghi dòng mới trong commit message, không chép số cũ khi selector đã đổi.

---

## 1. Mục tiêu và authority

Bốn gói còn thiếu source của milestone, cộng một gói hygiene có thể để sau:

| Gói | Việc | Mức |
|---|---|---|
| WP1 | Reset bleed GeneratePress trên hộp plugin của Slider, Collection, Feature Showcase, Category Grid | P0, PCA-01/02/03 + PCA-06 |
| WP2 | Chrome Accordion + Card/Card Grid đi cùng zip plugin, theme giữ bản enhance | P0, PCA-04/05 |
| WP3 | `SelectControl` không nhận giá trị ngoài danh sách; attribute optional có danh sách | PCA-11/12 |
| WP4 | Heading-number frontend qua `wp_enqueue_style`; panel document setting đã có resolver | PCA-09/10 |
| WP5 | Header `Tested up to`, `readme.txt` tối thiểu, comment `!important` Slider | PCA-14/15; có thể defer marketplace |

Authority đã có: SemVer **1.3.25 PATCH** (human 2026-11-19), current là 1.3.25 (2026-11-23), audit 084 chốt default khi chưa quyết (reset CSS trước, không đổi class PHP; copy chrome, không xóa theme). Chưa có: lệnh implement từng gói, lệnh build/commit/push.

Metadata theme/plugin/`package.json` **đã** là `1.3.25` tại thời điểm plan này. Không bump lại trong các gói này.

## 2. Đọc bắt buộc trước khi code (implementer)

1. `AGENTS.md` current + routing; `.context/GLOBAL.md` (A2, A13); `.context/MILESTONES.md` §1.3.25; `.context/TENSIONS_OPEN.md`; `.context/modules/PLUGIN_SKVN_MARINE_BLOCKS.md` [manual].
2. Audit 084 (findings PCA + tension table) và file này. WP6: không mở 089/090 trừ khi đụng nhầm file Hover Colors.
3. `.context/PITFALLS.md` đúng entry **DP-12** (WP1) và **DP-06 [CORRECTED]** (WP4, chỉ để không quy nhầm attribute). Không đọc hết file. Không digest sang `CONVENTION.md`.
4. `docs/standards/css-layout-safety-contract.md` cho WP1 (và WP2 vì có grid/width). `docs/standards/security-guidelines.md` cho WP4 (output CSS). `docs/standards/block-ui-editor-ux-technical-review-contract.md` khi ghi requirement.
5. Convention: **L0** (Chỉ mục + 0.1–0.5) + hàng của gói đang code. WP1/WP2: A9, A9.1, A9.3, A1–A3. WP3: A5.11, A5.10, A5.2. WP4: A3 (enqueue). Không đọc hết `CONVENTION.md`.
6. Mẫu reset đã đúng, **chỉ đọc**: `src/step-slider/style.css` dòng 7–20. Không sửa file Step Slider / step-slide / step-slider-render.

Khối “Đã đọc” khi giao code: ghi L0 + đúng mục của gói đó, không chép cả năm gói nếu commit chỉ một gói.

## 3. Phạm vi chung

**Thứ tự:** WP1 → WP2 → WP3 → WP4. WP5 chỉ khi human gọi riêng hoặc nói gộp hygiene. Mỗi gói một commit `feature patch:`. Runbook là commit `docs:` riêng, không trộn vào commit CSS/PHP.

**Cấm mọi gói:**

- `themes/generatepress/**`
- `src/step-slider/**`, `src/step-slide/**`, `modules/step-slider-render/**`
- File WP6: `src/core-controls/button-hover/**`, `modules/core-control/features/button-hover.php`, contract CSS extension, inventory HMGP
- Global replace `skvn`
- `100vw`, `-50vw`, `overflow-x` trên tổ tiên để che bleed
- Selector mới có `body.skvn-full-width-canvas`
- Xóa rule theme `style.css`
- Đổi `save` / class frontend / default `align` / default `contentWidth` (A5.10). Reset là CSS, không phải migration
- Agent không chạy `npm run build` / `php -l`

**PCA để nguyên, không sửa trong WP1–WP5:**

- PCA-07 `overflow-x: hidden` trên `.skvn-collection__carousel` khi Swiper ready (`src/collection/style.css` ~249). Không đụng rule đó.
- PCA-08 `@import` Inter đầu `src/slider/style.css`. Tension OPEN 2026-06-12. Giữ dòng import.
- PCA-16 logical properties, PCA-17 hex eyebrow, PCA-18 TextControl heading, PCA-19 `allowReset`, PCA-20 hex hover, PCA-21 `uninstall.php`.

---

## 4. WP1 — Reset alignfull / alignwide trong CSS plugin

### 4.1 Cơ chế (đếm lại 2026-11-24)

GeneratePress inline, ghi tại DP-12:

```text
.entry-content .alignwide,
body:not(.no-sidebar) .entry-content .alignfull {
  margin-left: -40px;
  width: calc(100% + 80px);
  max-width: calc(100% + 80px);
}
```

- Nửa `.alignfull`: `(0,3,1)` vì có `body:not(.no-sidebar)`.
- Nửa `.alignwide`: `(0,2,1)`.

Mẫu Step Slider đã thắng bằng bốn class `(0,4,0)`: `.entry-content` + `.wp-block-…` + class hộp + `.alignfull`, property chỉ `box-sizing`, `margin-left: 0`, `margin-right: 0`, `max-width: none`, `width: 100%`. A9.3: ngoại lệ specificity chỉ cho đúng selector reset này, và phải có comment ghi bleed của ai. Reset **không** đưa vào `editor.css` (A9.3 câu cuối).

Theme canvas `body.skvn-full-width-canvas … .alignfull` giữ nguyên. Trên site SKVN hai lớp cùng `width: 100%; margin: 0`. Plugin không phụ thuộc class canvas.

### 4.2 Class thật trên wrapper (không đổi PHP)

| Block | Wrapper | Khi nào có align |
|---|---|---|
| Slider | `get_block_wrapper_attributes` + class `skvn-slider` (`slider-render.php` 403, 427–435) | PHP **luôn** nối chuỗi `alignfull`. Attribute `align` default `wide` (`src/slider/block.json` 73–76) vẫn có thể thêm `alignwide` qua wrapper. Bleed hiện tại là rule `.alignfull`. |
| Product Collection | class `skvn-collection` + `skvn_marine_blocks_collection_width_class()` (`product-collection.php` 28–38, `cards.php` 1005–1013) | `contentWidth === 'full'` → `alignfull`; `'wide'` → `alignwide`; thiếu hoặc `normal` → không class. Không thêm default `contentWidth`. |
| Post Collection | cùng hàm width (`post-collection.php` 39) | Cùng map. |
| Feature Showcase | `get_block_wrapper_attributes` + `skvn-feature-showcase` (`feature-showcase-render.php` 122–137, 204–216) | `supports.align` là `wide`/`full`, không default. Không có attribute align thì không reset. |
| Category Grid | class `skvn-category-grid` (`category-grid/render.php` 176) | `align` default `wide` (`block.json` 12–15) → `alignwide` trên block chưa lưu khác. |

**Không sửa** `slider-render.php`. Gỡ `alignfull` cứng đụng markup đã lưu và A5.10. Default 084: reset CSS trước.

### 4.3 File được sửa (4)

Thêm khối comment + selector **đầu file**, ngay sau comment mở đầu nếu file đã có comment (Slider: **sau** dòng `@import` Inter, không xóa import).

Property của mọi selector, không thêm property khác:

```css
	box-sizing: border-box;
	margin-left: 0;
	margin-right: 0;
	max-width: none;
	width: 100%;
```

Comment bắt buộc, một lần trên mỗi file: GeneratePress inline `(0,3,1)` / `(0,2,1)` như §4.1; theme canvas không nằm trong zip; bốn class `(0,4,0)`; không `100vw` / `-50vw` / `overflow-x` / trừ header. Trỏ plan 092 và DP-12.

**`src/slider/style.css`**

```css
.entry-content .wp-block-skvn-marine-slider.skvn-slider.alignfull,
.entry-content .wp-block-skvn-marine-slider.skvn-slider.alignwide {
```

Cặp `.alignwide` phòng khi sau này PHP thôi hard-code `alignfull`. Hôm nay rule `.alignfull` là rule đang thắng bleed.

**`src/collection/style.css`**

```css
.entry-content .wp-block-skvn-marine-product-collection.skvn-collection.alignfull,
.entry-content .wp-block-skvn-marine-post-collection.skvn-collection.alignfull,
.entry-content .wp-block-skvn-marine-product-collection.skvn-collection.alignwide,
.entry-content .wp-block-skvn-marine-post-collection.skvn-collection.alignwide {
```

Không sửa rule carousel `overflow-x` phía dưới.

**`src/feature-showcase/style.css`**

```css
.entry-content .wp-block-skvn-marine-feature-showcase.skvn-feature-showcase.alignfull,
.entry-content .wp-block-skvn-marine-feature-showcase.skvn-feature-showcase.alignwide {
```

**`src/product-category-grid/style.css`**

```css
.entry-content .wp-block-skvn-marine-product-category-grid.skvn-category-grid.alignfull,
.entry-content .wp-block-skvn-marine-product-category-grid.skvn-category-grid.alignwide {
```

Giữ comment container-query sẵn có. Không thêm negative margin.

CSS ba file đầu đã vào bundle `skvn-marine-blocks-editor` (`src/index.ts` import feature-showcase + collection; slider qua `src/slider/view.ts`) và đã được gắn `style_handles` (`skvn-marine-blocks.php` 404–405, 451–452, 456–461). Category grid cùng handle đó (456–461). Không đăng ký handle mới cho WP1.

### 4.4 Ngoài WP1

Không đổi `block.json`, không đổi `contentWidth`, không đổi editor align của Step Slider, không sửa theme `style.css`.

### 4.5 Kiểm

Sau build của human, trang có scrollbar dọc, theme SKVN **tắt** hoặc không có `body.skvn-full-width-canvas` (theme khác còn GeneratePress). `getComputedStyle` trên đúng wrapper:

- Slider: `marginLeft === '0px'`, `width` không phải `calc(100% + 80px)`.
- Một Collection `contentWidth=full` và một Feature Showcase align full: cùng tiêu chí.
- Category Grid align wide: `marginLeft === '0px'`.
- Collection `contentWidth` trống: không có `.alignfull`/`.alignwide`, bề ngang khác block full (Normal vẫn khác Full).
- `documentElement.scrollWidth <= clientWidth`.

Chưa có evidence đó thì ghi Chờ kiểm chứng, không PASS.

---

## 5. WP2 — Chrome Accordion và Card Grid trong zip plugin

### 5.1 Vì sao không import vào `src/index.ts`

`src/index.ts` không import CSS accordion/card. `register_block_type` hiện gắn:

- Accordion và Card: `style_handles` **chỉ** `skvn-marine-blocks-motion` (`skvn-marine-blocks.php` 484–488).
- Card Grid: không có `style_handles` / `editor_style_handles`.

Chrome đang chỉ có trong theme `style.css`. Import CSS vào `index.ts` đổ vào bundle editor dùng chung (slider, collection, showcase). Gắn cả bundle đó vào mọi trang Accordion vi phạm ranh giới bundle (contract extension Quy tắc 3; A3). Làm theo mẫu spacer: file trong `assets/css/`, `wp_register_style` + `filemtime`, handle riêng (`skvn-marine-blocks.php` 330–338).

Không xóa rule theme. Site SKVN vẫn enhance bằng theme; site chỉ có plugin dùng bản trong zip. Hai bản cùng selector: không đổi giá trị đã copy, để không tranh geometry.

### 5.2 File

| # | File | Việc |
|---|---|---|
| 1 | `wp-content/plugins/skvn-marine-blocks/assets/css/accordion.css` | Mới |
| 2 | `wp-content/plugins/skvn-marine-blocks/assets/css/card-chrome.css` | Mới. Dùng cho cả `card` và `card-grid` |
| 3 | `wp-content/plugins/skvn-marine-blocks/skvn-marine-blocks.php` | Đăng ký 2 handle; **nối** vào style hiện có, không thay handle motion |

Không sửa `src/accordion/edit.tsx`, `save`, `block.json` attributes. Không thêm `require` PHP mới.

### 5.3 Nội dung copy

Header mỗi file: nguồn `wp-content/themes/skvn-marine/style.css`, số dòng, ngày, “theme giữ nguyên; bản này là chrome khi không có theme”.

**`accordion.css`** — copy nguyên rule theme dòng **236–298** (từ `.skvn-accordion` đến `.skvn-accordion__panel > :last-child`). Không copy nút hay block khác quanh đó.

**`card-chrome.css`** — copy đúng các khúc sau, không copy author/quote (2063+) vì `src/card/save.tsx` không phát class đó:

- `.skvn-card` gốc: theme **227–234**
- Grid và modifier grid/card mà save phát ra: **1772–1948** (qua `.skvn-card--image-inset img`)
- Hai media query **chỉ** phần `.skvn-card-grid`: **2612–2618** và **2620–2631**. Không kéo `.skvn-trust-strip__item` ở 2633.

Class plugin thực sự phát (`card-grid/save.tsx`, `card/save.tsx`): `skvn-card-grid`, `--{n}`, `--mobile-{n}`, `--gap-*`, `--card-style-*`, `--inset-*`, `--content-*`, `--equal-heights`, `skvn-card`, `--featured`, `--process-step`, `--pricing`, `--image-full-bleed`, `--image-inset`, `skvn-card__step-number`.

### 5.4 Fallback token

Theme định nghĩa token ở `style.css` 19–72. Plugin-only không có các biến đó. Mỗi `var(--skvn-…)` trong bản copy thêm fallback literal đúng giá trị theme, dạng `var(--skvn-color-white, #ffffff)`.

| Biến | Fallback |
|---|---|
| `--skvn-color-white` | `#ffffff` |
| `--skvn-color-blue-950` | `#082f49` |
| `--skvn-color-blue-900` | `#0c4a6e` |
| `--skvn-color-sky-50` | `#f0f9ff` |
| `--skvn-color-mint-100` | `#ddfaf4` |
| `--skvn-accent-support` | `#ddfaf4` (theme dòng 40 trỏ mint-100) |
| `--skvn-radius-card` | `8px` |
| `--skvn-shadow-card` | `0 10px 30px rgba(8, 47, 73, 0.1)` |
| `--skvn-content-width` | `760px` |
| `--skvn-wide-width` | `1200px` |

`--skvn-shadow-card-hover` được dùng ở theme dòng 1883 nhưng **không** có định nghĩa trong `style.css` hay `theme.json` (grep 2026-11-24). Trong bản plugin viết `var(--skvn-shadow-card-hover, 0 10px 30px rgba(8, 47, 73, 0.1))` — cùng literal với `--skvn-shadow-card`. Không đặt màu mới.

`display: grid !important` (theme 1774) và `flex`/`width: unset !important` (1785) **giữ**, kèm comment: đè flex của `core/columns` trên cùng element, copy từ theme, không phải reset width. Không thêm `!important` mới.

### 5.5 Đăng ký handle

Ngay cạnh đăng ký spacer, cùng kiểu `plugins_url` + `filemtime`, dependency **rỗng** (không bắt `skvn-marine-style`):

- `skvn-marine-accordion`
- `skvn-marine-card-chrome`

Trong vòng `register_block_type`:

- `accordion`: `style_handles` = `skvn-marine-blocks-motion` (nếu đang registered) **rồi** `skvn-marine-accordion`. Thêm `editor_style_handles` cùng handle accordion (giữ editor script sẵn có).
- `card`: nối `skvn-marine-card-chrome` phía sau motion, không gỡ motion. Editor handle cùng file chrome.
- `card-grid`: `style_handles` và `editor_style_handles` = `skvn-marine-card-chrome` only.

Handle chỉ enqueue khi block đó có trên trang (cơ chế `style_handles` của block), không enqueue global ở `wp_enqueue_scripts`.

### 5.6 Kiểm

Build + zip: `unzip -l` thấy `assets/css/accordion.css` và `assets/css/card-chrome.css`.

Trang chỉ plugin, theme không phải SKVN (GeneratePress child trống hoặc theme mặc định, miễn không load `skvn-marine/style.css`):

- Accordion có nền, viền, radius, heading đậm. Tone Fresh/Trust/Navy đổi nền. Width Wide/Full đổi `max-width`.
- Card Grid 3 cột trên desktop, 2 cột ≤1024px, 1 cột ≤640px, `--mobile-2` giữ 2 cột ở ≤640px.
- Card featured / process-step / ảnh full-bleed vẫn có khung khi không có theme.
- Bật lại theme SKVN: không vỡ (hai lớp cùng rule). Không xóa CSS theme để “chứng minh”.

---

## 6. WP3 — SelectControl và danh sách attribute optional

### 6.1 Không đổi schema

Không thêm `default` cho attribute đang cố ý không có default. Thêm default là đổi nghĩa nội dung đã lưu (A5.10). Fallback chỉ ở **giá trị đưa vào control**, không `setAttributes` trong render hay `useEffect` (mở block sẽ làm dirty hàng loạt).

Danh sách optional đã thấy 2026-11-24 — implementer grep lại `block.json` không có `default` trước khi sửa, bổ sung dòng nếu có attr mới, không xóa dòng này:

| Attribute | Nơi | Khi vắng / sai | Gói này |
|---|---|---|---|
| `contentWidth` | product-collection + post-collection `block.json` | Không class align = Normal. PHP `collection_width_class` trả `''`. Control đã `\|\| 'normal'` (`controls.tsx` 423) | Giữ. Không thêm default JSON |
| `specValuesLimit` | product-collection `block.json` | Số optional | Không thêm default. Nếu control số không có nhánh rỗng thì ghi trong danh sách, không bịa số |
| `actionGapPx` | product-category-grid `block.json` 152–154 | Rỗng = chưa đặt gap px. `actionWidthPercent` **đã** default 50 | Không thêm default |
| `tabletHeight`, `mobileHeight` | responsive-spacer `block.json` 17–21 | Rỗng = kế thừa desktop | Không thêm default |

Accordion `tone`/`spacing`/`width`, Card Grid `gap`/`inset`/`cardStyle`/`contentAlign`, Slider các enum điều hướng **đã có** default trong `block.json`. Vẫn bọc SelectControl: nội dung đã lưu có thể mang chuỗi ngoài danh sách (A5.11 test case 3).

### 6.2 Helper

File mới `src/shared/select-value.ts`:

```ts
export function selectControlValue(
	value: string | undefined,
	options: ReadonlyArray< { value: string } >,
	fallback: string
): string {
	if ( value && options.some( ( option ) => option.value === value ) ) {
		return value;
	}
	if ( options.some( ( option ) => option.value === fallback ) ) {
		return fallback;
	}
	return options[ 0 ] ? options[ 0 ].value : '';
}
```

Hàm thuần. Không gọi `setAttributes`. Fallback của mỗi control = `default` trong `block.json` của attribute đó.

Slider `arrowStyle`: danh sách phụ thuộc `arrowPosition` (`arrowStyleOptions` trong `src/slider/editor/navigation-options.ts`). Fallback `'circle'` chỉ dùng khi `'circle'` còn trong danh sách đang truyền; không thì phần tử đầu. Không nới điều kiện pill / side-center.

### 6.3 File sửa

| File | Việc |
|---|---|
| `src/shared/select-value.ts` | Helper trên |
| `src/accordion/edit.tsx` | Ba `SelectControl` 65–83. Fallback `default` / `md` / `content`. Không đụng `TextControl` heading (PCA-18, ngoài gói) |
| `src/card-grid/edit.tsx` | Bốn `SelectControl` 99–128. Fallback `md`, `md`, `default`, `left` — đối `block.json` trước khi ghi |
| `src/slider/edit.tsx` | Mọi `SelectControl` đang `value={attributes.*}` (127–137 và các control cùng kiểu phía dưới). Không đổi Toggle, không đổi options |
| `src/collection/controls.tsx` | Chỉ control còn truyền `attributes.*` trần. Control đã có `\|\| 'normal'` / `\|\| '3-2-1'` chuyển sang helper cùng fallback, không đổi nghĩa |

Năm file đúng trần một gói. Không sửa `block.json`.

### 6.4 Kiểm

Ba case A5.11, không cần site onsite:

1. Attribute thiếu: control hiện đúng option default, block không invalid.
2. Giá trị hợp lệ: giữ nguyên sau update.
3. Chuỗi lạ: control hiện default, attribute đã lưu **chưa** bị ghi đè cho đến khi người dùng đổi control.

Có thể là test node nhỏ gọi `selectControlValue`, hoặc kiểm tay trên một block. Ghi cách đã chạy trong commit. Không coi grep là test case 1–3.

---

## 7. WP4 — Enqueue heading-number

### 7.1 Frontend

`modules/core-control/features/post-heading-numbers.php`:

- Bỏ `add_action( 'wp_head', … )` dòng 23 và phần `echo '<style id="skvn-heading-number">'` trong `skvn_marine_blocks_heading_number_frontend` (84–96).
- Gắn `wp_enqueue_scripts`.
- Giữ `is_singular( 'post' )`.
- Giữ `skvn_marine_blocks_heading_number_css()` — chuỗi vẫn chỉ literal depth/style, không nối input người dùng.
- Đăng ký handle rỗng rồi inline, cùng kiểu editor ở dòng 115–117:

```php
wp_register_style( 'skvn-heading-number', false, array(), null );
wp_enqueue_style( 'skvn-heading-number' );
wp_add_inline_style( 'skvn-heading-number', $css );
```

Dependency rỗng: numbering không cần `style.css` của theme. Không `echo`. Xóa comment phpcs ignore của dòng echo vì dòng đó hết.

Editor (`enqueue_block_editor_assets`, handle `skvn-heading-number-editor`) giữ nguyên.

Một file. Không đổi option `skvn_heading_number`, không đổi selector `.single-post .entry-content` / `.editor-styles-wrapper`.

### 7.2 PluginDocumentSettingPanel — không sửa source

Audit 084 ghi `panel.tsx` import từ `@wordpress/components`. Source **2026-11-24** không còn vậy. Cả `src/pdp-related/panel.tsx` và `src/product-design/panel.tsx` import `PluginDocumentSettingPanel` từ `src/shared/plugin-document-setting-panel.tsx`. Resolver đọc lần lượt `wp.editor`, `wp.editPost`, `wp.components`; thiếu cả ba thì render `null` (file shared, dòng 26–47). DP-06 bản đã đính chính: tên component trước, attribute sau.

WP4 **không** viết lại hai panel. Việc còn là kiểm trên WordPress đích (human, Console trong editor):

```js
( {
	editor: typeof wp.editor?.PluginDocumentSettingPanel,
	editPost: typeof wp.editPost?.PluginDocumentSettingPanel,
	components: typeof wp.components?.PluginDocumentSettingPanel,
} )
```

Một trong ba là `"function"` → resolver đủ, ghi evidence, không code thêm. Cả ba `"undefined"` → dừng, không đoán package thay thế trong cùng lượt.

### 7.3 Kiểm

Trang single post, feature heading number bật: document có stylesheet handle `skvn-heading-number` (inline), không còn thẻ `<style id="skvn-heading-number">` in từ `wp_head`. Editor post vẫn có `skvn-heading-number-editor`. Trang không phải single post: handle frontend không có.

---

## 8. WP5 — Hygiene phát hành (defer được)

Không chặn đóng phần P0 (WP1, WP2) và không bắt buộc cùng commit với WP3/WP4. Làm khi human gọi, hoặc lúc chuẩn bị zip marketplace.

| Việc | Chi tiết |
|---|---|
| `Tested up to` | Thêm vào header `skvn-marine-blocks.php`. Giá trị = phiên bản WordPress human xác nhận (`wp core version` trên runtime local hoặc site đích). **Không điền số trong plan này.** |
| `readme.txt` | Tối thiểu ở root plugin: tên, mô tả ngắn, `Requires at least: 6.5`, `Requires PHP: 7.4`, `Stable tag` khớp header `1.3.25`, `Tested up to` cùng số vừa chốt. Không viết listing marketplace |
| PCA-14 | Trên `src/slider/style.css` rule `.skvn-slide { width: 100% !important }` (~21–23): thêm comment rằng declaration đè width inline của Swiper lúc chưa `.skvn-slider--initialized`. Không gỡ `!important` trong gói này |
| Không làm | RTL (PCA-16), gỡ Inter (PCA-08), `uninstall.php` (PCA-21) |

---

## 9. Runbook

Tạo khi bắt đầu code, commit docs riêng: `docs/testing/plugin-convention-gap-1.3.25.md`.

Cấu trúc onsite-first: URL (local `http://localhost:8080` + trang onsite, human điền), setup, bước, expected, pass/fail, evidence. Case:

| ID | Gói | Expected ngắn |
|---|---|---|
| T-W1 | WP1 | Plugin-only hoặc không class canvas: Slider, Collection full, Showcase full, Category wide không còn margin −40px / width `calc(100% + 80px)`. Normal collection vẫn khác full. Ảnh + `getComputedStyle` |
| T-W2 | WP2 | Không stylesheet theme SKVN: Accordion và Card Grid vẫn có chrome §5.6. Có theme: không regress. Ảnh hai môi trường |
| T-W3 | WP3 | Ba case A5.11 §6.4 |
| T-W4 | WP4 | Handle `skvn-heading-number` trên single post; Console ba đường `PluginDocumentSettingPanel` |
| T-W5 | WP5 | Chỉ khi gói được làm: header + readme cùng một số `Tested up to` |

Thiếu evidence của case nào thì case đó Chờ kiểm chứng. Không PASS chung cho cả milestone.

## 10. Requirement record

| ID | Nhóm | Hành vi mong đợi | Hiện trạng 2026-11-24 | Sửa | Kiểm |
|---|---|---|---|---|---|
| WP1-TECH-01 | Technical | Hộp Slider/Collection/Showcase/Category tự thắng bleed GP | Chưa có selector reset. Slider PHP vẫn `alignfull` | §4.3 CSS only | T-W1 |
| WP1-TECH-02 | Technical | Không đổi class đã lưu | `alignfull` cứng + `contentWidth` không default | Không sửa PHP/JSON | Diff không đụng `slider-render.php` / `block.json` |
| WP2-UI-01 | Block UI | Accordion và card có chrome khi zip plugin không kèm theme | CSS chỉ theme 236–298 và 227–234, 1772–1948, 2612–2631 | §5 | T-W2 |
| WP2-TECH-01 | Technical | Handle riêng, không kéo bundle editor | Accordion/Card chỉ motion; Card Grid không style handle | §5.5 | Network: request CSS accordion/card-chrome, không phụ thuộc cả `style-index` cho riêng hai block này |
| WP3-UX-01 | Editor UX | SelectControl không nhận `undefined` hoặc chuỗi ngoài list | Accordion/Card/Slider truyền thẳng attribute; Collection một phần đã có `\|\|` | §6 | T-W3 |
| WP3-TECH-01 | Technical | Optional attr có danh sách; không thêm default | Bảng §6.1 | Giữ schema | Diff `block.json` rỗng ở gói này |
| WP4-TECH-01 | Technical | Heading number qua enqueue | `wp_head` + echo style, dòng 23 và 95 | §7.1 | T-W4 |
| WP4-TECH-02 | Technical | Tên panel tồn tại trên WP đích | Resolver shared đã có; chưa có log Console | Không sửa panel trừ khi cả ba undefined | T-W4 |
| WP5-REL-01 | Technical | Header + readme đủ cho phát hành | Không `Tested up to`, không `readme.txt` | §8 khi được gọi | T-W5 |

## 11. Acceptance checklist (lúc code)

- [ ] Mỗi gói ≤ 5 file source, hoặc lý do trong commit
- [ ] Khối Đã đọc đúng gói
- [ ] WP1 không có `body.skvn-full-width-canvas`, `100vw`, `-50vw` trong rule mới
- [ ] WP1 không sửa `slider-render.php` và không sửa Step Slider
- [ ] WP2 không xóa CSS theme; handle không thay thế motion
- [ ] WP2 fallback token đúng bảng §5.4
- [ ] WP3 không `setAttributes` để “sửa” giá trị cũ; không thêm default JSON
- [ ] WP4 không `echo` style; CSS heading không nối input
- [ ] Không sửa GeneratePress; không sửa file WP6
- [ ] Runbook tồn tại trước khi human chạy T-W1–T-W4
- [ ] Human build/lint; agent không chạy

## 12. Lệnh human chạy sau khi có source (không chạy trong lượt lưu plan)

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

WP2 thêm kiểm zip còn `assets/css/accordion.css` và `assets/css/card-chrome.css`.

## Đã đọc (lượt viết plan 2026-11-24)

```text
Đã đọc: L0 (Chỉ mục đọc + 0.1–0.5 qua giao thức; không đọc hết CONVENTION.md), A5.10, A5.11, A9.1, A9.3, A3 (enqueue MUST)
Phân loại: planning thực thi — CSS frontend/width (WP1/WP2) + attribute/SelectControl (WP3) + enqueue (WP4)
Tín hiệu mở rộng: alignfull → A9.3; không attribute mới; không output path mới ngoài inline style WP4 (security: CSS literal only)
Recipe: không (chưa code)
Gate đã chạy: không — plan only
Ngoài chỉ mục: css-layout-safety-contract (Alignment, Overflow, Decision tree); DP-12; mẫu step-slider/style.css 7–20 (read-only); source line đã trích trong §§4–7
```

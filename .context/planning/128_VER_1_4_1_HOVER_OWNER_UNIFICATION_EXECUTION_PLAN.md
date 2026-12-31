# Plan — Hover Owner Unification (Option C): Grid `lift-border` × Card `hover-lift`

Ngày: 2026-12-30
Milestone: 1.4.1 (scope addition trong workstream Card Grid Stage 2 — human duyệt Option C cùng ngày)
Loại: Execution plan (mechanism change, có sửa `motion.css`).
Nguồn: research `docs/ideations/cards/marine-blocks-hover-owner-conflict-research-2026-12-30.md`
(handoff `...-handoff-2026-12-30.md`), review findings `.context/planning/127_VER_1_4_1_CARD_GRID_STAGE_2_GROUP_A_CODE_REVIEW.md` (R5).

**Premise lật đổ (ghi rõ):** D7.1 plan 122 ("không sửa motion.css") áp cho repair specificity A3 thời điểm đó. Giờ cả hai hệ đều là code plugin của mình và conflict là cấu trúc (JS-gated vs pure CSS), nên lật premise **chỉ trong phạm vi preset `hover-lift`**. Entrance presets (`fade-up`, `fade-in`) không đụng. Pivot atomic theo contract: bỏ cơ chế cũ + thêm cơ chế mới trong cùng commit.

## 0. UNKNOWN đã đóng (research input)

| Câu hỏi | Kết quả | Bằng chứng |
|---|---|---|
| Devices detection là viewport hay UA/touch? | **Viewport-width** → media query thuần CSS thay được y nguyên semantics | `src/shared/motion.ts:7–11` — `DEVICE_QUERIES`: desktop `≥1024px`, tablet `768–1023px`, mobile `≤767px` |
| `hover-lift` dùng ở block nào khác? | Chỉ `card` (`motionPreset` option duy nhất) | grep `hover-lift` toàn `src/` |
| `motion.css` load ở editor? | **Không** — card chỉ có `editor_style_handles = [card-chrome]` | `marine-blocks.php:724–744` |
| Thứ tự load frontend (card block)? | `marine-blocks-motion` **trước** `skvn-marine-card-chrome` (appended sau) | `marine-blocks.php:728,736` |
| Devices serialize thế nào? | Space-separated: `data-skvn-motion-devices="desktop tablet"` | `card/save.tsx:44–51`, `shared/motion.ts:17–25` |

Hệ quả thiết kế: pure-CSS hover-lift đặt trong **`card-chrome.css`** (file duy nhất load cả editor lẫn frontend, và load sau `motion.css` ở frontend).

## 1. Mục tiêu

Một owner cho hover transform/border/shadow/transition trên Card:

```text
Grid hoverPreset = lift-border
  → Grid owns transform (−6px) + border + shadow + transition cho mọi direct Card children.
  → Card legacy hover-lift bị ignore (thua specificity, không cần gate attribute).
  → Inspector ẩn/disable "Hover lift" khi card nằm trong grid lift-border (mọi variant).

Grid hoverPreset = none hoặc ngoài Grid
  → Card hover-lift owns transform (−0.35rem, 200ms) bằng pure CSS theo attribute.
  → Preview editor ≡ frontend (không cần view script).
```

## 2. Files cần sửa

| File | Thay đổi |
|---|---|
| `src/card/edit.tsx` | (1) mirror `data-skvn-motion*` vào `useBlockProps` (giống save). (2) `useSelect` detect ancestor card-grid `hoverPreset=lift-border` → ẩn/disable option Hover lift + help text. |
| `src/card/save.tsx` | **Không đổi** (giữ nguyên markup → không cần deprecation). |
| `src/card-grid/edit.tsx` | Không đổi logic; chỉ nếu cần help text Summary. |
| `assets/css/card-chrome.css` | Thêm pure-CSS hover-lift (consumer + devices MQ + transition); đổi grid transform rules: bỏ gate `:not([data-skvn-motion])`, nâng specificity thành owner. |
| `src/motion.css` | Xóa block hover-lift (dòng 82–93). Entrance + reduced-motion + accordion giữ nguyên. |
| `docs/testing/card-grid-hover-owner-1.4.1.md` (mới) | Runbook + fixtures. |

Không sửa: `themes/generatepress/**`, theme `style.css`, `marine-blocks.php` (handles đã đúng), identity, `shared/motion.ts` (JS giữ cho entrance).

## 3. Thiết kế CSS (code notes)

### 3.1 Grid owner rules (card-chrome.css) — bỏ gate, nâng specificity

Đổi từ `:where(...)` (0,1,0)/(0,2,0) thành selector chủ quyền (0,3,0):

```css
@media (hover: hover) and (pointer: fine) {
	.skvn-card-grid--hover-lift-border .skvn-card:hover {
		transform: translateY(-6px);
		border-color: var(--skvn-card-border-hover, ...);
		box-shadow: var(--skvn-card-shadow-hover, ...);
	}
}
.skvn-card-grid--hover-lift-border .skvn-card { transition: border-color 220ms ease, box-shadow 220ms ease, transform 220ms ease; }
/* focus-within tương ứng, cùng specificity */
```

- Bỏ `:where()` ở các rule transform của grid và bỏ gate `:not([data-skvn-motion="hover-lift"])` (cả hover lẫn focus-within). Specificity (0,3,0) thắng card fallback (0,2,0) và theme duplicate (0,2,0 — diagnose 125). Đúng Quy tắc 1 contract: so với theme rule mạnh nhất, plugin ≥.
- Reduced-motion: giữ `@media (prefers-reduced-motion: reduce)` hiện có, nâng selector khớp mới; `motion.css` reduced rule `[data-skvn-motion] { transform:none !important }` vẫn phủ card attr.

### 3.2 Card hover-lift pure CSS (card-chrome.css) — fallback khi grid không own

```css
/* Hover lift — attribute-driven, no JS. Legacy parity: -0.35rem / 200ms. */
.skvn-card[data-skvn-motion="hover-lift"] {
	transition: box-shadow 200ms ease-out, transform 200ms ease-out;
}

@media (hover: hover) and (pointer: fine) {
	.skvn-card[data-skvn-motion="hover-lift"][data-skvn-motion-devices~="desktop"]:hover {
		transform: translateY(-0.35rem);
	}
}

@media (hover: hover) and (pointer: fine) and (min-width: 1024px) { /* desktop — hoặc gộp MQ */
	...
}
```

Cấu trúc MQ devices (giữ đúng `DEVICE_QUERIES`):

```css
@media (hover: hover) and (pointer: fine) {
	@media (min-width: 1024px) {
		.skvn-card[data-skvn-motion="hover-lift"][data-skvn-motion-devices~="desktop"]:hover { transform: translateY(-0.35rem); }
	}
	@media (min-width: 768px) and (max-width: 1023px) {
		.skvn-card[data-skvn-motion="hover-lift"][data-skvn-motion-devices~="tablet"]:hover { transform: translateY(-0.35rem); }
	}
	@media (max-width: 767px) {
		.skvn-card[data-skvn-motion="hover-lift"][data-skvn-motion-devices~="mobile"]:hover { transform: translateY(-0.35rem); }
	}
}
```

(Nested media như trên chỉ hợp lệ CSS Nesting; nếu build target không hỗ trợ → tách thành 3 block MQ phẳng, mỗi block gồm `hover+pointer+width`. Chốt khi code — ưu tiên 3 block phẳng cho tương thích.)

- Specificity: card fallback (0,2,0 + attr (0,1,0)... tính: `.skvn-card` class + `[data-skvn-motion]` attr + `:hover` + `[data-skvn-motion-devices~]` attr = (0,4,0)? Đếm: class 1, attribute 2, pseudo-class 1 → (0,4,0). Cần kiểm lại khi code: nếu card rule (0,4,0) ≥ grid (0,3,0) thì grid **thua** — sai owner. **Giải pháp:** grid rule thêm một class/attr để vượt, hoặc hạ card rule bằng `:where()` quanh phần devices: `:where([data-skvn-motion-devices~="desktop"])` → (0,3,0) = grid → tie, order sau thắng → đặt card rules **trước** grid rules trong file. **Đây là điểm dễ sai nhất — khi code phải tính lại specificity từng rule và chứng minh grid ≥ card.** Cách chắc nhất: card rule dùng `:where()` cho cả attr devices (mục đích chỉ là filter, không phải owner), giữ core `.skvn-card[data-skvn-motion="hover-lift"]:hover` = (0,3,0) = grid (0,3,0), order: card trước, grid sau → grid thắng tie trong grid; ngoài grid không có grid rule → card thắng. Ghi chú này vào runbook evidence.
- Values giữ nguyên legacy (−0.35rem, 200ms) → nội dung hover-lift hiện có **ngoài** grid không đổi visual.
- **Behavior change khai báo:** legacy card hover-lift trước giờ mất transition border-color (shorthand legacy đè); sau đổi này card rule cũng không gồm border-color (giữ parity) — nhưng grid-owned card thì có 220ms. Ghi runbook.

### 3.3 Editor mirror (card/edit.tsx)

```tsx
const blockProps = useBlockProps({
	className: getCardClassName(attributes),
	...(hasMotion ? {
		'data-skvn-motion': attributes.motionPreset,
		'data-skvn-motion-devices': enabledDevices,
		'data-skvn-motion-trigger': attributes.motionTrigger,
	} : {}),
});
```
(logic `hasMotion`/`enabledDevices` tách thành helper dùng chung edit/save — hoặc duplicate y hệt save.tsx để tránh đụng save.)

- WP docs: wrapper attributes qua `useBlockProps` là path chuẩn; editor-only attrs không đụng save → không deprecation.
- Editor preview: card-chrome (chứa hover-lift mới) đã có `editor_style_handles` cho card → hover lift preview được trong canvas; devices MQ theo iframe width.

### 3.4 Inspector guard (card/edit.tsx)

- `useSelect` lấy ancestor chain (`getBlockRootClientId` + `getBlock`); nếu ancestor là `marine-blocks/card-grid` với `hoverPreset === 'lift-border'` → **disable** option "Hover lift" (SelectControl option disabled hoặc thay label) + help: "Grid hover (Lift + border) owns hover in this grid. Card hover lift is ignored here."
- Áp **mọi variant** (không chỉ editorial — D1 mở rộng theo research). Fallback: nếu detect lỗi/nested lạ → option hiện bình thường (không block).

### 3.5 motion.css — pivot

- Xóa `motion.css:82–93` (hover-lift transition + hover transform).
- Giữ nguyên: entrance rules, reduced-motion block, accordion.
- View script `marine-blocks-motion-view` giữ nguyên (entrance cần `skvn-motion-ready/active`); card vẫn đăng ký view script — không đổi PHP.

## 4. Edge cases (thiết kế xử lý, verify runtime)

| Case | Kết quả kỳ vọng |
|---|---|
| Legacy hover-lift card, không grid | Lift −0.35rem như cũ (parity) |
| Legacy hover-lift card trong grid `none` | Lift −0.35rem (card owns) |
| Legacy hover-lift card trong grid `lift-border` | Lift −6px (grid owns); border/shadow/transition grid |
| Editorial card trong grid lift-border | Grid owns; Inspector option disabled |
| Devices tắt hết (`data-skvn-motion-devices=""`) | Không lift ở bất kỳ đâu (đúng ý user), border/shadow hover grid vẫn chạy nếu grid bật; không dead-zone im lặng — Inspector help nói rõ |
| Reduced-motion | `transform: none` cả hai surfaces; border/shadow hover vẫn đổi (không animate) |
| Touch (no hover media) | Không lift, không sticky |
| `core/group` bọc card trong grid | Card rule vẫn match (`.skvn-card` bất kể ancestor); grid rule là descendant selector → vẫn owns. Fixture bắt buộc |
| Theme không active (zip standalone) | Hoạt động bình thường (dep `skvn-marine-style` tự bỏ qua) |
| Editor canvas hover | Grid lift −6px preview đúng; click-select không bị cản (không đổi pointer-events) |

## 5. Thứ tự thực hiện

1. Mirror `data-skvn-motion*` vào edit wrapper (helper chung edit/save).
2. Sửa grid owner rules trong `card-chrome.css` (bỏ gate, nâng specificity, transition một owner).
3. Thêm card hover-lift pure CSS + devices MQ vào `card-chrome.css` (đặt TRƯỚC grid rules trong file).
4. Xóa hover-lift block trong `motion.css` (atomic cùng commit với bước 2–3).
5. Inspector guard `useSelect` (disable option trong grid lift-border).
6. Runbook `docs/testing/card-grid-hover-owner-1.4.1.md` + fixtures theo §4 và research acceptance §9 (10 mục).
7. Build + PHP lint (human chạy); onsite verify theo runbook.

## 6. Acceptance (từ research §9, map vào runbook)

| ID | Kiểm tra | Evidence |
|---|---|---|
| HOV-01 | Legacy card trong grid lift-border: computed transform editor ≡ frontend (cùng −6px grid) | DevTools computed 2 surfaces |
| HOV-02 | Legacy card ngoài grid / grid `none`: editor ≡ frontend lift −0.35rem, không cần view-script class | Computed + DOM |
| HOV-03 | transition-property computed gồm cả border-color, box-shadow, transform trên card grid-owned | Computed style |
| HOV-04 | Devices tắt hết: behavior đúng §4, Inspector nói rõ | Editor + DOM |
| HOV-05 | Reduced-motion: transform none cả surfaces | Emulate media |
| HOV-06 | Touch/no-hover: không sticky lift | Mobile viewport |
| HOV-07 | Nội dung đã lưu mở không validation error (save markup không đổi) | Editor mở fixture cũ |
| HOV-08 | Theme active + theme inactive (zip) đều pass | 2 môi trường |
| HOV-09 | `core/group` giữa grid-card: behavior đúng §4, không accidental | DOM fixture |
| HOV-10 | Inspector: trong grid lift-border, Hover lift disabled cho mọi variant + reason text | Editor screenshot |

## 7. Quan hệ với các fix đang treo

- Review 127: R4=B đã duyệt (suppress `--tablet-2`); **R1, R2, R3, R6 chưa được duyệt** — vẫn treo, tách đợt riêng.
- Đợt này (Option C) và fix R1–R3 làm **commit riêng** (`feature patch:`) để revert độc lập theo convention repo.
- Thứ tự đề xuất: R1–R3 (review Group A) trước, Option C sau — cùng 1.4.1, cùng một lượt build cuối.

## 8. Rủi ro

- Specificity card vs grid (mục 3.2 ghi chú) — điểm sai cao nhất; chứng minh bằng computed trong runbook.
- Entrance regress: xóa nhầm rule khác trong motion.css — chỉ xóa đúng block 82–93.
- Theme duplicate rules thắng ở tie mới — card-chrome đã load sau theme (E5 dep) nên tie mới plugin thắng; verify HOV-08.
- Editor hover lift có thể đổi vị trí card khi đang hover trong canvas — chỉ transform, không đổi layout flow (transform không đẩy block khác) — chấp nhận, ghi runbook.

## Implementation log 2026-12-30

- `assets/css/card-chrome.css`: card hover-lift pure CSS (transition 200ms + 3 MQ devices theo `DEVICE_QUERIES` của `shared/motion.ts`, `:where()` trên attr devices giữ tier (0,3,0)) đặt TRƯỚC grid owner rules; grid owner rules bỏ `:where()` + bỏ gate `:not([data-skvn-motion])` — hover/focus-within gộp border+shadow+transform một rule; grid transition rule có thêm `:not(.skvn-motion-ready)` để không clobber entrance transition 450ms (motion.css load trước card-chrome, tie (0,2,0) sẽ thua sai); reduced-motion cho card fallback + grid.
- `src/motion.css`: xóa block hover-lift (transition + hover transform, cũ dòng 82–93); entrance/reduced-motion/accordion giữ nguyên. Comment ghi chuyển sang card-chrome.
- `src/card/edit.tsx`: mirror `data-skvn-motion`/`-devices`/`-trigger` vào `useBlockProps` (logic `hasMotion`/`enabledDevices` trùng save.tsx; save.tsx KHÔNG đổi → không deprecation); `useSelect` walk ancestor chain detect card-grid `hoverPreset === 'lift-border'` → disable option "Hover lift" trong Motion preset (mọi variant) + help text owner rule; fallback: không detect được thì option bình thường.
- Runbook: `docs/testing/card-grid-hover-owner-1.4.1.md` (HOV-01–10).
- Chưa chạy build/lint; human chạy theo workflow. Acceptance HOV-* Chưa làm cho tới khi onsite evidence.
- Phát hiện trong quá trình code: grid transition rule (0,2,0) ban đầu đè `.skvn-motion-ready` entrance transition (0,2,0, motion.css load trước) — đã fix bằng `:not(.skvn-motion-ready)`, ghi lại để review.

## Audit response 2026-12-31

Nguồn: `docs/testing/marine-blocks-card-grid-1-4-1-theme-dependency-audit-2026-12-31.md`.

Đã sửa cùng ngày:
- **Mục 1 (critical, dependency):** verify claim bằng core 7.2 `WP_Dependencies::all_deps()` — đúng, missing dep → drop (warning từ 6.9.1; WP cũ hơn bỏ qua lặng lẽ). Card-chrome giờ đăng ký rỗng ở `init` + dependency gắn điều kiện tại `wp_enqueue_scripts` p20 (`marine_blocks_card_chrome_theme_dependency`) — chấm dứt drop ở editor/theme-inactive, giữ E5 khi theme active. Correction tại plan 126.
- **Mục A (inline empty gap):** marker inline rỗng bị ẩn trừ khi manual label hoặc grid auto-index — cùng pattern 'above'.
- **Mục F (watermark overflow):** `overflow: hidden` trên card watermark (pattern process-step), harden không đụng layout.
- **Mục E:** KHÔNG narrow theo `.wp-block-paragraph` — core paragraph frontend không mang class block, narrow sẽ mất màu body; giữ contract declare (comment R6) + ghi usage guide.

Điểm còn mở — chờ human quyết:
- **Mục 2 (one-owner theme duplicate):** gỡ duplicate card rules khỏi theme `style.css` có rủi ro testimonial/pricing `.skvn-card` ngoài block (plan 126 đã né); cần quyết "theme required" hay tách file chrome riêng cho theme-side usages. Chưa làm.
- **Mục B (breakpoint 1024px):** hover device MQ từ `shared/motion.ts` (JS entrance contract) vs grid tablet MQ ≤1024 — lệch đúng 1px ở 1024. Đổi bên nào đều đụng saved content hoặc hai hệ phải đổi cùng nhau. Decision cần.
- **Mục C (group/mixed auto-index):** editorial-only counting là thiết kế (plan 123 §5); group wrapper + mixed grid cần fixture/runbook rõ và có thể thêm Inspector warning — decision.
- **Mục 6 (token map + heading scale):** đang treo từ Stage 1.
- **Mục G (HOV runtime evidence):** chưa chạy — runbook HOV-01–10 đợi build+onsite.

# Plan — One-Owner Theme Refactor: xóa block card chrome duplicate khỏi theme

Ngày: 2026-12-31 · **Revision 3: 2027-01-01** (áp đánh giá Revision 2 + chốt human; bản này đồng bộ với `planning/131_VER_1_4_1_CARD_GRID_THEME_DEDUP_ONE_OWNER_PLAN_REV3.md` của agent phản biện, cộng 2 điều kiện dữ kiện verify 2027-01-01: trạng thái Density đã implement trong working tree, và declaration thật của rule pricing buttons)
Milestone: 1.4.1 (human duyệt "plugin là owner duy nhất" 2026-12-31)
Loại: Execution plan — CHƯA code, chờ duyệt. Kèm **inventory class đầy đủ để agent khác đánh giá**.
Nguồn: audit `docs/testing/marine-blocks-card-grid-1-4-1-theme-dependency-audit-2026-12-31.md` mục 2; phản biện agent rev 2 + rev 3 (2027-01-01); **AP-19 + investigation report** `docs/testing/marine-blocks-fatal-build-semver-investigation-report-2026-12-31.md`.
Ràng buộc: KHÔNG sửa `themes/generatepress/**`; DP-12/A13 (plugin zip độc lập không theme); theme-side usage thật được giữ.

## 0. Production identity (bắt buộc ghi trước khi start — AP-19)

- Production minhhaifishery.com 31/12 chạy **a4af495 chưa push + delta working tree** (không reproducible từ origin/main) → fatal 500 `WP_Styles::get()`. Fix tại local `990a29b` (`wp_styles()->query()`).
- **Cập nhật 01/01/2027 ~09:17 (kiểm ẩn danh):** `/`, `/home/`, `/process/`, `/shop/`, `/grouper/`, `/wp-login.php` đều 200; card-chrome vẫn enqueue; asset timestamp ~00:21. Chỉ chứng minh **fatal không tái hiện frontend** — KHÔNG chứng minh production chạy đúng `990a29b`. Admin/editor/quote form chưa kiểm trong lần đó.
- **Điều kiện start dedup (cả bốn, ghi evidence vào runbook trước khi code):**
  1. Toàn bộ commit liên quan đã push, working tree sạch — **gồm cả đợt Density đang dirty trong working tree** (verify 2027-01-01: +224 dòng chưa commit ở `card-grid/{block.json,edit,save}` + `card-chrome.css`; phải commit trước khi start dedup).
  2. Production identity bằng **commit/build + hash file plugin đang chạy** (hoặc BUILD-INFO tương đương), đối chiếu được với commit đã push — không suy từ HTTP 200.
  3. Frontend + `/wp-login.php` 200, không fatal mới trong debug.log kể từ mốc deploy đó.
  4. Mọi deploy sau đó build từ commit đã push, working tree sạch (mục 6–7). Thiếu (2) thì DỪNG.

## 1. Nguyên tắc

- **Plugin (`card-chrome.css`) là owner duy nhất** của markup block card/card-grid (cả 2 namespace wrapper) — tính cả pricing buttons (4.3), không còn ngoại lệ theme-owned áp cho block.
- **Theme giữ** class dùng ngoài block (testimonial, pricing theme-side, is-style, mark).
- **Xóa hẳn theme dependency của card-chrome**: (a) registration giữ `array()`; (b) **xóa hàm `marine_blocks_card_chrome_theme_dependency()` + hook `wp_enqueue_scripts` p20** trong cùng commit dedup. Không còn surface nào gọi `wp_styles()` (giảm mặt rủi ro AP-19/DP-28).
- Order-independence bằng specificity: parity rule plugin ≥ rule theme-side cùng target; không phụ thuộc thứ tự load.
- Atomic commit (code + docs) và atomic deploy theo thứ tự mục 3.

## 2. Inventory class — danh sách đầy đủ để review (nguồn: `themes/skvn-marine/style.css`)

### 2.1 NHÓM XÓA — block chrome duplicate

| Dòng | Selector | Bản plugin tương ứng (`assets/css/card-chrome.css`) |
|---|---|---|
| 226–234 | `.skvn-card` (base) | dòng 8–15 (verbatim) |
| 1907–1914 | `.skvn-card-grid` | dòng 18–23 |
| 1916–1924 | grid child flex/width unset (2 namespace) | dòng 54–62 |
| 1926–1931 | grid child height 100% | dòng 64–69 |
| 1933–1947 | `--2/3/4/5` columns | dòng 71–85 |
| 1949–1955 | `--gap-sm/lg` | dòng 87–93 |
| 1957–1971 | `--inset-*` | dòng 95–109 |
| 1973–1991 | `--content-*` (+ justify p) | dòng 111–129 |
| 1993–2004 | `--content-* .wp-block-buttons` | dòng 131–142 |
| 2006–2017 | `--equal-heights` (+ editor path) | dòng 144–155 |
| 2019–2026 | `--card-style-elevated/bordered` | dòng 170–177 |
| 2028–2032 | `--card-style-featured`, `--featured` | dòng 179–183 |
| 2034–2037 | `--featured`, `--featured.--pricing` bg | dòng 185–188 |
| 2039–2043 | `--process-step` | dòng 190–194 |
| 2045–2055 | `__step-number` | dòng 196–206 |
| 2057–2060 | `--process-step > :not(step-number)` | dòng 208–211 |
| 2062–2085 | `--image-full-bleed` (+ img) | dòng 213–224 |
| **2062–2108 (LƯU Ý)** | vùng **xen kẽ** rule xóa (`--image-inset`) và rule giữ (`__mark` 2087–2094) — **xóa theo selector, không theo line range** | dòng 226–236 |
| MQ ≤1024 (2911–2921) | `--3/--4/--5` → 2 cột, group chung `.skvn-why-grid` + editor path — tách selector | plugin 225–249 |
| MQ ≤640 (2923–2936) | `.skvn-card-grid` + `--2..--5` + `--mobile-2`, group với why-grid/trust-strip — tách selector | plugin 251–266 |

### 2.2 NHÓM GIỮ — theme-side usage thật

| Dòng | Selector | Lý do giữ |
|---|---|---|
| 417–424 | `.is-style-skvn-card` | block style cho core/group (`inc/block-styles.php:38–44`) |
| 2087–2094 | `--image-inset/full-bleed > .wp-block-image.skvn-card__mark` (+ img) | mark variant theme-side; plugin không render `__mark` |
| 2344–2413 | `--testimonial` set (+ hover) | markup onsite (plan 113) |
| 2410–2413 | `.skvn-pricing-grid` | theme-side |
| 2415–2448 | `.skvn-card--pricing` (base/hover/featured) — double-life, parity port ở 4.3 | theme markup pricing |
| 2450–2537 | `.skvn-pricing__*` internals; **`--pricing .wp-block-buttons` (2535) bản theme GIỮ cho markup theme-side** — block port riêng ở 4.3 | internals theme-side; buttons double-life như pricing |
| MQ: `.skvn-why-grid`, `.skvn-trust-strip__item` (+ editor paths) | | theme components khác |

### 2.3 Điểm rủi ro

1. `.skvn-card--pricing` double-life → parity đầy đủ 4.3 (gồm buttons).
2. `.skvn-card__mark` — theme-only, giữ.
3. MQ groups chung — tách selector + mechanical verification 2.4.
4. Vùng 2062–2108 xen kẽ — xóa theo selector.

### 2.4 Mechanical selector verification (rev 3 — tránh false positive/negative)

Script phải **parse CSS** (bóc comment, tách selector list theo dấu phẩy ở cấp rule, kể cả trong `@media`), so khớp **selector đầy đủ đã chuẩn hóa khoảng trắng** — không grep substring:
1. Danh sách selector **phải biến mất**: trích tường minh từ inventory 2.1 (mỗi selector một dòng + dòng nguồn) vào runbook **trước khi code**; human/agent review danh sách; script kiểm đúng danh sách đã chốt. Con số tổng chỉ là hệ quả.
2. Danh sách **phải còn**: `is-style-skvn-card`, `__mark` (2 rule), `--testimonial`, `__author`, `__avatar`, `__quote`, `skvn-pricing-grid`, `--pricing` (3 rule + buttons 2535), `skvn-pricing__*`, `why-grid` (2 MQ + editor paths), `trust-strip`.
3. Script in **diff vùng giữ theo rule đã parse** (selector list + declaration); không diff byte toàn file.
4. `php -l` theme + plugin; toàn bộ output dán vào runbook làm evidence.

## 3. Deploy compatibility matrix + thứ tự

| Tổ hợp | Trạng thái | Ghi chú |
|---|---|---|
| Plugin mới + theme cũ | **An toàn** | duplicate còn nhưng vô hại (rules trùng verbatim; plugin-only rules không có bản theme; parity (0,3,0)/(0,5,0) thắng theme bất kể thứ tự) |
| Plugin mới + theme mới | **Đích đến** | một owner, không dependency |
| Plugin cũ + theme mới | **An toàn** | plugin cũ self-sufficient; theme mới vẫn đăng ký `skvn-marine-style` → dependency cũ của plugin cũ không bị drop |
| Theme mới, KHÔNG plugin | Chỉ hỏng nếu markup tay dùng block classes ngoài block | scope pre-check 4.4; theme-side classes vẫn đủ |

**Thứ tự deploy: plugin TRƯỚC, theme SAU**; smoke giữa hai đợt (mục 6). **Cấm:** deploy từ working tree dirty (AP-19).

## 4. Quyết định thiết kế

### 4.1 Xóa duplicate theme + xóa dependency plugin
Một commit code: theme xóa nhóm 2.1, plugin xóa hàm conditional dependency + hook, plugin thêm parity pricing (4.3). Docs cùng commit; evidence sau deploy là commit docs riêng (mục 7.10).

### 4.2 MQ splitting
Tách selector card khỏi 2 group MQ; giữ nguyên cấu trúc còn lại (minimize diff).

### 4.3 Pricing parity — contract đầy đủ (rev 3)

> **Đính chính 2027-01-01 (khi code):** premise "block pricing card đang ăn padding 2rem của theme" **sai** — plugin `.skvn-card` (0,1,0) load sau theme nên padding frontend đang là của plugin (1.25rem/surface/density). Snippet dưới đây được **thay thế** bởi parity thực tế trong Implementation log §9; 4 rule pricing theme-side được thu hẹp bằng `:not(.skvn-card-grid .skvn-card--pricing)` thay vì giữ nguyên selector.

Block card `"parent": ["marine-blocks/card-grid"]` → block pricing card luôn nằm trong grid; scope `.skvn-card-grid` phủ 100% block case, 0% theme markup.


> **SUPERSEDED 2027-01-01:** snippet CSS và interplay matrix bên dưới **không phải code đã ship** (premise padding 2rem sai — xem đính chính ở đầu mục và §9). Code thực tế: block "Card pricing variant (block)" trong `assets/css/card-chrome.css` — không khai báo padding/background/border; 4 rule pricing theme-side đã thu hẹp bằng `:not(.skvn-card-grid .skvn-card--pricing)`. Đừng port từ snippet này.
```css
/* Card pricing variant (block) — parity with former theme-side rules.
 * Padding reads the density token when some rule sets it; 2rem fallback
 * is the parity value (Density status note below). */
.skvn-card-grid .skvn-card.skvn-card--pricing {
	display: flex;
	flex-direction: column;
	padding: var(--skvn-card-padding, 2rem);
	position: relative;
	transition: box-shadow 200ms ease;
}

@media (hover: hover) and (pointer: fine) {
	.skvn-card-grid .skvn-card.skvn-card--pricing:not(.skvn-card--pricing-featured):hover {
		box-shadow: var(--skvn-shadow-card-hover, 0 10px 30px rgba(8, 47, 73, 0.1));
	}
}

@media (prefers-reduced-motion: reduce) {
	.skvn-card-grid .skvn-card.skvn-card--pricing {
		transition: none;
	}
}

/* Pricing buttons (block) — port verbatim của rule theme dòng 2535.
 * Declaration đã verify 2027-01-01: margin-top: auto !important.
 * Giữ !important verbatim cho parity (rule CTA pin equal-heights (0,4,0)
 * cùng giá trị nên không xung đột giá trị); bản theme GIỮ cho markup
 * theme-side. Không port này thì DEDUP-09 mất parity buttons khi theme inactive. */
.skvn-card-grid .skvn-card--pricing .wp-block-buttons {
	margin-top: auto !important;
}
```

**Trạng thái Density — đã verify 2027-01-01 (điều kiện (a) của rev 3 đã có dữ kiện):** Density **đã implement trong working tree local** (chưa commit): `card-grid/block.json` attr `density` + variations `comfortable`, `card-chrome.css` token blocks `--skvn-card-padding` (dòng 552+, load sau mọi rule theme). Sau khi commit + push Density (điều kiện start 0.1), evidence (a) = commit hash + file:line của token block; specificity/thứ tự đã kiểm: density rule (0,2,0, load sau) thắng theme 2rem (0,2,0) — **"density thắng theme 2rem" là status quo đúng, có điều kiện commit Density trước**. Ghi evidence (a) cụ thể vào runbook khi code; nếu Density chưa kịp commit thì fallback (b): set token thủ công trên fixture.

Interplay matrix (ghi vào runbook):

| Tổ hợp | Hành vi | So với status quo |
|---|---|---|
| Pricing + density set | padding theo `--skvn-card-padding` | giữ nguyên (density (0,2,0) sau thắng theme (0,2,0)) — evidence (a) sau khi Density commit |
| Pricing + density absent | padding 2rem | parity |
| Pricing + grid hover lift-border | transform −6px + border từ grid; box-shadow hover từ parity (0,5,0 > 0,3,0) | parity (theme hover shadow (0,4,0) cũng thắng grid hiện tại) |
| Pricing + equal-heights | flex column trùng giá trị; height 100% từ grid child rule; buttons pin `margin-top:auto !important` cả hai nguồn cùng giá trị | parity |
| Pricing + featured toggle | `--featured` bg sky-50; `:not(--pricing-featured)` không match block → hover áp cả featured | parity |
| Pricing + inset | không đụng (inset = padding-inline của grid) | parity |
| Pricing ngoài grid (block) | không tồn tại (parent restriction) | N/A |
| Pricing buttons trong grid | bản plugin scoped áp; bản theme giữ cho theme-side markup | parity cả theme active lẫn inactive (điều kiện DEDUP-09) |

### 4.4 Onsite pre-check — kiểm trực tiếp (rev 3, human chốt 01/01/2027)

Đang ở onsite → WP-CLI scan toàn DB **không cần thiết** mặc định:
1. Inventory trang/pattern onsite đang dùng card/card-grid (kể cả testimonial + pricing theme-side): mở từng trang frontend + editor, ghi URL/pattern vào runbook.
2. Xác nhận markup card nằm trong block comment (`wp:marine-blocks/card*` / `wp:skvn-marine/card*`), không phải markup tay mượn block classes. Markup tay ngoài block → báo trước khi xóa.
3. Scope statement: bảo đảm visual cho minhhaifishery (local + onsite) theo inventory; site khác dùng cùng theme/plugin phải pre-check riêng.

WP-CLI scan hạ xuống **tùy chọn** khi có nghi ngờ cụ thể (reusable block ẩn, custom HTML): giới hạn `wp_posts.post_content` + `wp_options.option_value`, kết quả chỉ ghi phân loại + post ID/type, không dump nội dung.

## 5. Acceptance — DEDUP-01..12

Computed-style diff trên fixture matrix cố định (bỏ "byte-identical"); chụp computed trước/sau cho từng selector target: `background/border/border-radius/box-shadow/padding/margin/display/transform/transition/grid-template-columns`.

| ID | Kiểm tra | Evidence |
|---|---|---|
| DEDUP-01 | Fixture matrix: default, featured, **pricing**, process-step, image full-bleed/inset, grid 2/3/4/5, gap/inset/content-align, equal-heights, surface light/dark, hover lift-border, editorial + auto-index | Computed diff trước/sau |
| DEDUP-02 | Thuộc tính contract card/grid khớp editor↔frontend **trong tolerance ghi trong runbook**; delta do editor chrome (admin styles, selected state, placeholder) liệt kê riêng, không tính fail | Diff 2 surfaces + bảng delta |
| DEDUP-03 | Pricing parity: padding 2rem (token không set) / theo token (Density thật — evidence (a)); flex; hover shadow 200ms; reduced-motion transition none; **buttons trong grid giữ hành vi rule theme cũ** | Computed + emulate |
| DEDUP-04 | Testimonial surface onsite không đổi | Screenshot |
| DEDUP-05 | Pricing surface theme-side (`__plan/__price`) không đổi | Screenshot |
| DEDUP-06 | `.is-style-skvn-card` trên Group vẫn style | Screenshot |
| DEDUP-07 | `why-grid`/`trust-strip` MQ đúng (2 cột ≤1024, 1 cột ≤640) | Viewport + computed |
| DEDUP-08 | card-chrome là nguồn duy nhất rule card block; **không còn** dependency `skvn-marine-style`; console sạch | DevTools |
| DEDUP-09 | **Plugin-only/theme inactive**: fixture đúng kể cả pricing buttons; không drop, không warning | Deactivate theme (staging) |
| DEDUP-10 | Legacy namespace `wp-block-skvn-marine-card*` render đúng | Fixture markup cũ |
| DEDUP-11 | Mechanical selector verification (2.4) pass | Script output |
| DEDUP-12 | Smoke sau MỖI đợt deploy: `/` + `/wp-login.php` 200, debug.log không fatal mới | curl + log tail |

## 6. Build/deploy gate (AP-19)

1. **Chỉ build từ commit đã push, working tree sạch** (ngoại lệ BUILD-INFO cần human duyệt).
2. Sau build: `php -l` plugin + theme PHP; mechanical selector verification (2.4).
3. Deploy plugin → smoke DEDUP-12 → deploy theme → smoke DEDUP-12.
4. Fatal log check 2 phút sau mỗi deploy; rollback artifact giữ sẵn.
5. SemVer: working build 1.4.1; không bump trừ lệnh human.

## 7. Thứ tự thực hiện (rev 3 — sửa mâu thuẫn commit/push/build của rev 2)

1. **Điều kiện start mục 0** — gồm commit Density đang dirty trước (0.1). Chưa đủ thì không code.
2. Human chốt 4.3 (đã có interplay matrix + buttons port + density evidence).
3. Onsite pre-check 4.4 (inventory trực tiếp).
4. Code: plugin (parity + xóa dependency function/hook) → theme (xóa nhóm 2.1 theo selector).
5. Mechanical verification 2.4 + fixture computed diff local/staging.
6. Runbook `docs/testing/card-grid-theme-dedup-1.4.1.md` (fixture matrix, selector lists tường minh, script output, smoke checklist) + usage guide + plan 131 log.
7. **Commit code + docs, push.** Working tree sạch sau commit.
8. **Build từ đúng commit đã push** → deploy plugin → smoke → deploy theme → smoke.
9. Onsite verify DEDUP-01..12.
10. Evidence sau deploy (identity, smoke, log) ghi vào runbook bằng **commit docs riêng** — không sửa commit code đã dùng để build, không build lại từ tree đã thêm evidence.

## 8. Out of scope

- Convert testimonial/pricing markup sang block (workstream riêng).
- Xóa `.is-style-skvn-card` block style registration.
- R4 CSS class rename (`skvn-` → khác) — chốt 1.5.0.
- Pipeline fix kiến trúc (clean-tree check `build-deploy-artifact.mjs`, BUILD-INFO) — đề xuất riêng trong investigation report §8, chờ human duyệt; plan tuân thủ bằng quy trình (mục 6).


## 9. Implementation log — 2027-01-01

**Đã làm (source, chưa kiểm chứng runtime; runbook `docs/testing/card-grid-theme-dedup-1.4.1.md`):**

- Theme `style.css`: xóa `.skvn-card` base + block card/grid rules (54 selector, ~180 dòng) theo selector; `__mark` giữ; tách card selector khỏi 2 group MQ (`why-grid`/`trust-strip` giữ nguyên 16/16 rule); thu hẹp 4 rule pricing bằng `:not(.skvn-card-grid .skvn-card--pricing)`.
- Plugin `card-chrome.css`: header comment; thêm block "Card pricing variant (block)" trước grid hover owner: `:where(.skvn-card-grid) .skvn-card--pricing { display:flex; flex-direction:column; height:100%; position:relative }`, transition + hover shadow trong `prefers-reduced-motion: no-preference`, `.wp-block-buttons { margin-top:auto !important }`.
- Plugin `marine-blocks.php`: xóa hook `wp_enqueue_scripts` p20 + hàm `marine_blocks_card_chrome_theme_dependency()`; registration `array()` không đổi. `grep card_chrome_theme_dependency wp-content/` rỗng.
- Docs: usage guide §3, runbook stage-2 A7 (superseded), runbook dedup mới.

**Delta so với plan (3 điểm — xem runbook §0):** (1) không port padding 2rem — status quo thật là padding của plugin; (2) theme pricing rules thu hẹp thay vì giữ nguyên selector, để độc lập thứ tự load sau khi bỏ dependency; (3) parity dùng `:where()` giữ tier cũ và đặt trước grid owner để grid `lift-border` vẫn thắng hover như trước.

**Verification DEDUP-11 (script parse CSS, HEAD vs working tree):** theme rules chứa `skvn-card` 79 → 24; selector grid/`.skvn-card`/step-number còn lại: 0; rule không phải card thay đổi: 0; 17 rule giữ identical; 4 rule pricing declaration identical (chỉ đổi selector).

**Chưa làm:** build/lint (human), fixture baseline + DEDUP-01..10, DEDUP-12 smoke, deploy (chặn bởi điều kiện mục 0: push + production identity).

### 9.1 Review 5 commit 2027-01-01 — sửa 6 finding (`docs/testing/marine-blocks-card-grid-5-commit-review-2027-01-01.md`)

- F1 Density không gỡ được → thêm option `Default (legacy spacing)` (`edit.tsx`). · F2 full-bleed mobile lệch token → MQ ≤640 dùng `--skvn-card-padding-mobile`. · F3 inline marker trong group → display rule đổi sang direct child. · F4 pricing transition đè entrance → thêm rule `.skvn-card--pricing.skvn-motion-ready` compose 3 transition (regression của dedup: rule chuyển từ theme — load trước motion.css — sang card-chrome — load sau). · F5 → ràng buộc ghi ở runbook dedup §2 (markup theme-side pricing không được đặt trong `.skvn-card-grid`; kiểm onsite inventory). · F6 → usage guide (Inset/Density) + SUPERSEDED tại snippet §4.3.
- Pitfall: DP-29 (`.context/PITFALLS.md`).

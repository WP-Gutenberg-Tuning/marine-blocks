# Runbook — Card Grid theme dedup (one-owner) 1.4.1

Ngày: 2027-01-01 · Plan: `.context/planning/131_VER_1_4_1_CARD_GRID_THEME_DEDUP_ONE_OWNER_PLAN.md` (rev 3) · Acceptance: DEDUP-01..12
Trạng thái: **Đã có source, Chưa kiểm chứng runtime** (build/lint + onsite do human chạy).

## 0. Nội dung đợt này

Mục tiêu: plugin `card-chrome.css` là **owner duy nhất** của style card/card-grid block; theme bỏ ~180 dòng rule duplicate; handle `skvn-marine-card-chrome` **không còn dependency** vào `skvn-marine-style`.

| File | Thay đổi |
|---|---|
| `wp-content/themes/skvn-marine/style.css` | Xóa `.skvn-card` base + toàn bộ block card/grid rules (54 selector, xem §1); tách selector card khỏi 2 group MQ (giữ `why-grid`/`trust-strip`); thu hẹp 4 rule pricing theme-side bằng `:not(.skvn-card-grid .skvn-card--pricing)` |
| `wp-content/plugins/marine-blocks/assets/css/card-chrome.css` | Header comment; thêm block **Card pricing variant (block)** trước grid hover owner |
| `wp-content/plugins/marine-blocks/marine-blocks.php` | Xóa hook + hàm `marine_blocks_card_chrome_theme_dependency()`; comment registration |
| `docs/guides/card-grid-usage.md`, `docs/testing/card-grid-stage-2.md` (A7) | Cập nhật trạng thái dependency |

### Delta so với plan 131 rev 3 (ghi để human/agent review)

1. **Padding parity KHÔNG port 2rem.** Khi đối chiếu status quo thật: theme `.skvn-card--pricing` (0,1,0) hòa specificity với plugin `.skvn-card` (0,1,0), và plugin chrome load **sau** theme (dependency cũ) → trên frontend, block pricing card đang có padding của **plugin** (1.25rem / surface / density), KHÔNG phải 2rem của theme. Port `var(--skvn-card-padding, 2rem)` như plan sẽ làm pricing card đổi padding. Vì vậy parity chỉ port đúng các property theme đang thật sự thắng: `display:flex; flex-direction:column; height:100%; position:relative; transition + hover box-shadow` (trong `prefers-reduced-motion: no-preference` như theme) và `.wp-block-buttons { margin-top:auto !important }`. Padding/background/border tiếp tục do base/surface/density của plugin sở hữu — đúng kết quả trước dedup.
2. **Theme pricing rules được thu hẹp, không giữ nguyên.** Bỏ dependency làm thứ tự load plugin/theme không còn bảo đảm; nếu giữ nguyên selector `.skvn-card--pricing`, theme có thể thắng tie với plugin base (padding 2rem, border `--skvn-border`). `:not(.skvn-card-grid .skvn-card--pricing)` loại block card (luôn nằm trong grid — `parent` restriction) khỏi 4 rule theme; markup theme-side không đổi. Hỗ trợ browser: complex `:not()` — Chrome 88+, Safari 9+, Firefox 84+.
3. **Parity dùng `:where(.skvn-card-grid)`** để giữ đúng tier specificity của rule theme cũ; đặt **trước** grid hover owner nên grid `lift-border` vẫn thắng tie cho hover shadow (đúng hành vi trước dedup: chrome thắng theme (0,3,0) nhờ load sau).

## 1. Danh sách selector đã xóa khỏi theme (54, parse CSS — evidence DEDUP-11)

Script: parse CSS (bóc comment, tách selector theo dấu phẩy, kể cả trong `@media`), so `git show HEAD:…` với file sau sửa. Kết quả 2027-01-01: theme rules chứa `skvn-card` **79 → 24**; rule không phải card **0 thay đổi**; `why-grid` 16/16, `trust-strip` 16/16; 17 rule giữ identical; 4 rule pricing đổi selector, declaration identical.

<details><summary>54 selector</summary>

- `.skvn-card`
- `.skvn-card-grid`
- `.skvn-card-grid > .wp-block-column`, `> .wp-block-marine-blocks-card`, `> .wp-block-skvn-marine-card`, `> .skvn-card`, `> .wp-block-group` (2 rule: flex/width unset; height 100%)
- `.skvn-card-grid.skvn-card-grid--2 / --3 / --4 / --5`
- `.skvn-card-grid--gap-sm / --gap-lg`, `--inset-none / --inset-sm / --inset-md / --inset-lg`
- `.skvn-card-grid--content-left/center/right/justify .skvn-card`, `--content-justify .skvn-card p`
- `--content-center/right .skvn-card .wp-block-buttons`, `--content-left/justify .skvn-card .wp-block-buttons`
- `.skvn-card-grid--equal-heights .skvn-card` + 2 selector editor path
- `--card-style-elevated / --card-style-bordered / --card-style-featured .skvn-card`
- `.skvn-card.skvn-card--featured` (2 rule, gồm nhóm với `--featured.--pricing`)
- `.skvn-card--process-step`, `.skvn-card__step-number`, `--process-step > *:not(step-number)`
- `--image-full-bleed > .wp-block-image:first-child (+ img)`, `--image-inset > .wp-block-image:first-child (+ img)`
- Trong `@media (max-width:1024px)`: `--3 / --4 / --5`
- Trong `@media (max-width:640px)`: `.skvn-card-grid`, `--2 / --3 / --4 / --5`, `--mobile-2`

</details>

Giữ ở theme: `.is-style-skvn-card`, `.skvn-card__mark` (2 rule), `--testimonial` set, `__author/__avatar/__quote`, `.skvn-pricing-grid`, `--pricing` (4 rule đã thu hẹp) + `--pricing-featured` set + `skvn-pricing__*`.

## 2. Pre-check trước khi deploy theme (plan 4.4)

1. Inventory trang/pattern onsite dùng card/card-grid (kể cả testimonial + pricing theme-side): URL → runbook mục 6.
2. Mỗi trang: markup card nằm trong block comment `wp:marine-blocks/card*` / `wp:skvn-marine/card*`? Markup tay mượn block classes ngoài block → **dừng**, báo lại.
3. Scope: chỉ bảo đảm cho minhhaifishery (local + onsite); site khác phải pre-check riêng.
4. **Ràng buộc (review F5):** markup pricing theme-side (`skvn-pricing__*`, `.skvn-card--pricing-featured`) **không được đặt trong container có class `.skvn-card-grid`** — 4 rule pricing theme-side đã loại block card trong grid; nếu markup theme-side nằm trong grid sẽ mất base/hover/buttons theme. Onsite inventory ghi rõ có/không trường hợp này.

## 3. Build + lint (human chạy)

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
php -l /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks/marine-blocks.php
php -l /mnt/d/Github/skvn-marine/wp-content/themes/skvn-marine/functions.php
```

Ghi nhận: `grep -rn "card_chrome_theme_dependency" wp-content/` phải **rỗng**.

## 4. Fixture (tạo trước khi dedup trên bản cũ, chụp baseline; dùng lại sau dedup)

Trang "Dedup fixture" gồm: grid 2/3/4/5 cột; grid gap sm/lg; inset sm/lg; content left/center/right/justify; equal-heights; card-style elevated/bordered/featured; card featured; card **pricing** (thường + featured toggle, mỗi loại 1 card có buttons); card process-step; image full-bleed + inset (+ density spacious); surface light + dark; hover lift-border; editorial + auto-index; 1 grid legacy namespace (`wp-block-skvn-marine-card`); 1 Group `.is-style-skvn-card`; 1 pricing theme-side (markup `skvn-pricing__*`); 1 testimonial.

Chụp computed (DevTools console) cho mỗi selector target trước/sau, thuộc tính: `background, border, border-radius, box-shadow, padding, margin, display, flex-direction, height, position, transform, transition, grid-template-columns, gap, text-align, justify-content`:

```js
const props=['background','border','border-radius','box-shadow','padding','margin','display','flex-direction','height','position','transform','transition','grid-template-columns','gap','text-align','justify-content'];
const sel=['.skvn-card-grid','.skvn-card','.skvn-card--pricing','.skvn-card--pricing .wp-block-buttons','.skvn-card--process-step','.skvn-card__step-number','.skvn-card--image-full-bleed > .wp-block-image:first-child','.skvn-card--featured','.skvn-card--editorial','.skvn-card__index','.is-style-skvn-card','.skvn-card--pricing:not(.skvn-card-grid .skvn-card--pricing)','.skvn-card--testimonial','.skvn-why-grid','.skvn-trust-strip__item'];
copy(sel.flatMap(s=>[...document.querySelectorAll(s)].map((e,i)=>{const c=getComputedStyle(e);return s+'#'+i+' '+JSON.stringify(Object.fromEntries(props.map(p=>[p,c.getPropertyValue(p)])))})).join('\n'));
```

Diff baseline/sau: phải rỗng hoặc mọi delta được giải thích (ghi mục 6). Viewport: 1440 / 1024 / 1023 / 768 / 640 / 375.

## 5. Acceptance

| ID | Bước | PASS khi | Evidence |
|---|---|---|---|
| DEDUP-01 | Diff computed fixture trước/sau (frontend, theme active) | Không có delta chưa giải thích | 2 output + bảng delta |
| DEDUP-02 | Diff editor ↔ frontend cho thuộc tính contract (fixture grid) | Khớp trong tolerance; delta do editor chrome (selected outline, toolbar, placeholder) liệt kê riêng | Bảng delta |
| DEDUP-03 | Pricing card: padding = base 1.25rem (không density/surface) / theo density / theo surface; `display:flex`, `flex-direction:column`; hover → shadow đổi sau 200ms; reduce-motion → `transition` rỗng; buttons `margin-top:auto` | Như mô tả | Computed |
| DEDUP-04 | Trang testimonial onsite | Giống screenshot trước | Screenshot |
| DEDUP-05 | Trang pricing theme-side (`skvn-pricing__*`) | Giống trước (padding 2rem, hover, featured) | Screenshot + computed |
| DEDUP-06 | Group `.is-style-skvn-card` | Vẫn có nền/viền card | Screenshot |
| DEDUP-07 | `why-grid` 2 cột ≤1024, 1 cột ≤640; `trust-strip` không đổi | Đúng | Computed `grid-template-columns` |
| DEDUP-08 | Network: `card-chrome.css` là nguồn duy nhất chứa `.skvn-card-grid{`; style.css không còn; handle không có dep `skvn-marine-style` (`wp_styles()->query('skvn-marine-card-chrome')->deps` rỗng, hoặc DevTools không thấy dep); console sạch | Đủ 3 điều | DevTools |
| DEDUP-09 | Staging/local: deactivate SKVN theme (active GP parent hoặc theme khác) → fixture | Card/grid render đúng **kể cả pricing (flex, hover, buttons pin)**; không drop; không warning | Screenshot + Network |
| DEDUP-10 | Legacy namespace fixture | Render đúng | Screenshot |
| DEDUP-11 | Verification §1 | Output như ghi | Script output |
| DEDUP-12 | Smoke sau mỗi đợt deploy | `/`, `/wp-login.php` 200; `debug.log` 2 phút không Fatal mới | curl + log |

## 6. Kết quả (human/agent ghi)

- Pre-check inventory: _chưa_
- DEDUP-01: _chưa_ · DEDUP-02: _chưa_ · DEDUP-03: _chưa_ · DEDUP-04: _chưa_ · DEDUP-05: _chưa_ · DEDUP-06: _chưa_ · DEDUP-07: _chưa_ · DEDUP-08: _chưa_ · DEDUP-09: _chưa_ · DEDUP-10: _chưa_ · DEDUP-11: PASS (source, 2027-01-01, §1) · DEDUP-12: _chưa_

## 7. Deploy gate (AP-19, plan 131 mục 0 + 6)

1. Production identity: commit/build + hash file plugin đang chạy, đối chiếu commit đã push — ghi mục 6.
2. Build **từ commit đã push, working tree sạch**; `php -l` + grep §3.
3. Deploy **plugin** → smoke DEDUP-12 → deploy **theme** → smoke DEDUP-12. Giữ artifact bản trước để rollback.
4. Không deploy từ dirty tree; không bump version.

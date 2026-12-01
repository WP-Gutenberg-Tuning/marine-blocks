# Điều tra Typography — font scope trên vipafood.com/home/

## Follow-up 2026-11-25 (repo agent)

| Finding | Action |
|---------|--------|
| RC-A CONFIRMED — plugin Inter beats Customizer on hero H1 | **Theme shim:** `inc/customizer.php` adds `body .skvn-slider--hero hN.wp-block-heading` rules in `skvn-font-preset` inline (specificity > plugin). Deploy **theme only** to vipafood. |
| RC-B ruled out on live — H4 sans OK | No content change. |
| Local plugin `src/slider/style.css` đã gỡ Inter | **Do not** zip-deploy whole plugin from repo until live plugin synced (fill-transparent / parallax missing locally). |
| Preset `instrument-be-vietnam` | Chỉ local; deploy theme kèm preset mới nếu cần. |

**Re-test sau deploy theme:** SL-FONT-01 — hero H1 ≈ "Why Choose Us" serif; DevTools winning rule = inline `skvn-font-preset`, not `.skvn-slider--hero` Inter.

---

- **Target:** https://vipafood.com/home/ (page-id-143, `Home - VINH PHAT FOOD JSC`)
- **Ngày điều tra:** 2026-11-25, ~11:53–12:05 +07 (tĩnh bằng curl ~11:57; browser session 11:57–11:59)
- **Mode:** audit only — không sửa source, không deploy, không save post onsite, không đổi Customizer production.
- **File handoff:** `docs/workflows/prompts/typography-font-scope-vipafood-browser-handoff.md` **không có trong bản repo local này** (đã tìm toàn repo + grep `typography-font-scope|RC-A|RC-B|SL-FONT` — không kết quả; giống vụ hero sáng nay, handoff cũng vắng). Điều tra làm theo đúng spec trong tin nhắn giao việc (RC-A / RC-B / deploy gap, timeline 0s/5s/15s, evaluate `[data-skvn-slider]`, Network) + decision contract `docs/decisions/typography-scope-and-font-loading.md`. Snippet JSON trong handoff không lấy được nên đã dựng lại từ contract (xem § Snippet).
- **Tooling:** "Cursor IDE Browser MCP + CDP (`browser_snapshot`, `browser_cdp Runtime.evaluate`, Network)" như handoff yêu cầu **không có trong môi trường này** — đã dùng browser task của Muse thay thế. Hệ quả: JS-evaluate / computed style / network log **không khả thi** trong phiên này (xem § Chưa xác minh). Mọi kết luận cascade dưới đây suy ra từ CSS live đã tải về đầy đủ + ảnh chụp màn hình, không bịa số computed.
- **Kết quả bắt buộc:** file này (RC-A / RC-B / deploy gap + PASS/FAIL). Không có fix nào được áp dụng.

## Verdict — đọc trước

| # | Câu hỏi | Kết luận |
|---|---|---|
| RC-A | Slider H1: Inter (slider) hay serif (theme)? | **CONFIRMED — sans-serif, rule Inter của slider thắng.** Rule `.skvn-slider--hero :where(h1..h6).wp-block-heading { font-family: Inter }` specificity (0,2,0) thắng rule Customizer `body:not(.wp-admin) h1 { font-family: var(--skvn-font-heading) }` (0,1,2). Cả 2 H1 hero đều render sans-serif trong ảnh chụp 0s/5s/15s. Chưa phân biệt được Inter thật hay fallback system-ui (cần network log / `document.fonts`). |
| RC-B | H4 serif — do tag/class hay Customizer scope? | **RULED OUT — tiền đề sai trên live hiện tại: H4 KHÔNG serif.** H4 duy nhất render sans-serif trong ảnh chụp. Customizer live ghi rõ `h4,h5,h6 → var(--skvn-font-body)` (scope h1-h3, H4 được gán body font tường minh), theme live 1.3.25 đã **bỏ font-family khỏi rule tĩnh h1–h6**. Không còn rule serif nào chạm tới H4 (đã kiểm kê toàn bộ — xem § Kiểm kê font). Nếu H4 từng bị thấy serif trước đây, nguyên nhân LIKELY là rule tĩnh h1–h6 của theme cũ (bản local 1.3.7 vẫn còn rule đó) trước đợt deploy sáng nay. |
| Deploy gap | Theme 4d93e93 + slider P1 local chưa lên prod? | **CONFIRMED — live mới hơn local, ngược hướng với giả thiết.** Live theme là **1.3.25** (local: 1.3.7); live plugin có `fill-transparent`, `--skvn-slide-bg-pos`, `contentMotion`, `parallaxAdvanced` — không có trong source local. Commit `4d93e93` **không tồn tại trên GitHub** (API: "No commit found for SHA: 4d93e93") — không kiểm chứng được nội dung. "Slider P1" không có định nghĩa trong repo/planning — chưa xác minh được, cần human làm rõ. Theme + plugin đều deploy lại trong sáng nay (xem § Deploy gap). |

## Bảng confirmed | likely | ruled_out

| Giả thuyết | Kết luận | Evidence |
|---|---|---|
| RC-A: H1 hero render Inter (slider-scoped) | **CONFIRMED** (sans-serif; Inter-vs-fallback mở) | Rule slider (0,2,0) > Customizer (0,1,2); theme live không còn rule font cho h1; ảnh chụp: cả 2 H1 hero sans-serif, không serif. |
| RC-A: H1 hero render Instrument Serif (theme) | **RULED OUT** | Không rule serif nào thắng được rule slider; ảnh chụp H1 hero không có serif. |
| RC-B: H4 serif do Customizer scope (`all` hoặc scope bao h4) | **RULED OUT** | Inline CSS live: scope h1-h3, `h4,h5,h6{font-family:var(--skvn-font-body)}` — Customizer chủ động gán H4 về body font. |
| RC-B: H4 serif do tag/class trong content | **RULED OUT** (trên live hiện tại) | H4 chỉ có class `wp-block-heading has-text-align-center`, không class font nào; không ancestor nào gán serif (kiểm tra context HTML ±2000 ký tự + toàn bộ style inline). |
| RC-B: H4 serif do rule tĩnh h1–h6 của theme | **RULED OUT trên live 1.3.25; LIKELY là nguyên nhân lịch sử** | Live 1.3.25: rule h1–h6 chỉ còn `letter-spacing + color`, không `font-family`. Nhưng bản local 1.3.7 vẫn có `font-family: var(--skvn-font-heading)` trong rule đó. Delta byte theme 09:20 → 11:57 đúng 41 byte = đúng 1 dòng đó (xem § Deploy gap) — suy luận, chưa chứng minh tuyệt đối. |
| H4 trên live hiện tại là serif | **RULED OUT** | Ảnh chụp 0s/5s/15s: H4 "Your trusted partner…" sans-serif, khớp rule body font. |
| Theme commit 4d93e93 đã lên prod | **KHÔNG XÁC MINH ĐƯỢC** | GitHub API 422 "No commit found for SHA: 4d93e93"; local chỉ có 1 commit (253fb32). Có thể là commit local-only trên máy human hoặc repo/branch khác. |
| Slider P1 local chưa lên prod | **KHÔNG XÁC MINH ĐƯỢC** | Không tìm thấy "P1" trong repo/planning (032 parallax, 026 umbrella đều không có). Drift đo được thì ngược hướng: live mới hơn local. |

## PASS / FAIL — SL-FONT-01 và HS-01

`SL-FONT-01` và `HS-01` **không tồn tại** trong `docs/testing/typography-scope-isolation-1.3.6.md` (file đó chỉ có Test 1–5, không có ID nào dạng này). Hai ID dưới đây là định nghĩa dựng lại từ decision contract + OPEN tension slider 2026-06-12, để chấm theo đúng tinh thần yêu cầu; human xác nhận lại ID gốc trong handoff khi file đó xuất hiện.

| ID (dựng lại) | Kiểm tra | Kết quả |
|---|---|---|
| **SL-FONT-01** — Slider H1 render font riêng của slider (Inter), không nhận heading serif của theme | H1 hero "Fresh, Sustainable, Export-Ready" + "Premium Vietnamese Seafood": rule slider (0,2,0) thắng Customizer (0,1,2); ảnh chụp sans-serif; H1 đối chứng ngoài slider ("Why Choose Us") render serif | **PASS** — với lưu ý mở: Inter thật hay fallback system-ui chưa phân biệt được (cần network/`document.fonts`). |
| **HS-01** — Heading scope: Customizer scope h1-h3 được tôn trọng; h4 không nhận heading font | H4 duy nhất: Customizer gán `h4→body font`; theme live không rule font cho h4; ảnh chụp H4 sans-serif; H1/H2/H3 nhận serif đúng scope | **PASS** |

## RC-A — Slider H1 Inter vs theme serif (chi tiết)

### Markup live (verbatim, từ HTML phục vụ)

Cả 2 H1 hero đều là core Heading block, **không** phải `.skvn-slide__title` (0 lần xuất hiện trong HTML):

```html
<h1 class="wp-block-heading has-text-align-center alignfull has-skvn-white-color has-text-color has-link-color">Premium Vietnamese Seafood</h1>
<h1 class="wp-block-heading has-text-align-center alignfull has-luminous-vivid-amber-color has-text-color has-link-color">Fresh, Sustainable, Export-Ready</h1>
```

H1 đối chứng ngoài slider: `<h1 class="wp-block-heading has-text-align-center">Why Choose Us</h1>`.

### Các rule tranh nhau (live, verbatim)

| Rule | Selector | Specificity | Source |
|---|---|---|---|
| Slider hero headings | `.skvn-slider--hero :where(h1,h2,h3,h4,h5,h6).wp-block-heading { font-family: Inter, system-ui, sans-serif; font-size: clamp(2.25rem,5vw,4.75rem); font-weight: 400; ... }` | **(0,2,0)** — `:where()` đóng góp 0 | `build/style-view.ts.css` live (`?ver=1795578962`) |
| Slider base (kế thừa) | `.skvn-slider { font-family: Inter, system-ui, sans-serif; ... }` | (0,1,0) | cùng file |
| Customizer preset | `body:not(.wp-admin) h1, body:not(.wp-admin) h2, body:not(.wp-admin) h3 { font-family: var(--skvn-font-heading); }` với `--skvn-font-heading: 'Instrument Serif', Georgia, serif` | (0,1,2) | `<style id="skvn-font-preset-inline-css">` |
| Theme tĩnh | *(không có rule font-family nào cho h1 trong live 1.3.25)* | — | `style.css` live 1.3.25 |

(0,2,0) > (0,1,2) nên Inter thắng **bất kể thứ tự load**. Đây cũng đúng là ý đồ đã ghi trong OPEN tension 2026-06-12 (slider): "Slider cần dùng Inter trong 1.3.1… Conservative implementation: Slider-only Inter" — H1 hero Inter là hành vi có chủ ý, không phải leak. (Việc có nên giữ Inter hay đưa hero H1 về serif theme là quyết định thiết kế, thuộc governance 1.6.0 — xem § Khuyến nghị.)

### Ảnh chụp (browser session 11:57–11:59, viewport 1887×786)

- H1 "Premium Vietnamese Seafood" (trắng) + H1 "Fresh, Sustainable, Export-Ready" (vàng): sans-serif rõ ràng, không serif.
- H1 "Why Choose Us" (ngoài slider): serif rõ ràng — đúng scope Customizer.
- Sub-line "Certified Partner For Global Importers": sans-serif (kế thừa `.skvn-slider` Inter).

Lưu ý: ảnh chụp là bằng chứng thị giác, không thay số computed. File ảnh không được lưu về workspace (browser session chỉ trả mô tả) — xem § Chưa xác minh.

## RC-B — H4 serif: tag/class vs Customizer scope (chi tiết)

H4 duy nhất trên trang (verbatim):

```html
<h4 class="wp-block-heading has-text-align-center">Your trusted partner for premium Vietnamese seafood exports</h4>
```

### Customizer live — vô can, còn chủ động chống serif

Toàn bộ block `<style id="skvn-font-preset-inline-css">` (verbatim):

```css
body:not(.wp-admin){--skvn-font-heading:'Instrument Serif', Georgia, serif;--skvn-font-body:system-ui, sans-serif;}
body:not(.wp-admin) h1,body:not(.wp-admin) h2,body:not(.wp-admin) h3{font-family:var(--skvn-font-heading);}
body:not(.wp-admin) h4,body:not(.wp-admin) h5,body:not(.wp-admin) h6{font-family:var(--skvn-font-body);}
```

Scope live = **h1-h3** (mặc định theo `inc/customizer.php`: `get_theme_mod('skvn_font_heading_scope', 'h1-h3')`). Không chỉ không bao h4, Customizer còn gán tường minh h4 → body font. Local source `inc/customizer.php` (`skvn_marine_heading_selector`, `skvn_marine_build_font_preset_css`) sinh đúng 3 dòng này — khớp live.

### Theme live 1.3.25 — rule tĩnh h1–h6 đã mất font-family

Live `style.css` (dòng 98–113, verbatim phần selector + declaration):

```css
body:not(.wp-admin) h1,
body:not(.wp-admin) h2,
body:not(.wp-admin) h3,
body:not(.wp-admin) h4,
body:not(.wp-admin) h5,
body:not(.wp-admin) h6,
body:not(.wp-admin) .wp-block-heading,
.editor-styles-wrapper h1,
... {
	letter-spacing: 0;
	color: var(--skvn-heading-color);
}
```

**Không có `font-family`** trong block này. Trong khi bản local 1.3.7 cùng vị trí có:

```css
	font-family: var(--skvn-font-heading);
	letter-spacing: 0;
	color: var(--skvn-heading-color);
```

### Kiểm kê font — toàn bộ rule font-family có thể chạm tới H4 (live)

Đã quét hết: live theme CSS, cả 2 file slider CSS, toàn bộ 18 `<style id=…>` inline trong HTML phục vụ, GeneratePress `main.min.css` 3.6.1.

| Nguồn | Rule font-family | Có chạm H4? |
|---|---|---|
| Theme live | `body:not(.wp-admin)` → body font; form controls → ui font; `.skvn-tab-sidebar-card__yield`, `.skvn-cold-chain-spec__value` → Instrument Serif (component, không có trên /home/); `.skvn-post-hero__title` → heading font (post hero, không phải trang này); `.skvn-archive-toolbar select` → ui font | Không — không rule nào chọn `h4` hay `.wp-block-heading` |
| Slider live | `.skvn-slider` → Inter; `.skvn-slider--hero :where(h1..h6).wp-block-heading` → Inter; còn lại `swiper-icons` | Không — H4 nằm ngoài slider |
| Customizer inline | h1–h3 → heading; **h4–h6 → body font** | Có — gán sans-serif, (0,1,2) |
| theme.json global styles | `body` → skvn-system; `.has-skvn-heading-font-family{... !important}` (utility — H4 không mang class này); `h4{font-size; font-weight:600}` (không font) | Không |
| GeneratePress | `h1..h6{font-family:inherit}` | Không (inherit = body system-ui) |
| WindPress cached | chỉ định nghĩa `--font-sans`, không rule heading | Không |
| Preloader / core blocks | system-ui / padding-rotate, không font cho h4 | Không |

Kết luận RC-B: trên live hiện tại **không tồn tại đường nào đưa serif tới H4**. Ảnh chụp xác nhận H4 sans-serif. Tiền đề "H4 serif" bị bác trên live hiện tại; nếu human từng thấy H4 serif, thời điểm đó phải là trước đợt deploy theme sáng nay (rule tĩnh cũ) — xem § Deploy gap.

## Deploy gap — theme 4d93e93 + slider P1 local chưa lên prod?

### Version live đo được (25/11 ~11:57)

| Asset | Live lúc 09:20 (điều tra hero) | Live lúc 11:57 (điều tra này) |
|---|---|---|
| HTML `/home/` | 200, 97.226 bytes | 200, 102.874 bytes, 4,83s |
| Theme `style.css` | `?ver=1795447796`, 123.399 bytes | `?ver=1795581834`, **123.358 bytes, `Version: 1.3.25`** |
| Plugin `build/view.ts.css` + `style-view.ts.css` | `?ver=1795535220` (25.886 bytes) | `?ver=1795578962` (25.886 bytes) |
| Plugin `view.ts.js` | `?ver=94b203474232f82429ae` | `?ver=94b203474232f82429ae` (không đổi) |

**Theme và plugin đều được deploy lại trong sáng nay** (ver `filemtime` đổi cả hai; HTML tăng ~5,6 KB — có thay đổi nội dung/trang nữa).

### Theme CSS delta 41 byte — suy luận (chưa chứng minh tuyệt đối)

123.399 − 123.358 = **41 byte**, đúng bằng độ dài dòng `\tfont-family: var(--skvn-font-heading);\n` (tab 1 + 39 ký tự + newline 1 = 41). Khớp với việc rule tĩnh h1–h6 mất đúng 1 dòng font-family giữa 09:20 và 11:57. Đây là trùng khớp số học đáng chú ý, **không phải bằng chứng tuyệt đối** (một thay đổi 41 byte khác cũng cho cùng delta) — ghi là LIKELY, cần human xác nhận bằng diff thật hoặc git history.

### Drift hai chiều (live vs local snapshot 1.3.7, 19/10)

| Hướng | Bằng chứng |
|---|---|
| Live mới hơn local | Live theme **1.3.25** vs local 1.3.7; live style.css 123.358B vs local 104.653B (~19 KB CSS thêm); live plugin có `skvn-slide--fill-transparent`, `--skvn-slide-bg-pos-x/y`, config `contentMotion`, `parallaxAdvanced/Depth/Direction/Translate/Scale/Inset/Blur` — **không cái nào có trong source local** (`src/slider/style.css`, `view.ts`, `src/slide/save.tsx` grep 0 kết quả). |
| Local có gì live không có? | Không tìm thấy: rule Inter hero của local có đủ trên live; rule tĩnh h1–h6 serif của local 1.3.7 thì live 1.3.25 đã bỏ (chủ ý hay vô tình — chưa rõ). |

### Commit 4d93e93

- GitHub API `GET /repos/SK-Vietnam-Fishery/skvn-marine/commits/4d93e93` → **422 "No commit found for SHA: 4d93e93"**.
- Remote HEAD hiện tại: `f1e6143369870073fae35d873f2d1963e5ff59db`.
- Local repo chỉ có 1 commit (`253fb32 Update README.md`) nên không tra được nội dung 4d93e93 tại đây. Khả năng: commit local-only trên máy human (phù hợp ghi chú AGENTS.md: remote GitHub tụt hậu so với local), hoặc repo/branch khác, hoặc hash gõ sai. Cần human xác nhận repo/branch chứa 4d93e93 trước khi kết luận deploy gap cho theme.

### "Slider P1"

Không tìm thấy định nghĩa trong repo: grep `P1` trong `.context/planning/032` (Slider Parallax 1.3.8) và `026` (umbrella 1.3.6) = 0 kết quả; "P1" duy nhất trong file hero là "WP1 alignfull" (H8) — không liên quan. Chưa xác minh được "P1 local" là gì (preset? phase? priority-1 fix trong handoff vắng mặt?). **Cần human định nghĩa P1** trước khi chốt mục này.

## Snippet (dựng lại — handoff vắng mặt nên không có snippet JSON gốc)

Snippet đánh giá đã giao cho browser task (tương đương `Runtime.evaluate` yêu cầu trong handoff), cho từng phần tử mục tiêu: tag + text + class, `getComputedStyle` font-family / font-weight / font-size / color, `document.fonts.check('Inter'/'Instrument Serif')`, winning rule qua `CSS.getMatchedStylesForNode` (fallback: duyệt `document.styleSheets` + tính specificity), network font (`fonts.googleapis.com` / `fonts.gstatic.com`), trạng thái `[data-skvn-slider]` (`skvn-slider--initialized`, `img.complete/naturalWidth`), font-family của ancestor H4. **Kết quả: browser task báo JS-evaluate không khả thi trong môi trường đó nên snippet không chạy được** — xem § Chưa xác minh. Phần tĩnh (cascade + inventory) đã làm thay bằng curl + đọc trực tiếp file CSS live.

## Timeline — browser session 11:57–11:59 +07 (desktop, viewport 1887×786)

| Thời điểm | Quan sát |
|---|---|
| Load lần đầu | Không login wall / maintenance. Header + hero ảnh barracuda xanh + section "Why Choose Us". |
| +5s | Giống hệt, slide không đổi (1 slide, autoplay off — khớp điều tra hero). |
| +15s | Giống hệt. Ảnh hero render đầy đủ cả 3 thời điểm. |

Lưu ý: viewport 1887×786, rộng hơn mức ~1440px yêu cầu — môi trường browser không có điều khiển resize.

Xác minh cấu trúc từ cây DOM live (browser): "Fresh, Sustainable, Export-Ready" = heading level 1 trong slider; "Premium Vietnamese Seafood" = **heading level 1 (không phải h2)** trong slider; "Why Choose Us" = h1 ngoài slider; H4 = 1 cái duy nhất; tổng 3 H1 — khớp HTML tĩnh. Đoạn body dưới H4 ("With years of experience…") thấy trong ảnh chụp nhưng không lộ trong cây accessibility nên tag/class chưa xác minh qua browser (HTML tĩnh: `<p class="wp-block-paragraph">` rỗng ngay sau H4 — xem HTML).

## Chưa xác minh được (giới hạn tooling — không bịa số liệu)

- **Computed style runtime** (`font-family`/`font-weight`/`font-size`/`color` từng phần tử, winning rule + specificity đo tại runtime): browser task lần này — giống điều tra hero sáng nay — **không có JS-evaluate, network log hay console**. Kết luận cascade ở trên suy ra từ file CSS live đầy đủ (đã tải + đọc toàn bộ rule), không phải từ `getComputedStyle`. Cần một phiên CDP/DevTools thật (Cursor IDE Browser MCP như handoff nêu, hoặc DevTools trên máy human) để lấy số verbatim.
- **Inter có thực sự tải về không** (network `fonts.googleapis.com/css2?family=Inter…` từ `@import` dòng đầu slider CSS, `document.fonts`): chưa có network log. Nếu Inter fail, H1 hero vẫn sans-serif nhờ fallback system-ui — ảnh chụp không phân biệt được Inter vs system-ui.
- **`skvn-slider--initialized`, `img.complete/naturalWidth`**: chưa đo runtime (ảnh hero thấy render đầy đủ bằng mắt thường, không phải số đo).
- **Screenshots dạng file**: browser session chụp 0s/5s/15s nhưng không trả file ảnh về workspace — file này chỉ trích mô tả của session. Muốn ảnh đính kèm cần chạy lại bằng tooling có trả file.
- **Commit 4d93e93 / "slider P1"**: xem § Deploy gap — cần human cung cấp repo/branch/định nghĩa.
- **Thời điểm theme bỏ rule tĩnh h1–h6**: delta 41 byte chỉ là suy luận (xem trên).

## Khuyến nghị deploy (chưa làm — chờ human chọn)

1. **Theme — KHÔNG deploy gì cho RC-A/RC-B.** Live đã là 1.3.25 và rule gây H4 serif (nếu từng có) đã không còn trên live. Tuyệt đối **không deploy từ snapshot local 1.3.7** (nó còn rule tĩnh h1–h6 serif + thiếu ~19 KB CSS của live) — deploy local sẽ **đưa lỗi H4 serif trở lại** nếu rule đó từng là nguyên nhân.
2. **Plugin build — KHÔNG rebuild/redeploy cho RC-A/RC-B.** Live build (`?ver=1795578962`) đã chứa đủ rule Inter hero + fill-transparent + parallax markers. Local source tụt hậu so với live — sync repo từ live (hoặc từ máy human) trước đã, rồi mới làm việc tiếp trên plugin.
3. **Content re-save — KHÔNG cần.** H1/H4 đều là core Heading block thuần, không class font, không inline style font — re-save không đổi được gì. Vấn đề (nếu còn) nằm ở CSS/theme, không ở content.
4. **Quyết định thiết kế còn mở (cần human):** H1 hero Inter có giữ không? Theo OPEN tension 2026-06-12, slider-only Inter là lựa chọn conservative tạm thời, human review "retain, self-host, or promote into 1.6.0 typography system". Nếu muốn H1 hero về serif theme thì đó là đổi rule slider (`.skvn-slider--hero :where(...).wp-block-heading`), không phải đổi Customizer — và cần quyết cả H2/H3 trong slider có theo không.
5. **Đồng bộ repo (P0 trước mọi fix sau này):** live theme 1.3.25 + live plugin (fill-transparent, parallaxAdvanced…) đều chưa có trong repo local. Sync về rồi mới bàn fix/deploy tiếp, nếu không mọi sửa local đều làm trên base sai — đúng cảnh báo version drift từ điều tra hero sáng nay.
6. **Đo bổ sung (khi có tooling CDP/DevTools):** chạy snippet § Snippet một lượt để lấy computed style verbatim + network font (Inter load?) + `initialized`/`img.complete`. Không cần gấp vì cascade đã chốt, chỉ để khóa số liệu.

## Câu hỏi cho human

- [ ] Commit `4d93e93` nằm ở repo/branch nào (không có trên GitHub SK-Vietnam-Fishery/skvn-marine)? Nội dung của nó là gì?
- [ ] "Slider P1" là gì (preset / phase / priority-1 fix)? File/mốc nào định nghĩa nó?
- [ ] H1 hero giữ Inter (hiện trạng, theo tension 2026-06-12) hay chuyển về serif theme? Nếu chuyển, phạm vi: chỉ H1 hay cả H2/H3 trong slider?
- [ ] H4 serif human thấy trước đây là khi nào (trước hay sau deploy theme sáng nay)? Nếu trước, giả thiết rule tĩnh cũ là nguyên nhân có khớp thời điểm không?
- [ ] Có muốn tôi đo thêm một lượt CDP/DevTools thật (cần human chạy DevTools hoặc cung cấp HAR/console) để lấy computed style verbatim + xác nhận Inter load không?

## Checklist điều tra

- [x] Snapshot + screenshot 0s / 5s / 15s (không login wall)
- [x] HTML phục vụ: 3× H1 (2 trong slider), 1× H4, inline Customizer CSS đầy đủ, asset `?ver=`
- [x] CSS live: kiểm kê toàn bộ rule font-family (theme 1.3.25, 2 file slider, 18 style inline, GP 3.6.1, theme.json global styles, WindPress)
- [x] Specificity: slider (0,2,0) vs Customizer (0,1,2) — tính tay từ selector thật
- [x] Local source đối chiếu: `inc/customizer.php` (scope h1-h3), theme 1.3.7 (rule tĩnh h1–h6 serif), slider src (rule Inter)
- [x] Deploy gap: live 1.3.25 vs local 1.3.7, GitHub API commit 4d93e93, grep "P1"
- [ ] JS evaluate runtime (computed styles, winning rule, `document.fonts`, network, `initialized`) — **chưa làm được** (tool browser không có JS-eval/console/network)
- [ ] Screenshots dạng file đính kèm — **chưa có** (session chỉ trả mô tả)
- [ ] So preview vs published — không có 2 URL, không áp dụng

# Điều tra Hero Slider — nền trắng / text load trước

- **Target:** https://vipafood.com/home/ (page-id-143, `Home - VINH PHAT FOOD JSC`)
- **Ngày điều tra:** 2026-11-25, ~09:17–09:22 +07
- **Mode:** điều tra only — không sửa source, không deploy, không save post onsite.
- **File handoff:** `docs/workflows/prompts/hero-slider-white-background-browser-investigation-handoff.md`
- **Canonical copy:** file này (ingest từ `Downloads/hero-slider-white-background-investigation.md`, 2026-11-25).
- **Kết quả bắt buộc:** file này (phân loại H1–H8 + timeline + evidence). Không có fix nào được áp dụng.

## Verdict — đọc trước

**H1 CONFIRMED — root cause: slide hero đang ở chế độ fill transparent.**

- Slide mang class `skvn-slide--fill-transparent`, và trong CSS live có rule
  `.skvn-slider--hero .skvn-slide.skvn-slide--fill-transparent { background: transparent }`
  (specificity 0,3,0) thắng rule gradient hero (0,2,0). Nền gradient navy trong source vì vậy
  **không bao giờ được vẽ** trên slide này.
- Overlay cũng trong suốt: inline `style="opacity:0.00"`.
- Thứ duy nhất vẽ nền hero là tấm ảnh `<img>` (Barracuda WebP, 135 KB). Trước khi ảnh
  tải xong + decode xong, vùng hero chỉ còn nền trang (trắng) — đúng triệu chứng
  "nền trắng, text load trước": text là HTML, vẽ ngay; ảnh phải chờ download/decode.
- **Triệu chứng không tái hiện trong phiên browser lần này** (load ấm / đã cache):
  0s / 5s / 15s đều là ảnh xanh + chữ trắng/vàng. Điều này khớp với cơ chế trên —
  lỗi chỉ xuất hiện ở first paint / cold cache / mạng chậm, khi ảnh chưa về kịp.

## Timeline — browser session 09:18–09:20 +07 (desktop, viewport 1887×616)

| Thời điểm | Quan sát |
|---|---|
| Load lần đầu | Hero là ảnh underwater xanh (đàn cá barracuda), viền sóng trắng ở mép dưới. Không nền trắng, không preloader. |
| Reload ~0s | Giống hệt — ảnh xanh, không nền trắng, không preloader. |
| +5s sau reload | Giống hệt — ảnh xanh, không đổi. |
| +15s sau reload | Giống hệt — ảnh xanh, không đổi slide (đúng vì chỉ có 1 slide, autoplay off). |

Text hero ở cả 3 thời điểm (trên ảnh, không phải trên nền trắng):

- H2 "Premium Vietnamese Seafood" — trắng
- H1 "Fresh, Sustainable, Export-Ready" — vàng gold
- Subtitle "Certified Partner For Global Importers" — trắng
- Nút "Request Custom Quote" — nền trắng, chữ navy đậm
- Header/nav phía trên hero nền trắng chữ navy; vùng trắng dưới hero là nền trang
  dưới mép sóng của ảnh, không phải lỗi.

Không có login wall / maintenance page. Footer: "© 2026 VINH PHAT FOOD JSC • Built with GeneratePress".

## Evidence 1 — HTML phục vụ bởi server (curl, 25/11 ~09:20 +07)

`GET https://vipafood.com/home/` → **HTTP 200, 97.226 bytes, 1,92s**.

Wrapper slider (verbatim, đã rút gọn JSON config ở dưới):

```html
<div class="skvn-slider swiper alignfull skvn-slider--hero skvn-slider--height-viewport-below-header alignwide wp-block-skvn-marine-slider" aria-label="SKVN content slider" data-skvn-slider="{...}">
```

Config `data-skvn-slider` (giải mã từ `&quot;`):

```json
{"autoplay":false,"autoplayDelay":5000,"loop":false,"showArrows":false,"arrowStyle":"circle","arrowPosition":"side-center","showPagination":false,"paginationStyle":"dots","paginationPosition":"bottom-center","transitionStyle":"fade","transitionDuration":800,"contentMotion":"off","heightPreset":"viewport-below-header","slidesPerView":1,"slideCount":1,"enableParallax":false,"parallaxIntensity":"medium","parallaxAdvanced":false,"parallaxDepth":"both","parallaxDirection":"horizontal","parallaxTranslate":30,"parallaxScale":1.12,"parallaxInset":35,"parallaxBlur":0}
```

Slide (verbatim):

```html
<div style="--skvn-slide-bg-pos-x:58.00%;--skvn-slide-bg-pos-y:78.00%" class="skvn-slide swiper-slide skvn-slide--has-background skvn-slide--fill-transparent wp-block-skvn-marine-slide">
```

Ảnh hero (verbatim):

```html
<img decoding="async" alt="Vinh Phat Food - Ocean Blackfin Barracuda" class="skvn-slide__background-image" src="https://vipafood.com/wp-content/uploads/2025/12/Vinh-Phat-Food-Ocean-Blackfin-Barracuda-scaled.webp" title="Vinh Phat Food - Home 1">
```

Overlay (verbatim, rút gọn): `<span ... class="skvn-slide__overlay" style="opacity:0.00">`

Các đếm trong HTML phục vụ:

| Chuỗi | Số lần | Ý nghĩa |
|---|---|---|
| `skvn-slide__background-image` | 1 | Chỉ 1 slide, có ảnh |
| `skvn-slider--hero` | 1 | Preset hero có mặt (wrapper) |
| `skvn-slide--has-background` | 1 | Slide CÓ class này (khác chẩn đoán 16/10 — xem § Đối chiếu lịch sử) |
| `skvn-preloader` | **0** | Không markup, CSS hay JS preloader nào trên trang này |
| `skvn-slider--initialized` | 0 | Đúng kỳ vọng: class này do JS thêm lúc runtime, không có trong HTML tĩnh |
| `data-skvn-loading` | 0 | Attribute này **không tồn tại** trong output render (cả local lẫn live) — mục check trong handoff trả về "absent", không phải tín hiệu lỗi |

Body class (verbatim, rút gọn): `wp-singular page-template-default page page-id-143 ... wp-theme-generatepress wp-child-theme-skvn-marine ... skvn-hide-title skvn-full-width-canvas ...`

Stylesheet (12 link, các cái liên quan):

- `skvn-marine-slider-core-css` — `.../skvn-marine-blocks/build/view.ts.css?ver=1795535220`
- `skvn-marine-slider-view-css` — `.../skvn-marine-blocks/build/style-view.ts.css?ver=1795535220`
- `skvn-marine-blocks-editor-css` — `.../build/style-index.ts.css` (CSS editor cũng được enqueue ở frontend — ghi nhận, không phải nguyên nhân hero)
- `generate-style-css` — `.../themes/generatepress/assets/css/main.min.css?ver=3.6.1`
- `skvn-marine-style-css` / `generate-child-css` — `.../themes/skvn-marine/style.css?ver=1795447796`
- `skvn-gfonts-instrument-css` — Google Fonts Instrument Serif
- Không có link stylesheet WindPress/Tailwind nào trong 12 link.

Script liên quan: `skvn-marine-slider-view-js` (`.../build/view.ts.js?ver=94b203474232f82429ae`),
`skvn-marine-animations-js` (theme).

## Evidence 2 — CSS/JS/ảnh live (curl trực tiếp, 25/11 ~09:21 +07)

| File | HTTP | Size | Thời gian |
|---|---|---|---|
| `build/style-view.ts.css?ver=1795535220` | 200 | 25.886 bytes | 1,90s |
| `build/view.ts.css?ver=1795535220` | 200 | 13.508 bytes | 1,59s |
| `build/view.ts.js?ver=94b203474232f82429ae` | 200 | 112.386 bytes | — |
| `themes/skvn-marine/style.css?ver=1795447796` | 200 | 123.399 bytes | — |
| Ảnh hero `.../2025/12/Vinh-Phat-Food-Ocean-Blackfin-Barracuda-scaled.webp` | 200, `image/webp` | 134.646 bytes, 2560×1440, WebP hợp lệ | 1,85s |

**Rule quyết định (trong `style-view.ts.css` live, verbatim):**

```css
.skvn-slider--hero .skvn-slide{background:linear-gradient(135deg,rgba(7,59,90,.96),rgba(17,119,160,.82)),#073b5a;...}
.skvn-slider--hero .skvn-slide.skvn-slide--fill-transparent{background:transparent}
```

Specificity: hero gradient (0,2,0) < fill-transparent (0,3,0) → **transparent thắng**.
Rule overlay: `.skvn-slide__overlay{background:#073b5a;...}` nhưng inline `opacity:0.00`
làm nó vô hình. Rule chữ trắng: `.skvn-slide--has-background,...{color:#fff}` — có tác dụng
vì slide có class đó (H2/H1 trắng/vàng vẽ ngay từ HTML, trước cả khi ảnh về).

**Dòng đầu file `style-view.ts.css` live (verbatim):**

```css
@import url(https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap);
```

Toàn bộ stylesheet slider đứng sau một lần fetch Google Fonts — xem H3.

**Theme CSS:** `style.css` live (123.399 bytes) chứa **0 rule `skvn-slide`** và **0 lần
`fill-transparent`** — theme không chạm tới slide (xem H5).

**`view.ts.js` live:** chứa `skvn-slider--initialized` 3 lần, `skvn-slider--static` 1 lần,
`fill-transparent` 0 lần → class fill do **PHP render** phía server gắn, không phải JS;
logic initialized/static khớp bản local (1 slide → static, không initialized).

**Ảnh hero:** `decoding="async"`, không có `fetchpriority`, không có `width`/`height`.
Mở standalone trong tab thứ hai: load thành công, đúng ảnh barracuda xanh 2560×1440.

## Phân loại H1–H8

| # | Giả thuyết | Kết luận | Evidence |
|---|---|---|---|
| H1 | Transparent fill | **CONFIRMED — root cause** | Slide có class `skvn-slide--fill-transparent`; rule (0,3,0) `background:transparent` thắng gradient hero (0,2,0); overlay inline `opacity:0.00`; ảnh là thứ duy nhất vẽ nền. Trước khi ảnh vẽ xong, hero = nền trang trắng + text đã vẽ. |
| H2 | Ảnh 404 / preview ID | **RULED OUT** | Ảnh HTTP 200, WebP hợp lệ 2560×1440, 134.646 bytes; `src` là URL uploads thật (`.../2025/12/...-scaled.webp`), không phải preview/blob; browser mở standalone thành công. |
| H3 | FOUC CSS | **LIKELY — góp phần, không phải root cause duy nhất** | Dòng đầu slider CSS là `@import` Google Fonts Inter; file 25,9 KB mất 1,90s qua curl. Trước khi sheet này áp dụng, slide không có nền và chữ còn theo màu theme. Nhưng kể cả khi CSS đã áp dụng xong, nền vẫn transparent (H1) — FOUC chỉ giải thích "text trước", H1 mới giải thích "nền trắng". Không có network log trong trình duyệt để đo timing first-paint thật (xem § Chưa xác minh). |
| H4 | Không phải hero preset | **RULED OUT** | Wrapper có `skvn-slider--hero`; rule hero có trong CSS live; config `heightPreset: viewport-below-header`. |
| H5 | Theme override | **RULED OUT** | Theme `style.css` live: 0 rule `skvn-slide`, 0 lần `fill-transparent`. Rule transparent nằm trong CSS của plugin (`build/style-view.ts.css`). |
| H6 | Transfer treo (ảnh tải treo) | **RULED OUT (dạng treo); delay thường vẫn còn** | Không có transfer nào treo: ảnh 200, đủ 134.646 bytes, ~1,85s qua curl, mở standalone OK. Delay còn lại là download + `decoding="async"` thông thường, đã tính trong H1/H3 — không phải kết nối treo. |
| H7 | Preloader ready trước ảnh | **RULED OUT trên /home/** | `skvn-preloader`: 0 lần trong HTML phục vụ (không markup/CSS/JS); không thấy preloader ở 0s/5s/15s trong browser. Preloader có thể đang off, hoặc scope `front` (`is_front_page()`) không bao `/home/` — nhưng trên URL này nó không tham gia. |
| H8 | WP1 alignfull | **RULED OUT** | Theo brief + evidence: wrapper có `alignfull`/`alignwide` và CSS live có rule reset margin cho `.entry-content .wp-block-skvn-marine-slider.skvn-slider.alignfull/alignwide`; screenshot không có tràn ngang; vùng trắng dưới hero là nền trang dưới mép sóng, không phải khe alignfull. |

## Chuỗi nguyên nhân (State Delta)

- **State A (ĐÚNG — load ấm / đã cache, phiên browser 25/11):** ảnh đã có trong cache,
  vẽ ngay cùng text → hero xanh, không thấy lỗi.
- **State B (SAI — first paint / cold cache / mạng chậm):** HTML + text vẽ ngay;
  ảnh 135 KB chưa tải/decode xong; slide transparent + overlay 0 nên không có gì
  che nền trang trắng → "nền trắng, text load trước".
- **Delta duy nhất:** ảnh đã vẽ hay chưa. Không có layer nào khác vẽ nền hero
  (gradient bị rule transparent đè, overlay opacity 0, preloader không chạy,
  theme không override).

## Đối chiếu lịch sử (memory 2026-10-16)

Chẩn đoán 16/10 trên cùng trang: cả 2 slide **thiếu** `skvn-slide--has-background`,
rule chữ trắng (0,1,0) thua rule heading của theme (0,1,2) → chữ tối trên nền gradient.
**Lỗi đó đã được sửa trên slide hiện tại:** slide nay CÓ `skvn-slide--has-background`
(chữ trắng/vàng vẽ đúng). Vấn đề hiện tại là cơ chế khác và mới hơn:
`skvn-slide--fill-transparent` + overlay 0.

## Version drift — cảnh báo trước khi fix

Plugin live có thể **mới hơn** bản đã deploy lên vipafood tại thời điểm điều tra (ver build `1795535220`).

- Live onsite: focal `--skvn-slide-bg-pos-x/y`, JSON parallax/contentMotion đầy đủ như Evidence 1.
- Repo dev (2026-11-25): đã có `skvn-slide--fill-transparent` trong `src/slider/style.css` + `modules/slider-render/slider-render.php` — **có thể fix product trong repo** sau khi human chọn hướng; vẫn cần so semver/build với live trước deploy.

## Chưa xác minh được (giới hạn tooling — không bịa số liệu)

Browser dùng cho điều tra lần này **không có** JS-evaluate, network log hay console
(DevTools không mở được bằng Ctrl+Shift+J; `view-source:` bị từ chối), nên các mục
sau chưa có số liệu runtime:

- Giá trị runtime: `skvn-slider--initialized`, `dataset.skvnSliderInitialized`,
  computed `background-color`/`background-image` của slide, `img.complete /
  naturalWidth`, computed opacity của `.skvn-slide__bg` — chưa đo được trong DOM live.
  (Chỉ biết: `view.ts.js` live chứa cả `initialized` và `static`; với 1 slide,
  logic local sẽ đi nhánh static, không initialized — nhưng giá trị runtime live
  chưa được xác nhận.)
- Timing first-paint / cold-cache: white flash **chưa tái hiện** trong phiên này
  (load ấm). Cần một lượt cold-cache + throttle mới đo được nó kéo dài bao lâu.
- `fill-transparent` là lựa chọn có chủ ý trong editor hay là default của phiên bản
  plugin mới — không suy ra được từ HTML/CSS; cần human kiểm tra trong editor.
- Network list đầy đủ (failed requests, timing từng file) — chưa có; chỉ có
  HTTP/size/time đo bằng curl cho 5 file chính, tất cả đều 200.

## Hướng fix đề xuất (chưa làm — chờ human chọn)

1. **A (root-cause): đổi fill của slide hero từ transparent → gradient/solid**
   (setting trong editor, nếu có) — nền navy vẽ ngay cả khi ảnh chưa về; ảnh vẫn
   là lớp trên. Đây là hướng sửa đúng H1.
2. **B (kết hợp với A): preload ảnh hero + `fetchpriority="high"`** — rút ngắn
   khoảng trắng còn lại; riêng B không sửa được H1.
3. **C (không phải fix H1): tăng overlayOpacity (hiện 0.00)** — chỉ làm tối ảnh khi
   ảnh đã về; không che nền trắng lúc ảnh chưa về.
4. **D (hỗ trợ H3): tách `@import` Inter khỏi đầu slider CSS** (enqueue font riêng /
   preload) — giảm FOUC; không sửa H1.

Đề xuất: **A (+B nếu muốn)**. Cần human xác nhận trước:

- [ ] Trong editor, fill của slide hero đang là Transparent có chủ ý hay vô tình/default?
- [ ] Chọn hướng fix: A / A+B / hướng khác?
- [ ] Có muốn đo thêm một lượt cold-cache + throttle (DevTools HAR) để ghi thời gian white flash thực tế không?
- [ ] Fix onsite nhanh (editor A) hay product (vd. hero + có ảnh vẫn giữ gradient fallback dưới ảnh)?

## Checklist điều tra

- [x] Snapshot + screenshot 0s / 5s / 15s (không login wall)
- [x] HTML phục vụ: wrapper, config JSON, slide class, img src, overlay, preloader
- [x] CSS live: rule fill-transparent vs hero gradient, @import, overlay, has-background
- [x] Theme CSS: không rule skvn-slide (H5)
- [x] Ảnh hero: HTTP 200, WebP hợp lệ, mở standalone OK (H2)
- [x] File CSS/JS slider: HTTP 200 (H3 một phần)
- [ ] JS evaluate runtime (`initialized`, computed styles, `img.complete/naturalWidth`) — **chưa làm được** (tool browser không có JS-eval/console/network)
- [ ] Network log đầy đủ + cold-cache/throttled run — **chưa làm được**, cần human hoặc tooling khác
- [ ] So preview vs published — không có 2 URL, không áp dụng
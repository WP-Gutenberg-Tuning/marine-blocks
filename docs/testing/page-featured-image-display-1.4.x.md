# Runbook — SKVN Feature Image (Page Display) 1.4.x

> Version ghi `1.4.x` placeholder — chờ human chốt SemVer chính thức (W4.1). Đổi tên file theo version khi chốt.
> Scope: featured image display mode (Default / Hidden / Full-width hero) quản bằng panel **SKVN Feature Image** trong editor, thay CSS inline theo tên file.

## Preconditions

- Runtime có 3 file source đã sửa (source repo → runtime, cùng path):
  - `wp-content/themes/skvn-marine/style.css`
  - `wp-content/themes/skvn-marine/inc/page-display-controls.php`
  - `wp-content/themes/skvn-marine/assets/js/page-display-controls.js`
- Hard refresh cả frontend lẫn editor (filemtime cache-bust, nhưng CSS inline/preloader có thể cache).
- Page test chính: **page 1031** (có featured image). Phụ: Home, 1 trang loài, Shop/archive.
- Không kích hoạt WindPress trong lượt test này.

## Steps

### T1 — Default (baseline)

1. Editor page 1031 → panel **SKVN Feature Image** → Featured image display = Default.
2. Frontend: featured image render như GeneratePress hiện tại (`.featured-image.page-header-image`, trong container 1200px, margin-top 20px).

**PASS:** DOM và computed giống trước khi có feature (không body class `skvn-page-hero-active` / `skvn-hide-featured-image`).

### T2 — Hidden

1. Chọn Hidden → Save → xem frontend.
2. Frontend: **không còn** featured image, wrapper `.featured-image`, margin 20px, khoảng trắng; không request ảnh featured.
3. DevTools Network: không tải URL ảnh featured của page.

**PASS:** Không wrapper, không ảnh tải. Không ảnh hưởng archive/Shop/related/OG.

### T3 — Full-width hero + Below header (mặc định)

1. Chọn Full-width hero; Hero position = Below header; Hero height lần lượt Small → Medium → Large.
2. Frontend: section `.skvn-page-hero` full bề ngang viewport, **sát mép dưới header, gap = 0**; không container 1200px, không margin 20px.
3. Chiều cao theo token (`--skvn-page-hero-height`):
   - Small `clamp(300px, 42vh, 460px)`
   - Medium `clamp(380px, 56vh, 620px)`
   - Large `clamp(460px, 72vh, 760px)`
4. Focal point Left/Center/Right: `object-position` = `left center` / `center center` / `right center`; chủ thể chính không bị crop mất.
5. Overlay None/Dark gradient: gradient là DOM layer `.skvn-page-hero__overlay` (`aria-hidden`, `pointer-events:none`).
6. Show page title in hero on: H1 thật `.skvn-page-hero__title` trong hero; **không** còn H1 GP mặc định (body `skvn-hide-title`); off: không H1 tự thêm, H1 content giữ nguyên.
7. DevTools: `img.skvn-page-hero__image` có `fetchpriority="high"`, `loading="eager"`, `sizes="100vw"`, srcset đầy đủ.

**PASS:** Đủ 1–7, không tràn ngang, không kéo giãn ảnh (`object-fit: cover`).

### T4 — Full-width hero + Under transparent header

1. Hero position = Under transparent header.
2. Frontend: header trong suốt đè lên phần trên hero; menu/logo màu trắng đọc được trên ảnh; nếu overlay dark gradient bật thì menu càng rõ.
3. Dropdown desktop: nền tối `rgba(6,16,28,.95)`, item đọc được, hover/focus hoạt động.
4. Mobile: hamburger mở được, menu item đọc được trên nền hero.
5. Admin bar: khi logged-in, header không bị đè bởi admin bar (`top: 32px`); hero vẫn full bề ngang.
6. **Sticky khi cuộn: hiện N/A** — GP không có sticky header sẵn (không GP Premium). Ghi kết quả quan sát; nếu human muốn sticky-đậm-khi-cuộn → scope riêng.

**PASS:** 1–5; mục 6 ghi N/A hoặc tạo scope mới.

### T5 — State persistence

1. Lưu, tải lại editor: mọi select/toggle giữ đúng giá trị.
2. Đổi preset sang SKVN Landing Canvas → Featured image = Hidden, hero metas reset default; đổi về Custom settings → **giữ nguyên** giá trị vừa được preset áp; chỉnh thủ công → preset key không đổi.
3. Bật Hide site header (panel SKVN Page Display) → Hero position bị disable về Below header kèm cảnh báo.

**PASS:** Không tự reset lựa chọn thủ công; cảnh báo hiện đúng.

### T6 — Responsive + trang khác

1. Desktop (1440/1280), tablet (768), mobile (375): hero không tràn ngang, không chồng chữ, focal giữ chủ thể.
2. Home, 1 trang loài, Shop/archive: featured image archive/related không đổi; OG image (share preview/Rank Math) không đổi.

**PASS:** Không regression ở mọi trang.

### T7 — Console đo footer lockup (W1, cùng đợt deploy)

```js
(function(){var b=document.querySelector('.skvn-footer-brand .wp-block-columns');if(!b)return console.log('no brand columns');
[...b.children].forEach(function(c){var r=c.getBoundingClientRect(),s=getComputedStyle(c);console.log(c.className,Math.round(r.width)+'x'+Math.round(r.height),'flex-grow:'+s.flexGrow,'basis:'+s.flexBasis);});
console.log('row:',Math.round(b.getBoundingClientRect().height),'style:',getComputedStyle(b).alignItems)})()
```

**PASS (DP-27a):** row height = max(logo box ~61.78px, cột chữ); computed margin = 0 cả hai cột; `alignItems: center`. Chạy desktop/tablet/mobile, gửi trước/sau.

## Evidence cần gửi lại

- T1–T6: screenshot frontend + DevTools computed (hero section, header, H1) từng chế độ; lưu/tải lại state.
- T7: output console 3 breakpoint.
- FAIL: screenshot + computed + URL + viewport.

## Restore

- Xóa 3 rule footer lockup `style.css:792–816` và khối hero `style.css:970+` (đoạn `/* Featured image display modes */`).
- Revert PHP/JS theo diff từng file — **không** `git checkout` (các file có thay đổi chưa commit khác).
- Trang loài giữ CSS inline workaround cho tới W3 pass từng trang.

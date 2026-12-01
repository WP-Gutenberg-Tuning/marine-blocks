# Prompt — Điều tra Hero Slider trắng / text load trước (browser agent)

Ngày: **2026-11-25**. Human copy khối `text` bên dưới cho agent có **browser automation** (Cursor IDE Browser MCP hoặc tương đương).  
Mode: **điều tra + báo cáo** — không sửa source trừ khi human nói `fix` / `implement` sau khi có root cause.

Bối cảnh chat: onsite `vipafood.com` preview hero trắng, chữ hiện trước; status bar “Transferring data…”. Phân tích repo đã liệt kê giả thuyết (fill transparent, ảnh 404, FOUC CSS, preloader vs ảnh). Agent browser **xác minh bằng evidence**, không đoán.

```text
Bạn làm việc trên máy human. Repo source (đọc khi cần đối chiếu markup/CSS): D:\Github\skvn-marine.
WordPress runtime local (nếu human yêu cầu so sánh): .local/ENVIRONMENT.md — http://localhost:8080.

## Nhiệm vụ

Điều tra hiện tượng **Hero Slider: nền trắng (hoặc không đủ nền), text/buttons hiện trước**, trên URL human cung cấp (mặc định bắt đầu từ URL đã báo trong chat; nếu thiếu thì hỏi human 1 URL published + 1 URL preview).

Kết quả bắt buộc:
1. File evidence: docs/testing/hero-slider-white-background-investigation.md (tạo hoặc cập nhật).
2. Reply ngắn: **Root cause tier** (confirmed / likely / ruled out) cho từng giả thuyết H1–H8 bên dưới.
3. Nếu confirmed là data/config (ảnh, fill, preset) — không code. Nếu confirmed là asset/enqueue/CSS — ghi file:line repo + đề xuất fix tách task, không tự implement.

## Đọc trước (chỉ khi cần đối chiếu — không đọc hết repo)

- d:\Github\skvn-marine\.agents\skills\ui-debug\SKILL.md — State Delta, 5 trục.
- wp-content/plugins/skvn-marine-blocks/src/slider/style.css — `.skvn-slider--hero .skvn-slide` (gradient), `.skvn-slide--fill-transparent`.
- wp-content/plugins/skvn-marine-blocks/modules/slider-render/slider-render.php — render ảnh/overlay.
- wp-content/plugins/skvn-marine-blocks/src/slider/view.ts — `skvn:slider-ready`, preloader gate.
- wp-content/themes/skvn-marine/inc/preloader.php — `data-skvn-loading`, chờ slider ready.

Không sửa themes/generatepress/**. Không deploy production. Không đổi nội dung trên site trừ khi human cho phép rõ.

## Giả thuyết cần phân loại (H1–H8)

| ID | Giả thuyết |
|----|------------|
| H1 | Slide `backgroundFillMode: transparent` → nền trang trắng lộ khi ảnh chưa load |
| H2 | `backgroundImageId` / URL ảnh 404 hoặc preview không resolve attachment |
| H3 | CSS plugin slider chưa load / cache — FOUC (body trắng, sau vài giây hết) |
| H4 | Block không phải preset hero (`skvn-slider--hero` thiếu) hoặc không phải SKVN slider |
| H5 | Theme/WindPress override `background` trên `.skvn-slide` |
| H6 | Trang treo transfer (TTFB/script) — user thấy trạng thái giữa load |
| H7 | Preloader release trước khi ảnh hero decode (geometry ready ≠ image ready) |
| H8 | WP 1.3.25 WP1 alignfull — chỉ để ruled out |

## Browser workflow (bắt buộc)

### A. Hai states

Ghi vào test file:

- State A (đúng): human mô tả hoặc sau hard refresh khi đã “ổn” (nếu có).
- State B (sai): lần load đầu / preview / screenshot human gửi.
- Delta: thời điểm, logged in, preview vs published, cache.

### B. Chuẩn bị

1. browser_tabs list → navigate URL target (giữ tab preview nếu human cần login).
2. Nếu WP login wall: **DỪNG**, nhờ human login hoặc cung cấp URL public / basic auth.
3. Hard reload (empty cache nếu MCP hỗ trợ; không thì ghi limitation).
4. browser_snapshot + browser_take_screenshot ngay sau load và **sau 5s**, **sau 15s** (time delta H3/H6/H7).

### C. DOM / computed (CDP `Runtime.evaluate` hoặc snapshot)

Trên hero đầu tiên (`[data-skvn-slider]` hoặc `.skvn-slider--hero`):

Trả về JSON (copy vào test file):

```js
(() => {
  const root = document.querySelector('[data-skvn-slider]');
  const slide = root?.querySelector('.skvn-slide');
  const img = slide?.querySelector('.skvn-slide__background-image, .skvn-slide__bg img');
  if (!root || !slide) return { error: 'no slider/slide' };
  const csRoot = getComputedStyle(root);
  const csSlide = getComputedStyle(slide);
  return {
    url: location.href,
    rootClass: root.className,
    slideClass: slide.className,
    htmlHasSkvnLoading: document.documentElement.hasAttribute('data-skvn-loading'),
    sliderInitialized: root.classList.contains('skvn-slider--initialized'),
    sliderReady: root.dataset.skvnSliderReady,
    slideBackground: csSlide.background?.slice(0, 120),
    slideBackgroundColor: csSlide.backgroundColor,
    imgSrc: img?.getAttribute('src') ?? null,
    imgComplete: img?.complete ?? null,
    imgNaturalWidth: img?.naturalWidth ?? null,
    rootWidth: root.getBoundingClientRect().width,
    rootHeight: root.getBoundingClientRect().height,
    slideHeight: slide.getBoundingClientRect().height,
  };
})();
```

### D. Network

- Có request tới `skvn-marine-blocks` view/style bundle? status?
- Request ảnh hero (`src` từ C): status, timing, cache.
- Google Fonts / `@import` từ slider CSS có block?

### E. So sánh preview vs published

Nếu human cho 2 URL: lặp C+D trên cả hai; ghi khác biệt `imgSrc`, class fill, CSS.

### F. Disable JS (nếu tool cho phép hoặc human chạy)

- Gradient hero vẫn phải có khi **không** transparent (rule CSS tĩnh).
- Nếu chỉ sai khi có JS → hướng Swiper/init; nếu sai cả khi tắt JS → CSS/class/data.

## Pass / fail điều tra

**PASS (đủ để human quyết):**
- Ít nhất 1 giả thuyết H1–H7 có tier **confirmed** hoặc **likely** kèm artifact (screenshot, network status, JSON evaluate, class list).
- WP1 (H8) ghi **ruled out** với lý do 1 dòng.

**FAIL (dừng và báo human):**
- Không login được, không thấy slider trên page, URL sai trang Home.

## Dừng — không code khi

- Chỉ thiếu ảnh media library / fill transparent trong content.
- Cần sửa DB/post content onsite — báo human, không tự save post.

## Deliverable trong docs/testing/hero-slider-white-background-investigation.md

Mẫu:

- Target URLs
- Preconditions (logged in?, plugin version nếu đọc được từ ?ver=)
- Steps đã chạy
- Bảng H1–H8: Tier | Evidence
- Timeline screenshots (0s / 5s / 15s)
- JSON evaluate (paste)
- Kết luận 1 đoạn + **việc human tiếp** vs **việc coding task riêng** (nếu có)

## Command / collaboration

- Không chạy npm build trong repo trừ human yêu cầu.
- Nếu browser MCP timeout/block: một lần báo human, đưa checklist C+D để human chạy DevTools tay — không poll vô hạn.

Human có thể đính kèm screenshot cũ và URL chính xác trong message khi paste prompt này.
```

## Ghi chú cho human khi paste

- Thêm dòng đầu message: `URL: …` và `So sánh: …` (nếu có).
- Nếu chỉ điều tra onsite production: agent **không** cần WSL build.
- Fix code chỉ mở task mới sau khi tier **confirmed** + human nói implement.
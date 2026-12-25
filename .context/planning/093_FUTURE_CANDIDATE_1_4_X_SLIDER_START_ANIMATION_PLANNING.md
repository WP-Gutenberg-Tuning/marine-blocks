# Slider start animation (Future Candidate 1.4.x)

**Status:** `FUTURE_CANDIDATE` — tension only. Không implementation, không gán SemVer, không bump metadata, không xếp slot trong hàng 1.4.0 → 1.4.3.  
**Recorded:** 2026-11-24. Human: lập plan animation cho slider lúc bắt đầu; chỉ là tension; đưa vào 1.4.x để sắp lịch sau.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25, 1.3.24, hay 1.3.21 đã đóng.

### Cập nhật bổ sung — 2026-11-26

Current 1.3.25 và chỗ trong kho 1.4.x vẫn đúng. Hai việc slider khác cũng đang treo sang 1.4.x. Chúng không thuộc acceptance SSA-01–05.

- **Hero fill trắng:** tension OPEN 2026-11-25. `backgroundFillMode: transparent` vẫn gắn khi slide có ảnh, nên lớp gradient hero bị đè trước khi ảnh decode. Hướng đã ghi: 3α (transparent chỉ khi không có ảnh) và 4D (bỏ `@import` Inter trong `src/slider/style.css`). Ideation `docs/ideations/promoted/slider/hero-slider-transparent-fill-1.4.x.md`. Interim là loading, không phải animation lúc bắt đầu. Không dùng fade của plan này để che flash đó.
- **4D / Inter** còn chạm tension OPEN 2026-06-12 (Inter chỉ trong Slider, typography site thuộc 1.6.0) và plan 094 (font heading Hero). Gỡ `@import` phải đối chiếu hai chỗ đó. Không gộp vào entrance.
- Chưa có file plan riêng cho hero fill. Không lấy số 1.4.4. Không chen hàng 1.4.0 → 1.4.3 → Inserter.

---

## 1. Vấn đề

Slide đang xem lúc slider bắt đầu (tải trang / sau khi Swiper init) hiện ở trạng thái cuối. Motion chữ đã có chỉ chạy khi **đổi slide**, không chạy trên lần xuất hiện đầu.

Human muốn phát triển animation cho thời điểm bắt đầu đó. Chưa chọn hình, chưa chọn version. Ghi tension và xếp vào kho 1.4.x.

## 2. Đã có — không làm lại

| Việc | Ở đâu | Giới hạn |
|---|---|---|
| Chuyển slide (Slide, Fade, Directional wipe, Zoom out) | `skvn-marine/slider`, Swiper | Swiper sở hữu nhịp đổi slide |
| Text motion Off / Stagger / Fade | Plan [075](archived/plugin/slider/075_VER_1_3_21_SLIDER_TEXT_STAGGER_PLAN.md), research [074](074_VER_1_3_21_SLIDER_TEXT_ANIMATION_RESEARCH.md) | “Slide đang xem lúc tải hiện sẵn, không entrance.” |
| Parallax nền | Decision `docs/decisions/slider-parallax-both-1.3.8.md` | Chỉ nền, không chữ |
| Step Slider text | `docs/decisions/sliders/step-slider/step-slider-text-animation-1.3.24.md` | Block khác. Không gộp vào plan này |
| Phác first-slide fade | `docs/decisions/block-animation-strategy.md` mục Slider Entrance Animation | **Chưa có trong source.** `skvn-slide--entered` không có trong `src/slider/` |

## 3. Tension

Quyết định motion đang khóa hướng này:

- Slider không bọc entrance bên ngoài. Swiper sở hữu timing.
- Hero không có entrance mặc định: làm chậm nội dung đầu, dễ lệch hình, viewport đầu kém trực tiếp. Ngoại lệ cần duyệt thiết kế rõ.
- “Slider first-slide entrance” nằm trong danh sách **deferred** cho đến khi có case nội dung thật (`block-animation-strategy.md`, mục 1.2.0 Implementation Placement).
- Phác CSS trong cùng doc đặt `.skvn-slide { opacity: 0 }` rồi mới thêm `.skvn-slide--entered`. Cách đó giấu slide khi chưa có JS và đụng luật editor không giấu nội dung bằng `opacity: 0`. **Không copy phác đó khi làm sau.**

Làm animation lúc bắt đầu là ngoại lệ của quyết định trên. Chưa duyệt ngoại lệ thì không code. Khi duyệt, sửa `docs/decisions/block-animation-strategy.md` trong cùng đợt, không để doc cũ vẫn nói “deferred / hero không entrance”.

Severity của tension: **low**. Không chặn 1.3.25.

## 4. Phạm vi khi được xếp lịch

Trong phạm vi thảo luận:

- Block `skvn-marine/slider` + `skvn-marine/slide`.
- Một lần, lúc slider bắt đầu trên frontend (slide active đầu tiên).
- Plugin tự mang CSS/JS, `prefers-reduced-motion`, và fallback không JS. Không phụ thuộc theme `animations.js` hay WindPress.

Ngoài phạm vi cho đến khi human mở thêm:

- Step Slider, Collection carousel, theme scroll-reveal.
- Timeline, In/Out, easing tự nhập, cắt từng ký tự (075 §8.2 vẫn chờ nhu cầu riêng).
- Parallax trên chữ.
- Dependency motion mới (GSAP hoặc tương đương).
- Dùng fade để che DP-09 (slider `viewport-below-header` nhích size sau load). Animation không phải bản sửa geometry đó.

## 5. Hướng để chọn lúc sắp lịch

Chưa chọn. Bảng này chỉ để khỏi mất các hướng đã loại trừ ngầm.

| | Hướng | Việc được | Giá |
|---|---|---|---|
| **A — Giữ như hiện tại** | Slide đầu hiện ngay | Không thêm attr, không đụng hero | Đúng quyết định đang có. Default nếu chưa sắp lịch |
| **B — Fade cả slide sau init** | Giống phác trong decision, nhưng opacity 0 chỉ sau khi JS gắn class chuẩn bị, không ghi opacity 0 lên slide chưa init | Một nhịp vào cho cả khung | Dễ đụng no-JS, editor, và cảm giác hero. Phải sửa decision |
| **C — Chạy lại Text motion một lần trên slide đầu** | Stagger/Fade đã có cũng áp cho lần tải, vẫn mặc định Off | Không thêm preset mới | Đổi nghĩa 075 (“lúc tải không entrance”). Slide Off vẫn đứng yên |
| **D — Preset riêng “On start”** | Off / Fade khung / Stagger chữ, governed, mặc định Off | Tách bạch với motion lúc đổi slide | Thêm attribute. Cần duyệt hero exception |

Khuyến nghị lúc ghi: **A** cho đến khi human xếp slot và chọn B, C, hoặc D. Không mặc định bật trên slider đã lưu.

## 6. Luật giữ khi làm (chưa phải việc của lượt này)

- Mặc định Off. Slider đã lưu không đổi hình.
- `prefers-reduced-motion: reduce`: trạng thái cuối, không transform, không delay.
- Chưa init và không JS: chữ và ảnh đọc được. Không `opacity: 0` trên markup đã lưu.
- Editor: không chạy, không làm mờ chữ.
- Chỉ `opacity` và `transform`. Không animate width/height (DP-09 vẫn là việc riêng).
- Swiper vẫn là controller duy nhất của việc đổi slide. Animation đầu không được bắn thêm một lần chuyển slide.
- Một slide và carousel nhiều card: chốt lại lúc execution; mặc định thảo luận là không chạy trên `slidesPerView` > 1, cùng điều kiện text motion hiện tại.
- Sửa decision motion trong cùng đợt nếu chọn khác A.

## 7. Lịch

Kho **1.4.x**, SemVer chưa gán. Không lấy số 1.4.4. Không chen trước 1.4.0 Migration. Không nối vào hàng đã chốt 1.4.0 → 1.4.1 → 1.4.2 → 1.4.3 → Inserter.

Sắp thứ tự khi human xếp queue 1.4.x. Start cần lệnh riêng sau khi đã chọn hướng ở mục 5 và đã sửa decision nếu hướng khác A.

Acceptance hạt giống, tất cả **Chưa làm**, chưa phải checklist current:

| ID | Mong đợi |
|---|---|
| SSA-01 | Slider đã lưu và preset Off: slide đầu hiện ngay, giống hiện tại |
| SSA-02 | Hướng đã chọn chỉ chạy một lần lúc bắt đầu, trên frontend đã init |
| SSA-03 | Reduced-motion, không JS, và editor: nội dung hiện, không opacity 0 |
| SSA-04 | Đổi slide sau đó vẫn theo transition và Text motion hiện có |
| SSA-05 | `block-animation-strategy.md` khớp hướng đã duyệt |

Runbook `docs/testing/` chỉ tạo khi mở task, không tạo trong lượt ghi tension.

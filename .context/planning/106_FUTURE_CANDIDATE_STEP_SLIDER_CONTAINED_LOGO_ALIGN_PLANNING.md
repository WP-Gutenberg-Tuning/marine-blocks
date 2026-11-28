# Step Slider contained — mép chữ trùng mép logo

**Status:** Source viết cùng lúc với plan, 2026-11-28. Acceptance chưa kiểm trên trang. Chưa gán SemVer, không bump metadata.  
**Recorded:** 2026-11-28. Human: chữ Text column Contained ngang với logo; vạch đỏ trên ảnh là mép trái logo. Lệnh: ghi plan và sửa theo plan.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25.  
**Nối:** [095](095_FUTURE_CANDIDATE_STEP_SLIDER_TEXT_COLUMN_LAYOUT_PLANNING.md). Hộp 1200px và class `is-text-contained` giữ nguyên. Plan này chỉ đổi padding ngang của hộp đó.

## Đã đọc

CONVENTION: Chỉ mục đọc, A2.1–A2.2, A3. Hàng CSS frontend. `docs/standards/css-layout-safety-contract.md` phần owner chiều rộng. Không đọc hết CONVENTION.

## 1. Vấn đề

Logo và cột chữ contained cùng một cột 1200px căn giữa.

- Logo: `.inside-header` có `max-width: var(--skvn-wide-width)` (`1200px`) và `padding-inline: 1rem`. Từ 768px, `padding-inline: 1.5rem` (`style.css`).
- Chữ contained: hộp đã là `min(100%, var(--wp--style--global--wide-size, 1200px))` căn giữa. Padding ngang vẫn là rule full screen `clamp(1.25rem, 5vw, 4.5rem)`, tối đa 72px.

Trên màn rộng, chữ thụt thêm khoảng 48px so với logo. Vạch đỏ là mép trái logo, không phải cột 760px.

## 2. Đã chốt

| Việc | Quyết định |
|---|---|
| Chỗ sửa | `src/step-slider/style.css`, chỉ khi có `.skvn-step-slider.is-text-contained` |
| Padding ngang | `1rem` mặc định. Từ `768px`: `1.5rem`. Cùng mốc và cùng số với `.inside-header` |
| Padding dọc | Giữ `clamp(4.5rem, 11vh, 7.5rem)` của rule gốc |
| Full screen | Giữ `clamp(1.25rem, 5vw, 4.5rem)`. Không thêm class, không thêm attribute |
| Hộp rộng | Giữ 1200px và `max-width: min(46rem, 100%)` trên con trực tiếp |
| Vị trí chữ | Trái / giữa / phải vẫn căn trong hộp. Chỉ vị trí trái có mép chữ trùng logo |
| Editor | Class `is-text-contained` không gắn trên canvas. Editor không đổi |
| GeneratePress | Không sửa `themes/generatepress/` |
| Token chung | Không thêm biến CSS. Số 1rem / 1.5rem ghi trong plugin vì block không được chọn `.inside-header` |

Nếu sau này padding header đổi, số trong rule contained phải đổi cùng lúc. Hai chỗ không tự theo nhau.

## 3. Ngoài phạm vi

- Ảnh, focal, overlay, tab, mũi tên, chiều cao shell.
- Cú nhảy `is-ready` (CASE-011).
- Content size 760px.
- Theme `style.css`.

## 4. File

- `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css`

## 5. Acceptance

Chưa kiểm trên trang. Cần build plugin rồi tải lại frontend. Editor không phải bề mặt của việc này.

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Cách kiểm |
|---|---|---|---|---|
| STC-UI-01 | Block UI | Contained, chữ trái: mép trái heading trùng mép trái logo | Source đã có. Chưa đo | Trang có header và Step Slider contained. `getBoundingClientRect().left` của logo và của heading |
| STC-UI-02 | Block UI | Full screen giữ padding `clamp(1.25rem, 5vw, 4.5rem)` | Source không đụng rule gốc | Slider không có `is-text-contained`. Computed `padding-inline` |
| STC-UI-03 | Block UI | Dưới 768px contained dùng `1rem`. Từ 768px dùng `1.5rem` | Source đã có | Hai chiều rộng. Computed `padding-inline` |
| STC-TECH-01 | Technical | Không attribute mới. Ảnh và hộp 1200px không đổi | Source chỉ thêm `padding-inline` | Diff `style.css` |

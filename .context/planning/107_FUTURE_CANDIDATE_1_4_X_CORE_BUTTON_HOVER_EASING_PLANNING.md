# Core Button hover easing — Ease in / Ease out / Ease in and out

**Status:** `SOURCE DONE 2026-11-30` — human lệnh bám plan và làm. Chưa build, chưa runtime PASS. Không gán SemVer, không bump. Current giữ 1.3.25.  
**Recorded:** 2026-11-30. Human: thêm Ease in, Ease out, Ease in and out cho animation Rise, rồi đưa plan tạm vào plan chính thức.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25. Không chen 1.4.0 → 1.4.1 → 1.4.2 → 1.4.3 → Inserter. Không gán 1.4.4.

Nguồn hình Rise: [096](096_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_FILL_PLANNING.md). Câu “không control easing” trong 096 mục 5 bị thay bởi plan này. Pop và đổi nhãn None thành Fade là đề xuất ở mục 6, chưa code.

## 1. Vì sao Animation chỉ có Rise

096 chỉ thiết kế một chuyển động: nền dâng từ mép dưới. Setting **Animation** (2026-11-30) có hai giá trị:

| Giá trị | Việc |
|---|---|
| None | Fade nền 0,15s của Hover Colors cũ |
| Rise | Clip từ mép dưới lên, 600ms |

Pop không phải phần còn thiếu của Rise. Hình Pop ở mục 6. Slide, Wipe, Bounce ghi trong plan 109 mục 10, mốc 2026-11-30 20:50, chưa code. Underline chưa có mẫu.

Việc còn lại của Rise là build và kiểm trên trang. Easing đã có trong source 2026-11-30.

## 2. Setting

Panel **Styles → Hover Colors**, dưới Animation. Chỉ hiện khi Animation là Rise. Fade (nhãn hiện tại vẫn là None) không đọc setting này.

| Nhãn trên panel | Attribute `skvnHoverEasing` | CSS |
|---|---|---|
| Ease in and out | `''` hoặc `ease-in-out` | `ease-in-out` |
| Ease in | `ease-in` | `ease-in` |
| Ease out | `ease-out` | `ease-out` |

Nhãn tiếng Anh: **Easing**, **Ease in and out**, **Ease in**, **Ease out**. Text domain `skvn-marine-blocks`.

`''` và mọi chuỗi lạ thành `ease-in-out`. Nút Rise đã lưu chưa có attribute giữ nhịp vào-rồi-ra.

Đường đang chạy `cubic-bezier(0.65, 0.05, 0.36, 1)` được thay bằng từ khóa `ease-in-out` khi chọn Ease in and out. Không thêm lựa chọn Power3.

Gắn vào `clip-path` 600ms của `::before`, cả lúc vào lẫn lúc ra:

```css
transition: clip-path 600ms var(--skvn-btn-hover-ease, ease-in-out);
```

`--skvn-btn-hover-ease` in cùng chỗ với `--skvn-btn-hover-bg`, chỉ khi Animation là Rise và giá trị đã qua allowlist `ease-in` | `ease-out` | `ease-in-out`. Không thêm thời lượng.

`prefers-reduced-motion: reduce`: tắt transition, hover đủ màu ngay. Easing không chạy.

## 3. Đọc và ghi

- Editor: `SelectControl` chỉ nhận ba giá trị trên. Giá trị khác hiện **Ease in and out**. `onChange` chỉ ghi `ease-in`, `ease-out`, hoặc `ease-in-out`.
- PHP render: allowlist đúng ba chuỗi. Chuỗi khác thành `ease-in-out` trước khi in biến.
- Không đổi `skvnHoverAnimation`. Không migration. Attribute mới default `''`.

## 4. File đã sửa 2026-11-30

- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/attributes.ts`
- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/index.tsx`
- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/style.css`
- `wp-content/plugins/skvn-marine-blocks/modules/core-control/features/button-hover.php`
- `tests/core-control-button-hover.test.mjs`

Đã sửa các file này. Chưa build, chưa runtime PASS.

## 5. Không làm

- Không thêm Pop, Slide, Wipe, Bounce vào Animation trong lượt easing này. Đề xuất Pop nằm ở mục 6.
- Không thêm control thời lượng.
- Không scale cả nút trong lượt easing này.
- Không đưa easing vào fade của Animation đang lưu `''`.
- Không bump metadata, không gán 1.4.4.

## 6. Đề xuất 2026-11-30 — plan thực thi là [109](109_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_FADE_POP_PLANNING.md)

Human: đề xuất Pop, và đổi tên None thành Fade. Plan chi tiết 109. Chưa lệnh làm, chưa code.

### Fade thay nhãn None

Nhãn dropdown **None** đổi thành **Fade**. Giá trị lưu giữ `''`. Nút đã lưu không có `skvnHoverAnimation` vẫn là fade nền 0,15s. Không thêm chuỗi `fade` vào attribute, không migration.

Help của Animation đổi theo: Fade giữ fade nền hiện tại. Easing vẫn không áp vào Fade.

### Pop

Một mục mới trong Animation, nhãn **Pop**, giá trị lưu `pop`.

Nền hover phóng từ giữa nút ra đầy mặt nút, không dâng từ mép dưới như Rise. `::before` mang `--skvn-btn-hover-bg`, `transform: scale(0.6)` lúc nghỉ, `scale(1)` lúc hover và focus-visible, `transform-origin: center`. Thời lượng 600ms. Easing dùng cùng control Easing đã có. Chữ và hộp nút không scale. 096 vẫn cấm scale cả nút. Pop chỉ scale lớp nền.

`prefers-reduced-motion: reduce`: không scale. Hover hiện đủ màu ngay.

Chỉ chạy khi đã có Background hover, cùng điều kiện Rise. Không có nền thì không có lớp tô.

Copy/Paste styles mang `animation: pop` trong `style.skvnHover` như `rise`, theo plan [108](108_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_PASTE_STYLES_PLANNING.md).

Không làm trong đề xuất này: Slide, Wipe, Bounce, control thời lượng, scale cả nút.

# 1.4.0 — Responsive site dùng plugin: cỡ chữ trên điện thoại và preview editor

**Ngày:** 2026-12-04  
**Trạng thái:** Planning. Chưa start. Chưa code.  
**Human:** giao trong 1.4.0, đánh dấu quan trọng. Nghiên cứu để trong ideation; mỗi lần chốt thì promote vào plan này.  
**Không thay** acceptance **MB-01–MB-09** của migration.

Nghiên cứu đang mở: [`docs/ideations/plugin-responsive-type-and-editor-preview.md`](../../docs/ideations/plugin-responsive-type-and-editor-preview.md). File ideation nằm máy local (gitignore `ideations`). Đoạn đã chốt phải nằm trong plan này thì máy khác mới đọc được.

## Đã đọc

CONVENTION: Chỉ mục đọc, 0.1–0.5, A1 (nguyên tắc giao diện), A2.1–A2.3, A3, A5.3. Hàng định tuyến: CSS frontend / responsive, thêm A5.3 vì câu hỏi nằm ở chrome editor. Không đọc hết CONVENTION.

Contract `docs/standards/block-ui-editor-ux-technical-review-contract.md` mục 1–3.

Quan sát source: `wp-content/themes/skvn-marine/theme.json` (typography), `inc/typography.php`, plan [055](archived/plugin/spacer/055_VER_1_3_19_RESPONSIVE_SPACER_PLAN.md) mục editor preview, plan [105](archived/theme/typography/105_FUTURE_CANDIDATE_FONT_SIZE_6XL_7XL_PLANNING.md), tension typography 2026-06-12 trong `TENSIONS_OPEN.md`.

## 1. Việc plan này giữ

Hai câu human đưa vào 1.4.0:

1. Cỡ chữ của site dùng plugin đổi thế nào khi xem trên điện thoại.
2. Editor thể hiện view điện thoại, hay có ba nút bật nhanh preview.

Plan này giữ phạm vi, hiện trạng đã thấy, acceptance còn trống, và các mục đã promote. Công thức co chữ và hình preview **chưa chọn**. Chúng ở ideation cho đến khi human chốt.

## 2. Hiện trạng (quan sát, 2026-12-04)

Preset trong `theme.json` `settings.typography.fontSizes` là một chuỗi `rem` mỗi bậc, từ Small `0.875rem` tới 8XL `8rem`. Không có khóa `fluid`. `styles.elements` gán H1 = 5XL (`3rem`), H2 = 4XL, H3 = 3XL, H4 = 2XL.

`inc/typography.php` ghi `--skvn-h1-size` … `--skvn-h4-size` từ option `skvn_typography` (mặc định cùng các số rem trên). Trong source repo, biến này chỉ thấy chỗ ghi. Selector đọc biến chưa thấy. Trước khi coi Theme Design là owner của cỡ chữ trên điện thoại, phải kiểm trên trang đang chạy.

Một số CSS block đã co chữ cục bộ (ví dụ heading trong stage Step Slider dùng `clamp` theo container). Đó là luật của block đó, không phải thang chữ của trang.

Plan 055: preview thiết bị native đổi chiều rộng canvas; nhãn Tablet của core không đồng nghĩa breakpoint của plugin. Chiều rộng pixel của Desktop / Tablet / Mobile trên editor site này **chưa đo**.

Ràng buộc đã có, chưa phải quyết định sản phẩm:

- A2: mobile-first, `rem` / `clamp()` cho chữ co liên tục, kiểm 360 / 782 / 1024 / 1440.
- 0.1: cơ chế gốc WordPress thắng UI tự chế khi cả hai chạy được.
- A3: không đè CSS core/theme bằng selector toàn cục và `!important` để “vá” cỡ chữ.
- A5.3: toolbar block là việc trên block đang chọn. Đổi view cả canvas là chrome editor, không phải control của từng block.
- Tension OPEN 2026-06-12: typography base và font delivery toàn site thuộc theme; UI delivery dự kiến 1.6.0. Plan này không tự chuyển owner đó.
- Plan 105: `customFontSize` sửa trong 1.4.x, chưa gán số patch. Cỡ gõ tay có thể đi vòng preset. Giữ thành việc riêng cho đến khi promote nói nó thuộc thang điện thoại.

## 3. Phạm vi

Site mà plugin Marine Blocks đang chạy cùng theme SKVN Marine: chữ khách đọc trên điện thoại, và cách người biên tập xem trước chiều rộng đó trong editor.

Acceptance dưới đây mô tả việc cần chứng minh. Cột hành vi để trống có chủ đích cho đến khi mục tương ứng được promote.

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Việc cần sửa | Cách kiểm | Evidence |
|---|---|---|---|---|---|---|
| RTY-UI-01 | Block UI | Chờ promote — cỡ chữ trên điện thoại | Chưa làm | Chờ promote từ ideation, mục cỡ chữ | 360px và 1440px, cùng bài, đo `font-size` computed của H1 preset và một bậc lớn (6XL trở lên) | Chưa có |
| RTY-ED-01 | Editor UX | Canvas điện thoại và frontend cùng một luật cỡ chữ | Chưa làm | Sau khi có luật RTY-UI-01 | Cùng bài, editor ở view điện thoại và frontend 360px | Chưa có |
| RTY-TECH-01 | Technical | Một owner cho thang chữ trang; bài đã lưu giữ class/preset cũ | Chưa làm | Chọn owner lúc promote | Bài cũ mở lại, desktop không đổi số đã chốt; không migration class `has-*-font-size` trừ khi promote yêu cầu | Chưa có |
| EDV-ED-01 | Editor UX | Chờ promote — view điện thoại hoặc ba nút preview | Chưa làm | Chờ promote từ ideation, mục preview | Người biên tập tới view điện thoại trong một thao tác đã mô tả; keyboard tới được control | Chưa có |
| EDV-TECH-01 | Technical | Chiều rộng canvas lúc preview là chiều rộng luật chữ đang dùng | Chưa làm | Gắn với EDV-ED-01 và plan 055 | Ghi width canvas thực tế, không suy từ nhãn Desktop/Tablet/Mobile | Chưa có |

Content & States khi kiểm (sau promote): bài chỉ heading core; bài có bậc 6XL–8XL; bài có block plugin đã `clamp` riêng (Step Slider); bài đã lưu trước đợt này. Nhóm không liên quan: query Woo, quote form — N/A, plan này không đổi dữ liệu sản phẩm hay form.

## 4. Ngoài phạm vi

- Đổi tên Marine Blocks và MB-01–MB-09.
- `themes/generatepress/`.
- Thang spacing `--skvn-layout-unit` (ideation `layout-unit-pattern.md`, topic khác).
- Đổi breakpoint Responsive Spacer (plan 055).
- UI font delivery toàn site của 1.6.0, trừ khi human gộp bằng một lần chốt riêng.
- Bật ô custom font size (plan 105) trong đợt này.
- Co từng control card Collection / Category Grid. Các block đó giữ luật riêng cho đến khi một mục promote nói chúng dùng thang trang.

## 5. Đã chốt

Chỉ ghi mục human đã chọn. Mục chưa có ở đây vẫn mở trong ideation.

| Ngày | Mục | Quyết định |
|---|---|---|
| 2026-12-04 | Milestone | Làm trong **1.4.0**. Quan trọng. Không thay MB-*. |
| 2026-12-04 | Nơi nghiên cứu | Câu chưa chốt nằm ở `docs/ideations/plugin-responsive-type-and-editor-preview.md`, có đường dẫn tới plan này. |
| 2026-12-04 | Promote | Khi human chốt một mục, chép quyết định vào bảng này và điền hành vi acceptance tương ứng trong cùng lượt. Giữ thân ideation. |

Chưa chốt: công thức co chữ, owner theme/plugin, view điện thoại hay ba nút, thứ tự so với đổi tên đang chạy.

Default đến khi có dòng mới trong bảng: không viết CSS/JS cho hạng mục này.

## 6. Cách promote

1. Human chốt trong chat hoặc sửa status ideation (`confirmed` / `rejected` + lý do).
2. Thêm một dòng vào bảng mục 5: ngày, mục, quyết định, lý do ngắn.
3. Điền cột “Hành vi mong đợi” của ID tương ứng. Đổi “Hiện trạng” thành Đã có source chỉ sau khi có code.
4. Trong ideation, dưới mục đó ghi `promoted → plan 116, YYYY-MM-DD`. Không xóa đoạn nghiên cứu.
5. Nếu chốt bị đảo, thêm dòng mới. Không sửa im dòng cũ.

Chưa có lệnh implement. Promote xong vẫn chờ lệnh làm.

## 7. File được sửa khi có lệnh implement

Chưa liệt kê. Danh sách file phụ thuộc owner và cơ chế sau promote. Trần mặc định 3–5 file một lượt, trừ khi promote nói thang chữ và preview là hai lượt.

Cấm sẵn: `themes/generatepress/**`.

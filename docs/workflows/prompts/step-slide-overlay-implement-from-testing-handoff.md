# Prompt — Từ testing overlay, nghiên cứu cách implement

**Opened:** 2026-11-27  
**Human lệnh:** prompt chuyển giao từ kết quả testing. Nghiên cứu cách làm overlay hiện ra. Phải đối chiếu plugin khác và pattern nơi khác. Sản phẩm là một file plan, không phải code.

Copy khối `text` dưới.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu (một câu)

Từ báo cáo testing, lập plan implement để lớp overlay Step Slide vẽ được trên trang, sau khi đối chiếu pattern overlay của core và của plugin khác. Không sửa source block. Không commit. Không bump. Không build.

## Đọc trước

1. `docs/testing/step-slide-overlay-absent-research.md` — HTML live `https://minhhaifishery.com/process/` (page 877, sửa 2026-11-26 23:05). Bốn span đã có, ví dụ `style="--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:85;--skvn-step-overlay-far:0"`. Không có `opacity`. Kết luận testing: khâu gãy không phải "không in span"; cần stylesheet live và computed style. Đoạn đó là bằng chứng. Câu "repo local không có source overlay" trong file testing là máy/workspace khác, không dùng làm sự thật của repo này.
2. Repo này có source. Đọc đúng các file:
   - `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css` rule `.skvn-step-slide__overlay` và rule `[style*="--skvn-step-overlay-color"]` (color-mix, `calc(var(--skvn-step-overlay-text) * 1%)`)
   - `src/step-slider/editor.css` rule overlay editor
   - `modules/step-slider-render/step-slider-render.php` chỗ in ba biến
   - `src/step-slide/overlay-preset.ts` khi nào không có span
3. Plan đã có, chỉ để không viết lại từ đầu: `.context/planning/archived/plugin/step-slider/098_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_COLOR_STOPS_PLANNING.md`, `../../../.context/planning/archived/plugin/step-slider/099_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_PHP_RENDER_PLANNING.md`. Plan mới nói cách làm cho dải hiện trên trang, không mở lại ba control.

## Phải tham khảo bên ngoài

Đối chiếu ít nhất các pattern sau, ghi URL hoặc đường file đã mở, không bịa API:

- Core `core/cover`: `dimRatio`, overlay là pseudo-element hay span, opacity một lớp hay gradient hai đầu.
- Một plugin block có gradient scrim trên ảnh (GenerateBlocks, Kadence, hoặc Stackable — cái nào cài được hoặc có handbook). Ghi họ để opacity một số 0–100 và màu ở đâu.
- CSS: `color-mix` với biến là số trần (`85`) so với biến đã là phần trăm. Testing nghi nếu rule dùng `var(--skvn-step-overlay-text)` trực tiếp làm % thì dải rơi. Source repo này nhân `* 1%`. Plan phải nói rule live cần khớp kiểu nào.

Nếu không lấy được CSS live của minhhaifishery.com, plan ghi bước human gửi rule `.skvn-step-slide__overlay` và computed `background-image`. Không bịa computed style. Vẫn viết được phương án sửa cho source repo này.

## Plan ghi vào

`.context/planning/archived/plugin/step-slider/102_STEP_SLIDE_OVERLAY_VISIBLE_IMPLEMENTATION_PLANNING.md`

Plan để code sau, chưa code trong lượt này. Gồm: khâu gãy có bằng chứng, phương án sửa nhỏ nhất, file được sửa, file cấm, cách test trên `https://minhhaifishery.com/process/` và trong editor. Không đổi Text Column, focal, fill preset. Không đặt lại SemVer.
```

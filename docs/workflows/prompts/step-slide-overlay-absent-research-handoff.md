# Prompt — Overlay Step Slide vẫn không có: nghiên cứu tổng hợp

**Opened:** 2026-11-27  
**Human lệnh:** vẫn không có overlay. Tạo prompt để agent khác nghiên cứu tổng hợp. Không sửa code trong prompt này.

Copy khối `text` dưới sang agent nghiên cứu.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu (một câu)

Chỉ ra vì sao lớp overlay của Step Slide không xuất hiện trên bề mặt human đang xem, bằng bằng chứng nhìn được (HTML, CSS bytes, computed style, hoặc bundle). Không sửa source. Không commit. Không bump. Không npm run build.

## Hai nghĩa phải tách

Human nói "không có overlay". Đừng gộp thành một kết luận.

1. Span overlay không có trong HTML, hoặc có mà không vẽ được.
2. Span có và dải mặc định vẫn hiện, nhưng đổi Overlay color / Text side / Far side không đổi hình.

Mỗi nghĩa một kết luận riêng, hoặc ghi "chưa đo được" nếu thiếu HTML trang.

## Đọc trước

1. `.context/planning/archived/plugin/step-slider/098_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_COLOR_STOPS_PLANNING.md` — ba biến và công thức dải.
2. `.context/planning/archived/plugin/step-slider/099_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_PHP_RENDER_PLANNING.md` — PHP phải in span, không dùng HTML của save().
3. `.context/planning/100_FUTURE_CANDIDATE_WP_FSE_COLOR_PATTERN_AND_OVERLAY_REPAIR_PLANNING.md` mục 6.5 — lần trước kết luận bundle local đã có control, công thức CSS không sửa, site live chưa chứng minh đã nhận bản này. Kết luận đó chưa đóng được câu "vẫn không có".
4. Source hiện tại, chỉ các điểm này:
   - `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css` rule `.skvn-step-slide__overlay` và rule `[style*="--skvn-step-overlay-color"]`
   - `src/step-slider/editor.css` rule overlay trong canvas
   - `modules/step-slider-render/step-slider-render.php` hàm `skvn_marine_blocks_resolve_step_overlay` và chỗ in span
   - `src/step-slide/overlay-preset.ts` khi nào không trả `style` (cả hai mức bằng 0 thì không có span)
   - `src/step-slide/edit.tsx` chỗ gắn style overlay trong editor
5. Bundle đang commit hoặc đang dirty: grep `build/index.ts.js`, `build/index.ts.css`, `build/style-frontend.ts.css` cho chuỗi `--skvn-step-overlay-color` và `Overlay color`. Có trong source mà không có trong file build mà WordPress load thì ghi "editor/frontend chưa nhận bản build", không ghi "CSS sai".

## Việc phải làm

Lập bảng, mỗi hàng một giả thuyết, cột: giả thuyết, bằng chứng xác nhận, bằng chứng loại trừ, kết luận.

Giả thuyết tối thiểu:

- Trang human xem không chạy PHP trong repo này (chưa deploy).
- PHP có chạy nhưng `resolve` trả không có style nên không in span (hai stop 0, hoặc đọc nhầm attribute).
- Span có class cũ `is-overlay-medium` không có biến, và rule cũ bị rule mới hoặc rule theme đè thành trong suốt.
- Span có ba biến, nhưng `color-mix` hoặc selector `[style*="--skvn-step-overlay-color"]` không khớp chuỗi style PHP/JS thực tế (thứ tự biến, khoảng trắng, escape).
- Editor không vẽ overlay vì `editor.css` khác `style.css`, hoặc canvas không gắn style.
- Control màu mới không hiện nên human tưởng không có overlay. Control nằm trên Step Slide, nhóm Color và Background, không nằm trên Step Slider. Chỉ hiện sau build.

Nếu không mở được trang live, dừng ở "chưa đo HTML". Đưa đúng việc human cần làm: mở trang, view-source một step, gửi đoạn span overlay và URL stylesheet plugin. Không bịa computed style.

## Giao

Báo cáo đã có tại `docs/testing/step-slide-overlay-absent-research.md`. Việc kiểm trang, HTML, CSS bytes, và vì sao overlay không hiện ghi trong `docs/testing/`. Không tạo file mới trong `.context/planning/` và không ghi bản testing vào `docs/ideations/`. Ideations chỉ dành cho giả thuyết sản phẩm còn mở, không phải runbook kiểm trang.

Cuối báo cáo chỉ một câu: khâu gãy là deploy, là không in span, là selector không khớp, hay là editor không vẽ. Nếu chưa đủ bằng chứng, câu đó là "chưa biết, cần HTML trang".
```

# Step Slide — PHP in overlay cùng ba biến

**Status:** Source đã viết 2026-11-26. Test `php tools/tests/step-slide-overlay-php.test.php`: 25 checks passed, 0 fail. Onsite chưa chạy, chưa PASS. SemVer chưa gán.  
**Recorded:** 2026-11-26. Human: lập plan chi tiết để sửa PHP.  
**Current giữ:** V1 / 1.3.25. Không bump.  
**Mở khóa:** tension OPEN 2026-11-26 trong `.context/TENSIONS_OPEN.md`. Plan [098](098_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_COLOR_STOPS_PLANNING.md) cấm PHP ở mục 6 vì lúc viết tưởng trang dùng HTML của `save()`. Trang không dùng HTML đó.  
**Block:** `skvn-marine/step-slide`, hàm `skvn_marine_blocks_render_step_slide()` trong `modules/step-slider-render/step-slider-render.php`.

## 1. Việc cần làm

Hàm render bỏ `$content` rồi tự dựng span từ `overlayPreset` và `overlayOpacity`. Editor và `save()` đã ghi ba biến. Trang không thấy màu và hai mức cho đến khi PHP in cùng span.

Span mới, khi hai mức không cùng bằng 0:

```html
<span aria-hidden="true" class="skvn-step-slide__overlay" style="--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:84;--skvn-step-overlay-far:0"></span>
```

Không class `is-overlay-*`. Không `style="opacity:…"`. Không chuỗi `linear-gradient` trong attribute. Không biến góc. Hướng vẫn do CSS đọc `is-position-left|center|right` trên `.skvn-step-slide__content`, class PHP đang in sẵn.

Cả hai mức bằng 0: không có span, giống `resolveStepSlideOverlay()` trong `src/step-slide/overlay-preset.ts`.

## 2. Luật đọc — chép đúng helper JS

Thiếu khóa trong mảng attribute là “vắng”. Số `0` là mức đã lưu, không phải vắng. Chuỗi số `"84"` là mức đã lưu `84`, vì attribute PHP có thể về dạng chuỗi.

| Việc | Luật |
|---|---|
| Màu | Chỉ `#rgb` hoặc `#rrggbb`, ghi thường. Sai hoặc vắng thì `#040c14`. |
| Cả `overlayTextOpacity` và `overlayFarOpacity` vắng | Phía chữ = `round(84 * overlayOpacity / 100)`, phía ảnh = `round(0 * overlayOpacity / 100)`. `overlayOpacity` vắng hoặc không phải số thì coi là 100. Số kẹp 0–100. |
| Một hoặc cả hai mức có mặt | Mức có mặt mà nằm trong 0–100 thì dùng. Mức vắng, hoặc không phải số, hoặc ngoài 0–100 thì mức đó về mặc định của nó: chữ 84, ảnh 0. Không nhân `overlayOpacity` lần nữa. |
| Cả hai mức sau khi đọc bằng 0 | Không in span. |

`overlayPreset` không đọc cho span mới. Attribute cũ để nguyên trong nội dung đã lưu.

## 3. Hệ quả trên trang chưa mở lại

Opacity cũ 100, chưa có hai mức: span mới với `#040c14`, 84 và 0. Công thức CSS mới trùng các mốc của rule cũ (84% → một nửa tại 44% → 0% tại 70%, lớp đáy 60% → 0% tại 26% chiều cao).

Opacity cũ khác 100, chưa có hai mức: chỉ hai mức ngang bị nhân. Opacity 50 thành chữ 42 và ảnh 0. Lớp đáy vẫn 60%, không còn bị `opacity` của cả span cắt một nửa. Đây là luật đã khóa ở plan 098, lần này áp trên trang. Test phải ghi nhận lệch đó, không sửa công thức cho khớp hình cũ.

## 4. Cách in

Thay đúng nhánh `if ( $overlay_opacity > 0 )` trong `skvn_marine_blocks_render_step_slide()`. Hàm thuần mới đặt cạnh `skvn_marine_blocks_normalize_step_overlay_preset()`:

- `skvn_marine_blocks_normalize_step_overlay_color()`
- `skvn_marine_blocks_resolve_step_overlay()` trả về `color`, `text`, `far`, và `style` chỉ khi cần in span.

`style` là một chuỗi đã ghép, ba biến, số nguyên không phần thập phân, màu đã chuẩn hóa. In bằng `esc_attr()`. Không `wp_kses` trên cả style vì giá trị đã là hex và số.

Không đổi ảnh, focal, fill, text position, text surface, Text Column, slider cha. Không sửa `style.css` hay `editor.css` trong lượt này: selector `[style*="--skvn-step-overlay-color"]` đã chờ đúng chuỗi này. Không sửa `save.tsx`. Không bump version.

## 5. File được sửa khi làm

- `modules/step-slider-render/step-slider-render.php` — helper và nhánh span.
- `tools/tests/step-slide-overlay-php.test.php` — file mới. `define( 'ABSPATH', … )` rồi `require` file render, vì file đó chỉ khai báo hàm sau hàng ABSPATH. Test chỉ gọi helper thuần, không gọi `skvn_marine_blocks_render_step_slide()`.
- Plan 098 — một dòng trạng thái: PHP đã nối hoặc chưa. Tension chuyển `RESOLVED_ACTIVE` chỉ sau khi human bảo làm xong, không chuyển trong lúc viết plan.

Nếu `require` file render kéo fatal vì thiếu hàm WordPress lúc nạp file, dừng và ghi tension. Không tách file chỉ để test chạy.

## 6. Test

```bash
php tools/tests/step-slide-overlay-php.test.php
```

Helper phải chứng minh:

- Không có hai mức, `overlayOpacity` 100 → color `#040c14`, text 84, far 0, chuỗi style có đủ ba biến, không có `opacity:`.
- Không có hai mức, `overlayOpacity` 50 → text 42, far 0.
- Không có hai mức, `overlayOpacity` 0 → không có style.
- `overlayTextOpacity` 40, không có far → text 40, far 0, không nhân opacity cũ.
- `overlayTextOpacity` 0 và `overlayFarOpacity` 0 → không có style.
- Màu `red`, `#gg0000`, hoặc rỗng → `#040c14`. `#ABC` → `#abc`.
- Chuỗi `"40"` là mức 40. Số 0 là mức 0, không thành “vắng”.
- Số 120 hoặc −1 ở một mức đã có mặt → mức đó về mặc định của nó.

Sau build, trên một trang có Step Slide:

- Step chưa từng lưu control mới, opacity 100: dải trái đậm phải nhạt như hiện tại.
- Đặt **Overlay color** và **Far side**, Update: HTML trang có ba biến, không có `is-overlay-medium`, không có `opacity:`. Editor và trang cùng màu, cùng hai mức, cùng hướng theo chữ trái / phải / giữa.
- **Text side** và **Far side** cùng 0, Update: HTML không còn span overlay.

Chưa có HTML trang thì không ghi PASS.

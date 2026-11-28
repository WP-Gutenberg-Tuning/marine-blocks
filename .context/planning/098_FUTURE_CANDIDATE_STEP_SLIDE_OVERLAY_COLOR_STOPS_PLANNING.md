# Step Slide — màu overlay và hai mức opacity

**Status:** Source đã viết 2026-11-26 (mục 6). SemVer chưa gán. Current giữ V1 / 1.3.25. Test máy `node --test tools/tests/step-slide-save-contract.test.mjs`: 14 pass, 0 fail. Onsite chưa chạy, chưa PASS.  
**Frontend:** PHP đã in ba biến `--skvn-step-overlay-color`, `--skvn-step-overlay-text`, `--skvn-step-overlay-far` trên span overlay (plan 099, 2026-11-26). Onsite chưa PASS.  
**Recorded:** 2026-11-26. Human: lưu plan để làm và test, sau đánh giá cùng ngày.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25. Không bump.  
**Block:** `skvn-marine/step-slide`. Setting nằm trên từng step, cạnh control overlay hiện có.

## 1. Việc cần làm

Overlay đang khóa trong `src/step-slider/style.css`: màu `#040c14`, dải ngang 84% → 42% tại 44% → 0% tại 70%, cộng một lớp đáy 60% → 0% trong 26% chiều cao. Thanh **Overlay opacity** nhân cả lớp. `overlayPreset` (`light` / `medium` / `strong`) được ghi class `is-overlay-*` nhưng không có rule CSS nào đọc class đó.

Làm hai setting trên cùng một màu mực:

| Setting | Việc |
|---|---|
| Overlay color | Một màu. Mặc định `#040c14`. |
| Text side / Far side | Hai mức opacity 0–100 của màu đó. Phía chữ đậm hơn, phía ảnh nhạt hơn. Mặc định 84 và 0. |

Không làm hai màu gradient tự do. Không thêm góc tự chọn.

## 2. Hướng dải

Hướng đi theo `textPosition` của step đó.

| Vị trí chữ | Dải ngang |
|---|---|
| Left | Đậm ở mép trái, nhạt về phía phải. Giữ mốc giữa: một nửa opacity phía chữ tại 44%, opacity phía ảnh tại 70%. |
| Right | Cùng công thức, đảo hướng. |
| Center | Opacity phía chữ ở giữa cột chữ, opacity phía ảnh ở hai mép. |

Lớp đáy giữ nguyên: cùng màu overlay, 60% ở đáy, 0% ở 26% chiều cao. Không có setting riêng cho lớp này.

Slide căn giữa không được dùng dải “trái đậm”. Text Column contained không đổi hướng dải. Dải bám vị trí chữ, không bám mép cột trang.

## 3. Control

Trên Step Slide, chỗ thanh **Overlay opacity** hôm nay:

- **Overlay color.** Color picker. Chỉ nhận `#rgb` hoặc `#rrggbb`. Sai thì `#040c14`.
- **Text side.** Range 0–100, bước 1. Mặc định 84.
- **Far side.** Range 0–100, bước 1. Mặc định 0.

Bỏ thanh **Overlay opacity** khỏi sidebar. Hai mức mới thay cho thanh đó. Cả hai mức bằng 0 thì không vẽ lớp overlay.

Nhãn tiếng Anh, text domain `skvn-marine-blocks`.

## 4. Markup và slide cũ

Slide đã lưu giữ nguyên HTML cho đến khi mở và lưu lại. `save()` hiện tại chép thành một bản trong `deprecated.tsx`. Không sửa các hàm deprecated cũ. Bản đó vẫn ra:

```html
<span aria-hidden="true" class="skvn-step-slide__overlay is-overlay-medium"></span>
```

khi opacity là 100, và vẫn ra `style="opacity:…"` khi opacity khác 100. CSS cũ của class đó không đổi, nên trang chưa lưu lại trông như hiện tại.

`save()` mới ghi CSS variables trên span, không ghi chuỗi `linear-gradient` vào attribute, không ghi `style="opacity:1"`:

```text
--skvn-step-overlay-color
--skvn-step-overlay-text
--skvn-step-overlay-far
```

Hướng lấy từ class vị trí chữ đã có (`is-position-left|center|right`), không thêm attribute hướng.

`overlayOpacity` cũ, khi block chưa có hai mức mới, vẫn nhân hai mức lúc đọc: 50 nghĩa là phía chữ 42 và phía ảnh 0. Sau lần lưu mới, không còn nhân lần nữa. `overlayPreset` giữ trong dữ liệu cũ, sidebar không hiện nó.

## 5. Editor và frontend

`editor.css` đang dùng một dải dọc khác (`180deg`, 8% → 62%). Sau plan này editor dùng cùng công thức với `style.css`, để đổi màu và hai mức thấy ngay trên canvas. Đây là đổi hình editor cố ý.

Ảnh, focal, fill preset, Text Column không đổi.

## 6. File được sửa khi làm

- `src/step-slide/block.json` — thêm `overlayColor`, `overlayTextOpacity`, `overlayFarOpacity`. Không bump `version` cho đến khi có SemVer.
- `src/step-slide/overlay-preset.ts` — helper mới. Giữ `stepSlideOverlayClassName` và `stepSlideOverlayStyle` cho bản deprecated và test cũ.
- `src/step-slide/edit.tsx` — ba control, biến trên lớp overlay của canvas.
- `src/step-slide/save.tsx` — span mới.
- `src/step-slide/deprecated.tsx` — thêm bản `save()` hiện tại, không sửa hàm cũ.
- `src/step-slider/style.css` — dải đọc biến. Rule cũ của span không có biến giữ nguyên.
- `src/step-slider/editor.css` — cùng công thức.
- `tools/tests/step-slide-save-contract.test.mjs` — test cũ của span đã publish phải còn xanh trên helper cũ. Thêm test helper mới.

Không sửa `themes/generatepress/`. Không sửa PHP render. Không đụng plan 095 và 097.

## 7. Test

Lệnh máy, trước khi nhận onsite:

```bash
node --test tools/tests/step-slide-save-contract.test.mjs
```

Test mới phải chứng minh:

- Mặc định ra color `#040c14`, text 84, far 0. Không có `opacity:1`.
- Màu sai và số ngoài 0–100 rơi về mặc định của field đó.
- Left / right / center chọn đúng hướng, không lưu thêm attribute hướng.
- Hai mức bằng 0 thì không có span.
- Helper cũ vẫn ra đúng span `is-overlay-medium` không có `style` khi opacity 100.

Sau `npm run build`, trên editor rồi trên trang:

- Step chữ trái: mép trái đậm hơn mép phải. Đổi **Far side** lên thì ảnh bên phải tối thêm, chữ không nhạt theo.
- Đổi **Text position** sang phải: vùng đậm đổi sang bên phải. Sang giữa: đậm sau cột chữ, hai mép nhạt hơn.
- Đổi **Overlay color**: cả dải đổi màu, hai mức không tự reset.
- Editor và frontend cùng hướng, cùng màu, cùng hai mức trên một step.
- Trang chưa bấm Update giữ hình overlay cũ. Sau Update, HTML có ba biến ở trên và block không báo invalid.
- Chữ trắng phía chữ vẫn đọc được ở mặc định.

Chưa có bằng chứng onsite thì không ghi PASS.

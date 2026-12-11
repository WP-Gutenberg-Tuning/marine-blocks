# Step Slider — cột chữ Full screen / Contained

**Status:** Source đã viết 2026-11-26. Human lệnh "làm theo plan". SemVer chưa gán. Onsite chưa PASS.  
**Recorded:** 2026-11-26. Human duyệt hướng: một setting cho heading + đoạn + nút; nền ảnh tách riêng.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25. Không bump, không commit.  
**Case:** [CASE-011](../../docs/debug-casebook/slider/011_STEP_SLIDER_CONTENT_CONTAINER_CROP_AND_READY_HEIGHT.md).

## 1. Vấn đề

Slider full-bleed. Ảnh phủ cả slide. Cột chữ (heading, đoạn, nút) đang padding từ mép slide (`clamp(1.25rem, 5vw, 4.5rem)` trong `src/step-slider/style.css`). Trên trang có cột nội dung hẹp hơn viewport, chữ nằm trong rìa bleed, sát mũi tên, không thẳng mép cột đó.

Ảnh là background. Vị trí ảnh là focal (`--skvn-slide-bg-pos-x/y`). Content Container của GeneratePress không được đổi crop ảnh. Setting mới chỉ dời cột chữ.

## 2. Đã chốt

| Việc | Quyết định |
|---|---|
| Số control | Một, trên `skvn-marine/step-slider`. Không tách heading / đoạn / nút. |
| Chỗ đặt | Chọn block Step Slider (không chọn một step). Sidebar → nhóm **Layout**, ngay dưới **Height** và **Step tab height**. `textPosition` trái / giữa / phải giữ trên từng Step Slide. |
| Giá trị | `fullscreen` (mặc định), `contained`. |
| Full screen | Giữ padding mép slide như hiện tại. |
| Contained | Hộp cột rộng tối đa 1200px, căn giữa slide. `textPosition` trái / giữa / phải căn bên trong hộp đó. |
| Nguồn 1200px | Token của block: `var(--wp--style--global--wide-size, 1200px)`. `theme.json` SKVN có `wideSize: 1200px`. Không đọc meta `_generate-full-width-content`, không đọc `container_width` của GeneratePress. |
| Ảnh | Không đổi selector ảnh, không đổi focal, không `max-width` lên `.skvn-step-slide__image`. |
| Slide đã lưu | Thiếu attribute = full screen. `save()` mặc định không thêm class mới. |
| Mũi tên che chữ | Ngoài plan. Full screen vẫn có thể đè mũi tên. Contained chỉ tình cờ đẩy chữ vào trong. |
| Cú nhảy `is-ready` | Ngoài plan. CASE-011 giữ riêng. |
| GeneratePress | Không sửa `themes/generatepress/`. |
| CSS đã viết rồi bỏ | Không dán lại. Xem §8. |

Điểm cần human gật trong lúc duyệt plan: **1200px (wide), không phải 760px (contentSize).** Vạch đỏ trên ảnh là mép cột trang, không phải cột đọc 760px. Cột chữ đã `max-width: 46rem`. Contained không thu thêm xuống 760px.

Nếu site đổi container GeneratePress khác 1200px, chữ contained không đuổi theo. Đó là cố ý: theme không điều khiển setting này.

## 3. Hành vi

**Full screen.** Class gốc không thêm token. `.skvn-step-slide__content` giữ rule hiện tại.

**Contained.** Slider có class `is-text-contained`.

```css
.skvn-step-slider.is-text-contained .skvn-step-slide__content {
	width: min(100%, var(--wp--style--global--wide-size, 1200px));
	max-width: min(46rem, 100%);
	margin-inline: auto;
}
```

`max-width: 46rem` giữ độ dài dòng hiện tại. `width` + `margin-inline: auto` đặt cả khối vào giữa, mép trái khối trùng mép một cột 1200px. `is-position-left` vẫn `align-items: flex-start` trong khối đó. `is-position-center` và `is-position-right` không thêm margin thứ hai ngoài rule sẵn có. Viết lại margin của ba vị trí trong cùng commit nếu rule cũ (`margin-right: auto` trên mọi content, `margin-left: auto` khi giữa/phải) kéo khối contained lệch khỏi tâm.

Source 2026-11-26 không dán nguyên khối CSS trên. `max-width: min(46rem, 100%)` trên cùng element với `width: min(100%, 1200px)` làm used width còn ~46rem, mép trái không trùng cột 1200px. Source đặt max-width của hộp bằng wide size, và đặt 46rem lên con trực tiếp. Chi tiết §10.

Ảnh, overlay, tab, mũi tên, chiều cao shell không nằm trong selector này.

Editor canvas không đổi chỗ chữ khi đổi Text Column (human 2026-11-26). Class `is-text-contained` chỉ có trên frontend (`save()` và PHP). Dòng trạng thái dưới hàng tiêu đề ghi `Text Column: Full screen` hoặc `Text Column: Contained`. Nút Add step ở footer.

## 4. Dữ liệu

Attribute trên `src/step-slider/block.json`:

```json
"textColumn": {
  "type": "string",
  "enum": ["fullscreen", "contained"],
  "default": "fullscreen"
}
```

Nhãn Inspector (tiếng Anh): **Text column**. Hai lựa chọn: Full screen, Contained. Help: chữ nằm trong cột trang; ảnh vẫn phủ cả slide.

Chỗ đặt, đã chốt 2026-11-26: chọn block **Step Slider**, không chọn step con. `InspectorControls` → `PanelBody` **Layout** (`edit.tsx`, cùng panel với Height và Step tab height). `SelectControl` đặt ngay dưới Step tab height. Căn trái / giữa / phải vẫn là `textPosition` trên `skvn-marine/step-slide`, không chuyển lên panel này.

Class `is-text-contained` chỉ khi giá trị là `contained`.

- `save.tsx`: `className` thêm token đó chỉ khi contained. Full screen giữ `'skvn-step-slider'` như `save()` hiện tại. Block comment sẽ có `textColumn` khi user lưu sau khi đổi. Post cũ không có attribute: parse ra default, `save()` không thêm class, HTML wrapper khớp bản đã publish.
- `edit.tsx`: cùng class trên `useBlockProps`.
- `step-slider-render.php`: `$class_name` thêm `is-text-contained` chỉ khi attribute đã sanitize là `contained`. Frontend là `render_callback`, nên thiếu nhánh PHP thì trang không thấy setting dù editor đúng.

Không `providesContext`. Không attribute trên `step-slide`. Không sửa `deprecated.tsx`. Không thêm hàng deprecated vì markup full screen không đổi.

Sanitize PHP: chỉ `contained` được nhận. Mọi giá trị khác, kể cả chuỗi rỗng, thành full screen và không echo class.

## 5. Files khi được lệnh code

Được sửa:

- `src/step-slider/block.json`
- `src/step-slider/edit.tsx`
- `src/step-slider/save.tsx`
- `src/step-slider/style.css`
- `src/step-slider/editor.css`
- `modules/step-slider-render/step-slider-render.php`
- `tools/tests/step-slide-save-contract.test.mjs` hoặc file test slider cạnh nó: full screen không có `is-text-contained`; contained có đúng class một lần

Cấm:

- `themes/generatepress/**`
- `src/step-slide/deprecated.tsx`
- `src/step-slide/overlay-preset.ts` và rule `.skvn-step-slide__image`
- bump `block.json` `version`, milestone, `AGENTS.md`
- dán CSS §8

## 6. Acceptance

- [ ] Slider cũ, chưa có `textColumn`: editor không báo invalid. `save()` không có `is-text-contained`.
- [ ] Full screen: cột chữ vẫn sát mép slide như trước plan.
- [ ] Contained: mép trái cột chữ trùng mép một hộp 1200px căn giữa slide. Ảnh trước và sau khi bật setting cùng focal, cùng `getBoundingClientRect()` trên `.skvn-step-slide__image`.
- [ ] Đổi Content Container GeneratePress (Default / Contained / Full Width) không đổi rect ảnh và không tự đổi `textColumn`.
- [ ] `textPosition` trái / giữa / phải vẫn căn trong hộp contained.
- [ ] Frontend dùng công thức wide. Editor canvas không đổi cột chữ. Không dùng `--content-width` của GeneratePress.
- [ ] PHP và `save()` cùng điều kiện class.

## 7. Ngoài scope

- Mũi tên Previous đè chữ ở full screen.
- Chiều cao nhảy lúc `is-ready`.
- Crop ảnh khi cột trang đổi bề rộng. Nền ảnh là việc CASE-011, chưa mở trong plan này. Setting chữ không được dùng để “sửa” crop.
- Per-slide text column.
- Đuổi theo `container_width` tùy chỉnh của từng site.
- Palette hoặc hình tròn màu trong footer editor. Ý tưởng để kho 1.4.x: plan [097](097_FUTURE_CANDIDATE_1_4_X_STEP_SLIDER_FOOTER_PALETTE_PLANNING.md). Không làm trong plan này.
- Màu overlay và hai mức opacity. Plan để làm: [098](098_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_COLOR_STOPS_PLANNING.md). Không làm trong plan này.

## 8. CSS đã viết rồi bỏ — không phải bản làm

Đã thêm vào `editor.css` ngày 2026-11-26 rồi gỡ vì chưa có plan. Không còn trong source.

```css
.skvn-step-slider--editor
	.skvn-step-slider-editor__stage
	.skvn-step-slide--editor.wp-block {
	box-sizing: border-box;
	width: 100%;
	max-width: none;
}

.skvn-step-slider--editor
	.skvn-step-slider-editor__stage
	.skvn-step-slide--editor
	.wp-block {
	max-width: none;
}
```

Bỏ vì nó chỉ đè editor, gỡ `max-width` của cả heading và nút, và không đụng UI trang. Manh mối còn dùng được: GeneratePress ghi `body .wp-block { max-width: var(--content-width) }` trong `inc/block-editor.php`. Plan này không vá rule đó. Contained là hộp 1200px bên trong stage, không phải `max-width: none` trên slide.

## 9. Duyệt

- [x] 1200px wide, không 760px — lệnh code 2026-11-26
- [x] Không đọc meta GeneratePress
- [x] Mũi tên và `is-ready` để ngoài
- [x] Lệnh code 2026-11-26. Source đã viết. Acceptance §6 chưa PASS.

## 10. Source 2026-11-26

Human lệnh "làm theo plan". Không gán SemVer. Current vẫn 1.3.25. Không bump, không commit, không build. Onsite chưa chạy, chưa PASS.

Class `is-text-contained` chỉ khi attribute đã đọc là `contained`. `save()` và PHP `skvn_marine_blocks_normalize_step_text_column()` cùng điều kiện. Editor không gắn class này. Thiếu hoặc sai = full screen, không thêm class.

CSS lệch khối ở §3 vì used width: `max-width: 46rem` trên `.skvn-step-slide__content` thắng `width: 1200px`, hộp còn ~46rem và căn giữa, mép trái không trùng cột wide. Source giữ hộp `min(100%, var(--wp--style--global--wide-size, 1200px))` và đặt `max-width: min(46rem, 100%)` lên con trực tiếp để độ dài dòng không thành 1200px. Ba vị trí có `margin-inline: auto` riêng dưới `.is-text-contained`, rule full screen không đổi. Ảnh, focal, overlay, `is-ready` không đụng. Không dán CSS §8.

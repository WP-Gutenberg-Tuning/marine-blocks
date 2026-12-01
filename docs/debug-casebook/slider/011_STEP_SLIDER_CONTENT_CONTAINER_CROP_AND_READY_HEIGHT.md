# CASE-011 — Step Slider: Content Container đổi crop ảnh, init đổi chiều cao

## Metadata

- **ID:** CASE-011
- **Status:** `PROVEN` cho cơ chế. Human 2026-11-26: tách nền ảnh khỏi theme, làm sau, chưa code.
- **Opened:** 2026-11-26
- **Không sửa source trong lượt ghi case.**
- **Báo cáo chiều cao:** `C:\Users\VPF-Champion\Downloads\quality-old-first-slide-size-change.md` (2026-11-26, /quality-old/).

## Summary

Hai việc, không gộp thành một fix.

1. **Nền ảnh.** Ảnh là background của slide. Vị trí do focal của block. Hộp nền phải phủ kín nền của slide. Content Container của theme không được đổi crop đó.
2. **Chiều cao lúc init.** `is-ready` hạ chiều cao shell một lần. Việc này không thuộc quyết định nền ở dưới.

Ảnh đang vẽ bằng `object-fit: cover` và `object-position` (focal). GeneratePress đổi bề rộng cột thì hộp đổi tỉ lệ và crop đổi. Đó là loạn từ theme. Focal không bị ghi sai.

## Symptoms

1. **UI chính (frontend).** Content Container = Default hoặc Contained: ảnh lệch sang phải so với Full Width. Human báo 2026-11-26. Phiên này không chụp lại ba trạng thái.
2. **Lúc loading.** Slide 1 trên https://vipafood.com/quality-old/ đổi chiều cao một lần khi init. Báo cáo đã đo sau init: ảnh 392 px trên viewport 1887×587. Trước init suy ra ~587 px từ CSS, chưa có ảnh chụp khung trước init.
3. **Editor** là rule khác, ghi ở dưới để khỏi trộn với frontend.

## State Delta

| | Full Width | Default / Contained | Trước `is-ready` | Sau `is-ready` |
|---|---|---|---|---|
| Bề rộng hộp slider | `entry-content` gần bằng viewport | `entry-content` trong `grid-container` (Contained bỏ padding bài; Default giữ padding) | Cùng bề rộng của mode đang chọn | Không đổi bề rộng |
| Chiều cao | `min-height: 100svh` rồi bị init cắt | Như cột trái | Slide `min-height: 100svh`, tab ẩn | Shell `100svh − offset`, tab chiếm chỗ |
| Ảnh | Cover của hộp rộng | Cover của hộp hẹp hơn → crop khác, human thấy lệch phải | Cover của hộp cao | Cover của hộp thấp hơn (~195 px ở viewport 587 px) |

## Evidence

### Content Container chỉ thêm class trên `body`

`generatepress/inc/markup.php` đọc meta `_generate-full-width-content`:

- `true` → `full-width-content`
- `contained` → `contained-content`
- rỗng (Default) → không thêm class nào

`generatepress/assets/css/main.css`:

- `.full-width-content .container.grid-container { max-width: 100%; }` và padding bài viết = 0
- `.contained-content … { padding: 0 }` — không nới `grid-container`
- Default giữ `max-width` container (mặc định GP 1200 px) và padding content

Slider frontend (`src/step-slider/style.css`) đặt `width: 100%` trên chính block, kể cả rule alignfull `(0,4,0)` thắng bleed GP. Hộp slider bằng bề rộng `.entry-content`, không bằng viewport, trừ khi Full Width đã làm `.entry-content` rộng hết trang.

### Ảnh bám hộp, không bám viewport

`style.css`: `.skvn-step-slide__media` absolute `inset: 0`. Ảnh `width/height: 100%`, `object-fit: cover`, `object-position: var(--skvn-slide-bg-pos-x) var(--skvn-slide-bg-pos-y)`.

Trên /quality-old/ (báo cáo, HTML server): slide 1 có `--skvn-slide-bg-pos-x:46.00%` và `--skvn-slide-bg-pos-y:59.00%`. Chỉ slide 1 có `<img>`. `sizes` của ảnh là `(max-width: 1728px) 100vw, 1728px` — chọn file theo viewport, không đẩy vị trí vẽ.

Cover giữ điểm focal tại cùng tỉ lệ của khung. Khung hẹp đi (Default, Contained) hoặc thấp đi (sau init) thì phần ảnh bị cắt đổi. Hướng “sang phải” là quan sát của human khi so với Full Width. Phiên này không đo lại px của ba option.

### Rule GP `100vw` không phải owner nếu CSS plugin đang chạy

`main.css`: `.no-sidebar .entry-content .alignfull` dùng `margin-left: calc(-100vw / 2 + 100% / 2)` và `max-width: 100vw`. Inline GP `body:not(.no-sidebar) .entry-content .alignfull` là `margin-left: -{content_left}px`, `width: calc(100% + padding)`.

Reset plugin là `.entry-content .wp-block-skvn-marine-step-slider.skvn-step-slider.alignfull` `(0,4,0)`: `margin: 0`, `width: 100%`, `max-width: none`. Specificity này thắng cả hai rule GP. Khi sheet đó có trên trang, cả block không bị `100vw` kéo. Lệch ảnh còn lại là crop trong hộp đã hẹp, không phải margin âm của GP.

### Init đổi chiều cao (báo cáo /quality-old/)

Trước `.is-ready`: slide `min-height: 100svh`, tab và mũi tên `display: none`.

Sau `.is-ready`: shell `height/max-height: calc(100svh - var(--skvn-step-slider-offset))`. Offset = `getBoundingClientRect().top + scrollY` lúc init. Tab cao (trang đó inline 105 px) nằm trong shell. Ảnh co theo vì cover. Viewport đo 1887×587: sau init ảnh 392 px; mức co suy ra ~195 px. Autoplay quay lại slide 1 không co lần hai. Khung trước init chưa được chụp.

Cùng lúc init còn animation wipe 0.8 s trên media. Đó làm cú đổi dễ thấy, không đổi kích thước cuối.

Preloader trang đó tìm class của content slider, không phải step slider. Báo cáo loại preloader khỏi nguyên nhân.

## Hypotheses

| Giả thuyết | Kết quả |
|---|---|
| Focal lưu sai nên ảnh lệch phải | Loại. Focal là input của `object-position`. Cùng số 46% / 59% cho ra crop khác khi hộp đổi tỉ lệ. |
| `sizes=100vw` đẩy ảnh sang phải | Loại cho vị trí. Nó chỉ chọn độ phân giải file. |
| Bleed `100vw` của GP là owner khi CSS plugin có mặt | Loại bởi specificity `(0,4,0)`. Nếu trang đang chạy bản plugin không có reset này thì mở lại — báo cáo không dán rule alignfull của file live. |
| Content Container đổi bề rộng `.entry-content`, cover cắt lại | Đứng với source GP + CSS ảnh. Hướng lệch phải: human, chưa đo lại. |
| `is-ready` hạ chiều cao một lần, ảnh co | Đứng. Số đo trong báo cáo /quality-old/. |

## Root Cause

Ảnh không có kích thước riêng. Nó phủ hộp slide bằng cover và một focal đã lưu.

- Default và Contained để hộp nằm trong container GP. Full Width kéo container ra `max-width: 100%` và bỏ padding bài. Hộp hẹp hơn thì cover cắt khác — human thấy ảnh lệch phải.
- Trước/sau `is-ready` đổi chiều cao hộp một lần (offset header + tab). Ảnh co theo.

## Causal Chain

1. PHP ghi focal thành `--skvn-slide-bg-pos-x/y` trên slide.
2. Content Container chọn class `body` (hoặc không). Class đó đặt max-width và padding của cột nội dung.
3. Slider rộng 100% cột đó.
4. Ảnh cover trong media absolute.
5. JS init gắn `is-ready` và `--skvn-step-slider-offset`, shell thấp đi, tab hiện. Cover cắt lại lần nữa.

## Quyết định — nền ảnh, làm sau

Human 2026-11-26: tách riêng. Ảnh là background, vị trí do block điều khiển. Theme không được làm loạn. Bình thường nền phải phủ toàn bộ nền slide. Làm sau. Không code trong lượt này.

Khi làm:

- Owner của vị trí là focal đã lưu (`--skvn-slide-bg-pos-x/y`). Không lấy Content Container, `--content-width`, hay `100vw` của GeneratePress làm input.
- Owner của kích thước nền là hộp media của slide. Ảnh phủ kín hộp đó ở Default, Contained, và Full Width. Đổi dropdown không được đổi phần ảnh đang thấy.
- Không sửa `themes/generatepress/`.
- Không trộn với cú nhảy `is-ready`. Cú đó vẫn là case chiều cao, chưa chọn hướng A/B/C trong báo cáo /quality-old/.

## Đã viết rồi bỏ — CSS editor 2026-11-26

Đoạn này đã được thêm vào `src/step-slider/editor.css` trong lúc điều tra, rồi gỡ cùng ngày vì chưa có plan. Không còn trong source.

```css
/* GeneratePress block-editor.php writes `body .wp-block { max-width: var(--content-width) }`.
 * --content-width follows the page Content Container (Default = container minus
 * padding, Full Width = 100%). The step is chrome inside the stage, so it fills
 * that frame. The slider root keeps the canvas alignment width (A5.12). */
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

Vì sao bỏ:

- Nó chỉ chạy trong editor (`.skvn-step-slider--editor`). UI chính vẫn chịu bề rộng cột của Content Container. Plan nền ảnh là frontend, không phải vá canvas.
- Rule thứ hai gỡ `max-width` của mọi `.wp-block` trong slide: heading, paragraph, buttons. Plan chỉ giao nền ảnh. Chữ và nút không được kéo theo.
- `max-width: none` trên cả slide đánh vào A5.12: chiều ngang chrome trong editor thuộc hộp căn lề của block, không được phá bằng `max-width: none` khi chưa có plan đo trong iframe.
- GeneratePress vẫn là owner của `--content-width`. Đoạn CSS không đổi meta, không đổi class `body`. Nó chỉ đè triệu chứng editor. Human: không sửa bậy, chỉ sửa theo plan.

Khi viết plan triển khai, được đọc đoạn này như manh mối (rule GP `body .wp-block`). Không được dán lại vào `editor.css` trừ khi plan nói đúng selector, đúng lớp (nền, không phải mọi block con), và gồm cả frontend.

## Fix

Chưa làm. Nền ảnh: làm sau, theo quyết định trên. Chiều cao init: chưa chọn. Không sửa `themes/generatepress/`.

## Regression Guard

Chưa có. Khi có fix, đo cùng một slide, cùng focal, ba giá trị Content Container, trước và sau `is-ready`: `getBoundingClientRect()` của `.skvn-step-slide__image` và của `.skvn-step-slider`.

## Verification

- Chiều cao /quality-old/: báo cáo 2026-11-26. Khung trước init chưa chụp.
- Lệch phải Default/Contained: human. Chưa có số đo phiên này.
- Editor: đã đọc rule GP, chưa đo iframe sau khi đổi dropdown.

## General Principle

`object-fit: cover` cộng focal là crop theo hộp, không phải theo file ảnh. Mọi thứ đổi tỉ lệ hộp (container trang, chiều cao lúc init) đều đổi phần ảnh đang thấy. Content Container của GeneratePress owned bề rộng cột đó trên frontend. Nó không nên bị đọc thành “ảnh bị CSS căn phải”.

## Editor (cùng dropdown, rule khác)

`generate_do_inline_block_editor_css()` ghi `body { --content-width: 100% }` chỉ khi meta = `true`. Default và Contained dùng `calc(contentWidth - padding trái - padding phải)`. Rồi `body .wp-block { max-width: var(--content-width) }`. Step Slide trong canvas là `.wp-block` không `data-align="full"`, nên hộp gradient trong stage co theo biến đó. Đó là editor. Frontend dùng class `full-width-content` / `contained-content`, không dùng `--content-width`.

## Related Files

- `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css`
- `wp-content/plugins/skvn-marine-blocks/modules/step-slider-render/step-slider-render.php` (ghi focal)
- `generatepress/inc/markup.php`, `assets/css/main.css`, `inc/css-output.php`, `inc/block-editor.php` — đọc để đối chiếu, không sửa
- Báo cáo: `quality-old-first-slide-size-change.md` trong Downloads của máy human

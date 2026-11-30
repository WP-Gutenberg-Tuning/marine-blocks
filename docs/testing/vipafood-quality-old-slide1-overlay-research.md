# Slide 1 overlay — https://vipafood.com/quality-old/ — research + hướng giải quyết cho agent

Ngày đo: 2026-11-30. Trang: `https://vipafood.com/quality-old/` (post id 727, cập nhật 2026-11-30T12:05:27+07:00 theo trang).
Phạm vi: chỉ slide 1 ("Raw Material"). Không sửa source, không commit, không build, không deploy trong lần này.
Nguồn chính: HTML live tải trực tiếp (HTTP 200, 75.877 byte), 2 file CSS live, và quan sát trình duyệt desktop 1919×998 ngày 30/11 12:08–12:11.

Nhãn bằng chứng dùng xuyên suốt: **[OBSERVED]** = đọc được trực tiếp; **[TÍNH TOÁN]** = suy ra bằng phép tính từ rule + giá trị đã đọc; **[INFERRED]** = giả thuyết phù hợp với quan sát, chưa đo trực tiếp; **[UNKNOWN]** = chưa đo được, ghi rõ cách đo.

## 0. Kết luận trước (một câu)

**[INFERRED, độ tin cậy cao]** Overlay slide 1 không phải "không có" mà là **quá đậm ở phía phải**: giá trị `far` của slide 1 là `100`, trong khi 3 slide còn lại chỉ `20–30`, nên dải overlay mờ dần rồi đậm trở lại thành màu đặc `#040c14` từ khoảng 70% chiều rộng trở đi, che kín ảnh bên phải. Đây là **lỗi dữ liệu (giá trị attribute), không phải lỗi rule CSS**.

**Cập nhật 2026-11-30 — đoạn trên bị thay bởi §9.** `far: 100` là giá trị hợp lệ của control. Rule CSS tự chèn stop 44% = `text × 0.5`, không nằm trên đường nối Text side và Far side. Số liệu §1–§5 vẫn đúng.

## 1. Bằng chứng HTML live [OBSERVED]

Slider ngoài, nguyên văn:

```html
<div style="--skvn-step-slider-progress-color:#7ec8e3;--skvn-step-slider-tab-height:105px"
  class="skvn-step-slider is-text-contained alignfull wp-block-skvn-marine-step-slider"
  data-autoplay="1" data-pause-hover="1" data-dwell="8" data-loop="1"
  data-height-mode="viewport" data-text-animation="rise" data-fill-preset="process-strip">
```

4 span overlay, đủ 4/4 slide, mỗi span mang 3 biến:

| Slide | Ảnh | `style` trên span overlay |
|---|---|---|
| 1 Raw Material | `Raw-Material-Processing.webp` 3840×2160, `bg-pos 57%/100%` | `--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:100;--skvn-step-overlay-far:100` |
| 2 Processing | `IQF-HACCP-Processing.webp` | `--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:95;--skvn-step-overlay-far:30` |
| 3 Quality Control & Testing | `Quality-Control-and-Testing.webp` | `--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:100;--skvn-step-overlay-far:30` |
| 4 Storage and Shipping | `Storage-and-Shipping.webp` | `--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:90;--skvn-step-overlay-far:20` |

Slide 1 là slide duy nhất có `far: 100`. Màu overlay giống nhau cả 4 slide (`#040c14`).

Hai điểm khác biệt nữa, chỉ có ở slide 1 **[OBSERVED]**:

1. Khối chữ mang thêm class `skvn-step-slide__content--surface` (slide 2–4 không có).
2. Tiêu đề H1 mang class `has-luminous-vivid-amber-color` (vàng/gold); H1 slide 2–4 không có class màu (trắng mặc định).

### 1b. Bằng chứng từ editor — user bổ sung 30/11 13:06 [OBSERVED, ảnh chụp panel Inspector]

User gửi 2 ảnh chụp đúng panel của slide đang làm, khớp hoàn toàn với HTML live ở §1 — tức giá trị trên trang không phải dữ liệu cũ, mà chính là setting hiện tại trong editor:

- **TEXT SIDE = 100** (slider + ô số 100). Dòng ghi chú dưới control: "Opacity on the text side, from 0 to 100. Both stops at 0 hide the overlay."
- **FAR SIDE = 100** (slider + ô số 100).
- **BACKGROUND IMAGE ALT TEXT = "Vinh Phat Food - Raw Material Pro…"** (bị cắt ở mép ô, khớp alt của ảnh slide 1).
- **TEXT POSITION = Left** (radio Left được chọn; Center / Right không chọn).
- **Text surface = BẬT** (toggle xanh, ghi chú: "Show a frosted background behind the text column.") — khớp class `--surface` chỉ có ở slide 1 trong HTML.

Kết luận từ 1b: không còn nghi ngờ "HTML live có lệch editor không" — 100/100 + Left + Surface ON là setting thật mà user đang làm. Lỗi ở §0–§3 vì vậy là lỗi giá trị setting, không phải lỗi đồng bộ hay cache.

## 2. Rule CSS live [OBSERVED]

File: `https://vipafood.com/wp-content/plugins/skvn-marine-blocks/build/style-frontend.ts.css?ver=1796006610`
(16.201 byte, handle `skvn-marine-step-slider-view-css`). File `build/frontend.ts.css` (6.725 byte) có **0** rule overlay. `style.css` của theme `skvn-marine` có **0** rule overlay.

Rule nền (áp dụng khi không có biến):

```css
.skvn-step-slide__overlay{
  background:linear-gradient(0deg,rgba(4,12,20,.6),rgba(4,12,20,0) 26%),
    linear-gradient(90deg,rgba(4,12,20,.84),rgba(4,12,20,.42) 44%,rgba(4,12,20,0) 70%);
  inset:0; pointer-events:none; position:absolute; z-index:1;
}
```

Rule khi span có biến (khớp cả 4 slide, vì `style` chứa chuỗi `--skvn-step-overlay-color`):

```css
.skvn-step-slide__overlay[style*="--skvn-step-overlay-color"]{
  background:
    linear-gradient(0deg,
      color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 60%,transparent) 0,
      color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) .01%,transparent) 26%),
    linear-gradient(var(--skvn-step-overlay-angle,90deg),
      color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) calc(var(--skvn-step-overlay-text, 84)*1%),transparent) 0,
      color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) calc(var(--skvn-step-overlay-text, 84)*.5*1%),transparent) 44%,
      color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) calc(var(--skvn-step-overlay-far, 0)*1%),transparent) 70%);
}
```

Góc dải: `.skvn-step-slide:has(.skvn-step-slide__content.is-position-left){--skvn-step-overlay-angle:90deg}` — cả 4 slide đều `is-position-left`, nên dải chạy trái → phải. (Biến thể `is-position-center` dùng thứ tự stop khác, không áp dụng ở đây.)

Rule của panel chữ slide 1:

```css
.skvn-step-slide__content--surface{backdrop-filter:blur(6px);background:rgba(10,20,33,.72)}
```

`data-fill-preset="process-strip"` chỉ có 2 rule trong file này, đều về tab (`background:#0b1219`, tab active `#232d37`), **không có rule nào về overlay/fill** — preset không phải nguyên nhân.

### Đóng khâu còn mở từ báo cáo 102 (27/11, minhhaifishery.com/process)

Báo cáo 102 để mở 2 nghi phạm vì khi đó chưa lấy được stylesheet live: (a) rule có nhân `* 1%` hay không, (b) rule có tồn tại không. Trên trang này cả hai đã có đáp án **[OBSERVED]**: rule **có tồn tại** trong `build/style-frontend.ts.css`, và **có nhân `* 1%`** (`calc(var(--skvn-step-overlay-text, 84)*1%)`). Nghi phạm "số trần không có `%` nên dải rớt" **bị loại** với bản build live này. Giá trị mặc định trong rule là `text 84 / far 0` — khác với giá trị thực tế trên trang, tức PHP render **có** đọc attribute từng slide.

## 3. Tính toán dải ngang [TÍNH TOÁN]

Dải ngang (90°, trái → phải) có 3 stop: `text%` tại 0%, `text/2 %` tại 44%, `far%` tại 70%; từ 70% trở đi giữ nguyên giá trị stop cuối.

| Slide | 0% (bên chữ) | 44% | 70% → mép phải |
|---|---|---|---|
| 1 Raw Material | 100% | 50% | **100% — đặc hoàn toàn** |
| 2 Processing | 95% | 47,5% | 30% |
| 3 QC & Testing | 100% | 50% | 30% |
| 4 Storage & Shipping | 90% | 45% | 20% |

Điều kiện để dải mờ đơn điệu: `far ≤ text/2`. Slide 2 (30 ≤ 47,5), slide 3 (30 ≤ 50), slide 4 (20 ≤ 45) đều thỏa. **Slide 1 vi phạm: 100 > 50** — dải mờ xuống 50% ở giữa rồi đậm trở lại 100% ở phía phải. Đó chính là hình nhìn thấy.

Dải dọc (dưới → lên, 60% tại 0% → 0,01% tại 26%) giống nhau cả 4 slide, không phải nguyên nhân riêng của slide 1.

## 4. Quan sát trực quan [OBSERVED, trình duyệt cloud 30/11 12:08–12:11, 1919×998]

Trạng thái ổn định (tạm dừng autoplay bằng cách bấm tab "01 RAW MATERIAL"):

- **Phía phải slide 1 có một mảng đặc màu navy, từ x≈1562 đến x=1919 (~19% chiều rộng), cao toàn bộ slider (y≈100–895).** Lấy mẫu điểm ảnh: phẳng `rgb(4,12,20)` = `#040c14` tại y=150, 200, 500, 700, 800.
- Panel chữ slide 1 kéo dài x≈355–1560, cao toàn bộ slider; trong vùng này ảnh chỉ hiện mờ qua lớp tối, phía phải panel đậm dần thành phẳng `rgb(8,17,30)` = `#08111E`.
- **Slide 2 (cùng cách tạm dừng) không có mảng đặc bên phải, không có panel chữ tối.** Ảnh sáng và nhìn rõ tới mép phải (x=1919); tại y=150 màu sáng dần từ `rgb(12,22,31)` ở x=0 lên `rgb(110,131,136)` ở x=1400–1600. Tiêu đề slide 2 màu trắng, slide 1 màu vàng/gold.

**[INFERRED]** Mép mảng đặc quan sát được (x≈1562) không trùng đúng vạch 70% (≈x1343) vì đó là **mép của panel `--surface`**: bên trong panel, lớp `rgba(10,20,33,.72)` phủ lên overlay đặc nên màu đọc được là `#08111E`; ngoài panel mới hiện đúng `#040c14` nguyên chất. Hai lớp tối chồng nhau, không tách được bằng điểm ảnh — nhưng cả hai đều trỏ về cùng một kết luận: phía phải slide 1 bị che bởi overlay đặc + panel.

Lúc mới tải trang còn thấy một hiệu ứng "màn kéo" (vệt xám đặc thu dần sang phải, mép phải trắng trống) rồi mới vào trạng thái ổn định trên. **[UNKNOWN]** cơ chế của hiệu ứng này (có thể là animation mở đầu của slider / `text-animation: rise` / Swiper init) — **không quy cho overlay**, agent xử lý riêng nếu user phàn nàn về nó.

**[UNKNOWN]** Computed style của span overlay (`background-image`, `position`, `inset`, `z-index`) — DevTools không mở được trong trình duyệt cloud lần này, và cây accessibility không liệt kê span (span có `aria-hidden="true"`). Chưa đo trực tiếp không có nghĩa là chưa có bằng chứng: rule CSS đã đọc nguyên văn từ file + điểm ảnh phẳng `#040c14` khớp đúng màu overlay là đủ để kết luận hướng sửa; agent muốn chứng minh tuyệt đối thì lấy `getComputedStyle` trên trình duyệt thật.

## 5. Local ≠ live — vẫn đúng trên trang này [OBSERVED]

Grep toàn `~/workspace` (nguồn, không tính file memory): **0 file** chứa chuỗi `skvn-step-overlay`, `process-strip`, hay `content--surface` trong code. Repo local `skvn-marine` vẫn ở snapshot 1.3.7, không có `src/step-slider/`, `src/step-slide/`, hay code overlay mới. Code đang chạy trang live mới hơn toàn bộ repo local — giống hệt kết luận của báo cáo 102 cho `/process/`.

Hệ quả: **không dùng source local để sửa lỗi này, và không sửa file build live `style-frontend.ts.css` bằng tay** (file build, sẽ bị ghi đè khi build lại).

## 6. Hướng giải quyết cho agent

### Brief cho agent (copy được)

```markdown
## Context
- Trang: https://vipafood.com/quality-old/ (post 727). Slider: skvn-marine/step-slider, 4 slide, preset process-strip, text-animation rise.
- Báo cáo này: ~/workspace/your_files/vipafood-quality-old-slide1-overlay-research.md (§1–§5 là bằng chứng, đừng đo lại từ đầu).
- Repo local skvn-marine 1.3.7 KHÔNG chứa code step-slider mới — đừng sửa từ local, đừng sửa file build live bằng tay.

## Goal
- Slide 1 ("Raw Material") phải hiện ảnh rõ ở phía phải như slide 2–4, chữ vẫn đọc được.
- Không đổi hình slide 2–4. Không đổi preset, không đổi animation.

## Files allowed to change
- (Ưu tiên) Không đổi file nào: sửa giá trị attribute trong editor (xem Phương án A).
- (Nếu làm guardrail) Source thật của plugin step-slider/step-slide trên máy/site live — phải xác nhận đúng source đang build ra build/style-frontend.ts.css ver 1796006610 trước khi sửa.

## Files forbidden to change
- themes/generatepress/** (tuyệt đối).
- File build live: wp-content/plugins/skvn-marine-blocks/build/style-frontend.ts.css (sửa tay sẽ mất khi build lại).
- Repo local 1.3.7 — không phải code đang chạy.

## Acceptance checklist
- [ ] Slide 1 tạm dừng: mép phải hiện ảnh (lấy mẫu điểm ảnh x≈1800, y≈400 không còn phẳng #040c14).
- [ ] Slide 2–4 không đổi (so ảnh chụp before/after).
- [ ] Chữ slide 1 vẫn đọc được ở desktop + mobile.
- [ ] Không sửa themes/generatepress/, không rename namespace/prefix, không đặt block logic trong theme.
- [ ] Nếu đổi code: build lại bằng pipeline chuẩn của project, php -l, và ghi rõ file + version.
```

### Phương án A — Sửa dữ liệu trong editor (khuyến nghị, không cần deploy)

1. Mở trang `quality-old` trong editor, chọn **slide 1** (Step Slide, không phải Step Slider ngoài).
2. Nhóm Color / Background của slide: đặt **Far side = 20–30** (khuyến nghị **30** để khớp slide 3, hoặc **20** để khớp slide 4; cả hai đều thỏa `far ≤ text/2`). Giữ nguyên Text side = 100, màu `#040c14`.
3. Lưu, xem lại trang ở trạng thái tạm dừng (bấm tab 01): phía phải phải hiện ảnh như slide 2.
4. Nếu sau khi sửa mà hình không đổi: chụp lại `style` của span overlay (xem còn `far:100` không) và báo lại — lúc đó mới nghi ngờ cache/enqueue, không đoán trước.

### Phương án B — Guardrail trong code (chỉ làm sau khi A đã đúng, để lỗi không tái diễn)

Nguyên nhân gốc là editor cho phép `far > text/2`, tạo ra dải không đơn điệu. Sửa ở **một** trong hai chỗ (không sửa cả hai cùng lúc):

- **B1 — ở PHP render / resolve:** kẹp giá trị khi in attribute, ví dụ `far = min(far, floor(text/2))`. Slide 1 sẽ tự thành `far = 50` nếu ai đó để 100 — vẫn hơi đậm, nên kèm cảnh báo trong editor thì tốt hơn là kẹp lặng.
- **B2 — ở control editor:** khi `far > text/2` thì hiện cảnh báo "Far side lớn hơn một nửa Text side sẽ làm phía phải đậm trở lại" và/hoặc chặn lưu. Đây là chỗ đúng nhất vì lỗi là do người nhập.
- Không khuyến nghị sửa rule CSS bằng `min()` trong `color-mix` làm cách duy nhất: nó giấu lỗi dữ liệu, và file CSS live là file build.

Trước khi làm B, agent **phải** xác định được source thật của plugin mới (không phải repo 1.3.7) và chứng minh được nó build ra đúng file `style-frontend.ts.css` đang chạy; nếu không tìm được source thì dừng ở A và báo lại, không tự viết lại block từ HTML live.

### Phương án C — Nếu `far: 100` là cố ý (hỏi user trước khi sửa)

Nếu user thực ra muốn phía phải slide 1 là mảng đặc (làm nền cho chữ), thì đây không phải lỗi mà là quyết định thiết kế — nhưng khi đó ảnh bên phải bị che là **hệ quả đã biết**, và panel `--surface` là thừa (overlay đặc đã đủ tối). Agent không tự chọn C; chỉ làm C khi user xác nhận. Nếu user chọn C thì việc cần làm là ghi quyết định lại (slide 1 cố ý khác 3 slide còn lại), không sửa gì thêm.

### Hai điểm riêng của slide 1 — hỏi user, đừng tự sửa cùng lúc

1. **`--surface` panel (chỉ slide 1 có):** `rgba(10,20,33,.72)` + blur 6px, cao toàn bộ slider. Sau khi hạ `far` xuống 20–30, panel này vẫn làm chữ dễ đọc nhưng ảnh sau chữ vẫn tối. Hỏi user: **giữ panel hay bỏ cho giống slide 2–4?** Nếu bỏ, chữ vẫn đọc được nhờ overlay trái 100% → 50%.
2. **H1 vàng/gold (chỉ slide 1 có):** class `has-luminous-vivid-amber-color`, không liên quan overlay. Hỏi user: **giữ vàng hay đổi trắng như slide 2–4?** Đừng "sửa" nó như một phần của lỗi overlay.

### Việc KHÔNG làm

- Không sửa `style-frontend.ts.css` live bằng tay, không sửa từ repo local 1.3.7.
- Không đổi preset `process-strip`, không đổi `text-animation`, không đụng autoplay/dwell.
- Không xử lý hiệu ứng "màn kéo" lúc mới tải như một lỗi overlay — đó là việc riêng, chưa rõ cơ chế.
- Không đổi H1 vàng hay bỏ `--surface` nếu user chưa trả lời (§6, hai điểm riêng).

## 7. Kiểm chứng sau sửa (agent + human)

1. Tạm dừng ở tab 01, chụp desktop 1920×1080: ảnh slide 1 phải nhìn rõ tới mép phải; lấy mẫu điểm ảnh x≈1800, y≈400 — kỳ vọng **không còn phẳng `#040c14`**, mà là màu ảnh (tối nhẹ, tương tự slide 2 ở cùng vị trí).
2. Chụp slide 2–4 sau sửa, đối chiếu before/after: không đổi.
3. Kiểm tra mobile (390px): chữ không tràn, panel (nếu giữ) không che hết ảnh.
4. Kiểm tra lại `style` của span slide 1 trong HTML: `far` phải là giá trị mới (20–30), không còn `far:100`.
5. Nếu làm phương án B: nhập thử `far=100, text=100` trong editor — phải bị chặn hoặc cảnh báo, và HTML in ra không còn `far:100`.

## 8. Câu hỏi chờ user (chưa cần trả lời để làm phương án A)

1. `far: 100` ở slide 1 là vô tình hay cố ý muốn mảng đặc bên phải?
2. Giữ hay bỏ panel `--surface` của slide 1?
3. H1 slide 1 giữ màu vàng/gold hay đổi trắng như các slide khác?

## 9. Chẩn đoán logic và plan sửa — 2026-11-30

§0 gọi đây là lỗi dữ liệu. Chẩn đoán đó sai ở cơ chế. Repo `D:\Github\skvn-marine` có source step-slider; câu trong §5 nói local còn snapshot 1.3.7 là của workspace khác.

### Chẩn đoán

Dải ngang trái → phải có ba stop. Control chỉ sở hữu stop 0% (`--skvn-step-overlay-text`) và stop 70% (`--skvn-step-overlay-far`). Stop 44% là hằng `text × 0.5` trong `src/step-slider/style.css` và bản editor cùng công thức. Comment cũ ghi hợp đồng đó: nửa opacity phía chữ tại 44%.

Công thức chép từ dải tĩnh `84 → 42 → 0`. Khi Far = 0, `text × 0.5` trùng trung điểm của hai đầu, nên mặc định và các slide Far thấp vẫn mờ một chiều. Editor cho cả hai slider chạy 0–100. `resolveStepSlideOverlay()` và PHP chỉ kẹp từng số vào 0–100.

Slide 1 là `100 → 50 → 100`. Từ 70% đến hết chiều rộng, gradient giữ stop cuối, thành mảng đặc `#040c14`. Cặp `100 / 100` là giá trị hợp lệ, và là cặp làm stop giữa đi ngược Far side.

Vị trí Center không dùng nhân `0.5`: Far ở hai mép, Text ở giữa. Cùng cặp `100 / 100` trên slide căn giữa là 100% suốt chiều ngang.

### Plan sửa (đã chọn)

Sửa một chỗ trong công thức, không thêm attribute, không kẹp số lúc render, không thêm cảnh báo editor.

Stop 44% đổi từ `text × 0.5` thành `(text + far) / 2`.

Năm câu trước khi sửa:

- Dữ liệu vẫn là `overlayTextOpacity` và `overlayFarOpacity` đã lưu trong block. Không đổi schema.
- Người sửa bài viết ghi hai số đó trong Inspector. Khách đọc CSS đã render. Không thêm đường ghi.
- UI giữ hai `RangeControl` Text side và Far side. Không thêm control.
- Không có REST mới. PHP in hai biến như cũ. CSS tự tính stop giữa.
- Tắt JavaScript thì dải vẫn còn, vì nó là CSS. Gỡ plugin thì block mất cùng phần còn lại của plugin.

Hệ quả nhìn thấy được:

| Cặp Text / Far | Trước | Sau |
|---|---|---|
| 84 / 0 (mặc định) | 84 → 42 → 0 | 84 → 42 → 0, không đổi |
| 100 / 100 (slide 1 live) | 100 → 50 → 100 | 100 → 100 → 100, phẳng đặc |
| 100 / 30 (slide 3) | 100 → 50 → 30 | 100 → 65 → 30 |
| 95 / 30 (slide 2) | 95 → 47,5 → 30 | 95 → 62,5 → 30 |
| 90 / 20 (slide 4) | 90 → 45 → 20 | 90 → 55 → 20 |

Mép phải của slide 2–4 giữ đúng Far side. Chỉ stop 44% đậm hơn, vì nó đứng giữa hai đầu thay vì luôn bằng nửa Text side. Slide 1 với Far = 100 trở thành overlay đặc toàn chiều ngang. Ảnh bên phải hiện ra khi Far side hạ xuống, không phải khi công thức tự bỏ qua số 100.

Không sửa rule Center. Không sửa preset, animation, panel `--surface`, màu H1. Không sửa file build bằng tay.

### Việc đã sửa

- `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css`
- `wp-content/plugins/skvn-marine-blocks/src/step-slider/editor.css`

Attribute và PHP render không đổi. Build chưa chạy trong lượt này.

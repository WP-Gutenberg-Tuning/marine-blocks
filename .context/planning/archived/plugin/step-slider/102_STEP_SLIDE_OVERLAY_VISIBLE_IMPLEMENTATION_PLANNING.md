# Step Slide — dải overlay hiện trên trang

**Status:** Source đã viết 2026-11-27. Bốn chỗ `color-mix` `0%` → `0.01%` trong `style.css` và `editor.css`. Chưa build, chưa deploy, chưa PASS. Pitfall DP-23.  
**Recorded:** 2026-11-27.  
**Current giữ:** V1 / 1.3.25. Plan này không thuộc acceptance 1.3.25. Không gán SemVer. Không chuyển current.  
**Không mở lại:** ba control và luật đọc của plan [098](098_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_COLOR_STOPS_PLANNING.md) và plan [099](099_FUTURE_CANDIDATE_STEP_SLIDE_OVERLAY_PHP_RENDER_PLANNING.md). Hai plan đó đã có source. Việc còn lại là làm dải vẽ được.  
**Block:** `skvn-marine/step-slide`, CSS của `skvn-marine/step-slider`.

Câu trong `docs/testing/step-slide-overlay-absent-research.md` rằng repo không có source overlay là máy khác. Repo này có source. File testing vẫn đúng ở HTML live: bốn span đã in, không có `opacity`.

## 1. Khâu gãy — đã đo

Span có mặt. Hộp có kích thước. Nền của span không vẽ.

Trang `https://minhhaifishery.com/process/` (page 877). Stylesheet đang chạy:

`https://minhhaifishery.com/wp-content/plugins/skvn-marine-blocks/build/style-frontend.ts.css?ver=1795750625`

File đó 16065 byte, cùng rule với `wp-content/plugins/skvn-marine-blocks/build/style-frontend.ts.css` trong repo này. Handle `skvn-marine-step-slider-view`.

HTML một span, slide 1:

```html
<span aria-hidden="true" class="skvn-step-slide__overlay" style="--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:85;--skvn-step-overlay-far:0"></span>
```

Bốn slide: text 85 / 84 / 100 / 84, far 0 / 0 / 59 / 0, màu `#040c14`. Không có `style="opacity:…"`. Slide 3 có ảnh; ba slide kia là `radial-gradient` trên chính step.

Computed style đo trên trang đó, 2026-11-27, bốn span:

| | Đo được |
|---|---|
| `background-image` | `none` |
| `background-color` | `rgba(0, 0, 0, 0)` |
| `opacity` | `1` |
| `position` / `z-index` | `absolute` / `1` |
| kích thước | khoảng 1905 × 887 px |

Hộp không bị co về 0. Opacity không bị kéo về 0. Ảnh không đè span: span nằm sau `<img>` trong `.skvn-step-slide__media` và có `z-index: 1`. Theme `skvn-marine` không có rule `.skvn-step-slide__overlay`.

Rule live của span có biến, rút từ stylesheet trên:

```css
.skvn-step-slide__overlay[style*="--skvn-step-overlay-color"]{
  background:linear-gradient(0deg,
    color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 60%,transparent) 0,
    color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 0,transparent) 26%),
  linear-gradient(var(--skvn-step-overlay-angle,90deg),
    color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) calc(var(--skvn-step-overlay-text, 84)*1%),transparent) 0,
    color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) calc(var(--skvn-step-overlay-text, 84)*.5*1%),transparent) 44%,
    color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) calc(var(--skvn-step-overlay-far, 0)*1%),transparent) 70%)}
```

Source trước khi build, `src/step-slider/style.css` dòng 197 và 224, viết `0%` trong `color-mix` của đầu trong suốt lớp đáy. Bản build và bản live đổi `0%` đó thành số trần `0`. `60%` và `*1%` vẫn còn. Vị trí stop `0%` thành `0` là độ dài, hợp lệ. Số trần `0` trong `color-mix` không phải `<percentage>`.

`calc(var(--skvn-step-overlay-text) * 1%)` đã có trên live. Giả thuyết “rule dùng số trần `85` trực tiếp làm phần trăm” không đúng với stylesheet này. Số trần làm gãy dải là `0` của lớp đáy, không phải `85` của phía chữ.

Cùng một khai báo `background` có `var()`. Sau khi thay biến, `color-mix(… 0, transparent)` không khớp ngữ pháp. Khai báo invalid at computed-value time. `background` không kế thừa nên computed value là giá trị initial: `background-image: none`, nền trong suốt. Rule rgba phía trên (`.skvn-step-slide__overlay` không có attribute selector) không được dùng lại. Spec: [CSS Variables — Invalid Variables](https://www.w3.org/TR/css-variables-1/#invalid-variables): sau khi thay `var()`, giá trị không khớp grammar thì khai báo invalid at computed-value time; property không kế thừa lấy initial, như `unset`. Ví dụ trong spec: `background-color: red` rồi một rule sau invalid thì nền thành transparent, không quay lại `red`. Cùng kiểu gãy `%` bị gọt trong `color-mix`: [cssnano#1612](https://github.com/cssnano/cssnano/issues/1612), [clean-css#1292](https://github.com/clean-css/clean-css/issues/1292).

`build/index.ts.css` (editor) có cùng `color-mix(… 0, transparent)` hai lần. Editor không có rule rgba dự phòng.

Không in span chỉ khi cả hai mức bằng 0: `resolveStepSlideOverlay()` trong `src/step-slide/overlay-preset.ts` (nhánh `text === 0 && far === 0`) và `skvn_marine_blocks_resolve_step_overlay()` trong `modules/step-slider-render/step-slider-render.php` (nhánh `0 === $text && 0 === $far`). Bốn span live không đi nhánh đó.

## 2. Pattern bên ngoài

### Core `core/cover`

Đã mở:

- [block.json](https://github.com/WordPress/gutenberg/blob/trunk/packages/block-library/src/cover/block.json) — attribute `dimRatio`, type number, default `100`. Màu là `overlayColor` / `customOverlayColor`. Gradient là `gradient` / `customGradient`.
- [style.scss](https://github.com/WordPress/gutenberg/blob/trunk/packages/block-library/src/cover/style.scss) — comment trong file gọi `.wp-block-cover__background` là span. Markup cũ dùng `::before` trên `.has-background-dim`. Span và pseudo đều `position: absolute` phủ hộp, `opacity: 0.5` mặc định. Class `.has-background-dim-10` … `.has-background-dim-100` đặt `opacity` thành `0.1` … `1`. Màu là `background-color` (đen khi không có class màu khác). Gradient đặt `background-color: transparent` trên `.has-background-dim.has-background-gradient`; độ mờ vẫn là một `opacity` cho cả lớp, không phải `color-mix` từng stop.

Một số 0–100 (`dimRatio`) thành opacity của cả lớp. Màu nằm ở `background-color`, tách khỏi số đó.

### Kadence Blocks

Đã mở:

- [class-kadence-blocks-css.php](https://github.com/stellarwp/kadence-blocks/blob/master/includes/class-kadence-blocks-css.php) — `render_opacity_from_100()`. Số nhỏ hơn 10 thành `opacity: 0.0N`, từ 100 trở lên thành `opacity: 1`, còn lại thành `opacity: 0.N`. Số 0–100 thành opacity 0–1 của cả lớp.
- [Row layout v3.9.0](https://plugin-repo.wpbeacon.io/wporg/kadence-blocks/src/tag/v3.9.0/includes/blocks/class-kadence-blocks-row-layout-block.php) — overlay là phần tử con `.kt-row-layout-overlay`. Gọi `render_opacity_from_100( $attributes, 'overlayOpacity' )`. Màu đặc: `background-color` qua `render_color()`. Gradient cũ: `background-image` là chuỗi `linear-gradient` / `radial-gradient`, màu đã kèm alpha, vị trí stop viết sẵn dạng `N%` trong chuỗi PHP.
- [Column, master](https://github.com/stellarwp/kadence-blocks/blob/master/includes/blocks/class-kadence-blocks-column-block.php) — overlay là `:before`. `overlayOpacity` ghi vào property `opacity`. Màu ghi vào `background-color`. Gradient ghi vào `background-image`. File này không chia 100 tại chỗ gọi; hàng row mới là chỗ thấy rõ số 0–100.

Plugin này không nhét số trần 0–100 vào phần trăm của `color-mix`. Opacity là một property. Màu là property khác. Gradient mang alpha trong chính màu stop.

### Việc giữ lại của Step Slide

Dải Step Slide có hai mức (phía chữ và phía ảnh) cộng lớp đáy. Một `opacity` trên cả span, như Cover, sẽ bỏ hai mức. Giữ `color-mix` và `calc(var(--skvn-step-overlay-text) * 1%)`. Số trần `85` nhân `1%` thành `85%`, đúng kiểu `<percentage>`. Chỗ phải sửa là literal `0%` mà bản build biến thành số trần `0`.

## 3. Phương án sửa nhỏ nhất

Trong `color-mix` của đầu trong suốt lớp đáy, đổi `0%` thành `0.01%`. Bốn chỗ:

- `src/step-slider/style.css` — rule `[style*="--skvn-step-overlay-color"]` và rule căn giữa.
- `src/step-slider/editor.css` — hai rule tương ứng.

`0.01%` không phải số 0. Toolchain hiện tại gọt `%` ở giá trị 0 (`0%` → `0`) và giữ `%` ở giá trị khác (`60%`, `1%` trong `calc`). `0.01%` và `0%` trên một dải scrim không khác nhìn.

Thêm một comment tiếng Anh cạnh token đầu tiên trong mỗi file: `0.01%` phải khác 0 vì bản build gọt `0%` trong `color-mix` thành số trần, và số trần đó làm cả `background` rơi.

Không đổi:

- `calc(var(--skvn-step-overlay-text, 84) * 1%)` và `calc(var(--skvn-step-overlay-far, 0) * 1%)`.
- Chuỗi PHP `--skvn-step-overlay-text:%d` (số trần). Live HTML đã đúng kiểu đó.
- Rule rgba của span không có biến.
- Vị trí stop gradient (`0%`, `26%`, `44%`, `70%`). `0` ở vị trí stop là độ dài, không phải phần trăm của `color-mix`.

Nếu sau build file CSS vẫn còn `color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 0,transparent)`, đừng đổi sang một `opacity` cả lớp. Đổi riêng token `0.01%` thành:

```css
calc(var(--skvn-step-overlay-text, 84) * 1% - var(--skvn-step-overlay-text, 84) * 1%)
```

Biểu thức này ra `0%`, có `var()` nên không bị gộp lúc parse, và `1%` là dạng bản build đang giữ. Rồi build lại và kiểm cùng cổng ở mục 5.

Không nâng `@wordpress/scripts` để “sửa cssnano”. Bản build hiện tại đã chứng minh toolchain đang gọt `0%`. Một token không phải `0%` là sửa nhỏ hơn đổi dependency.

## 4. File

Được sửa khi code:

- `wp-content/plugins/skvn-marine-blocks/src/step-slider/style.css`
- `wp-content/plugins/skvn-marine-blocks/src/step-slider/editor.css`

Cấm:

- `modules/step-slider-render/step-slider-render.php`
- `src/step-slide/overlay-preset.ts`, `edit.tsx`, `save.tsx`, `block.json`, `deprecated.tsx`
- `wp-content/themes/generatepress/**`
- `wp-content/themes/skvn-marine/**`
- `package.json` (không thêm dependency, không bump)
- `.context/MILESTONES.md`, `AGENTS.md` (không chuyển current, không gán SemVer)
- Plan 098 và 099 (không viết lại ba control)

Text Column, focal, fill preset không đổi. Ba control Overlay color / Text side / Far side không đổi vị trí, nhãn, hay luật đọc.

Editor chỉ gắn span khi step có ảnh (`src/step-slide/edit.tsx`, nhánh `hasImage`). PHP in span cả khi không có ảnh. Lượt này không sửa chỗ đó. Test editor dùng step có ảnh.

Trước khi viết code, năm câu của convention 0.2:

- Dữ liệu: attribute overlay đã có. Không thêm attribute, option, meta.
- Quyền: người sửa trang dùng control sẵn có. Trang public chỉ đọc HTML PHP đã in.
- UI: không control mới. Frontend là span đã có. Editor là span đã có trên step có ảnh.
- API: không route mới. Nối UI với trang bằng ba biến CSS đã in.
- Gỡ plugin hoặc tắt JS: span mất cùng plugin. Không có dữ liệu riêng để migrate.

## 5. Test

Agent không build trong lượt ghi plan. Khi code xong, human chạy:

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Cổng trên file build, trước khi nhận trang:

- `build/style-frontend.ts.css` và `build/index.ts.css` không còn chuỗi `color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 0,transparent)`.
- Cả hai file vẫn còn `calc(var(--skvn-step-overlay-text, 84)*1%)` và `calc(var(--skvn-step-overlay-far, 0)*1%)`.

Sau khi bản build đó lên `https://minhhaifishery.com/process/`:

- Bốn span vẫn còn. Computed `background-image` bắt đầu bằng `linear-gradient`, không còn `none`. `opacity` vẫn `1`. Rộng và cao vẫn cỡ slide, không về 0.
- Slide 3 (ảnh Quality Control, text 100, far 59): cả khung ảnh tối hơn fill trần. Phía chữ đậm hơn phía ảnh.
- Ba slide far 0: mép trái tối, khoảng 70% bề ngang về phía phải gần như hết dải. Nền `radial-gradient` của step vẫn thấy ở phía ảnh.
- Đổi Text position trong editor rồi Update: trái / phải / giữa đổi hướng dải. Text Column contained không đổi hướng.
- Hai mức cùng 0, Update: HTML không còn span. Đó là luật 098/099, giữ nguyên.

Editor, sau cùng bản build (`index.ts.css`):

- Mở step Quality Control (có ảnh). Canvas có dải. Đổi Text side: mép phía chữ đổi độ đậm. Đổi Overlay color: dải đổi màu.
- Step không ảnh (Raw Material và hai step fill): editor chưa gắn span. Không dùng các step đó để kết luận CSS editor. Trang vẫn phải hiện dải trên các step đó vì PHP đã in span.

Chưa có computed `background-image` khác `none` trên trang process thì không ghi PASS.

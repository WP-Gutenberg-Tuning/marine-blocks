# Core Button hover — Fade label và Pop

**Status:** `SOURCE DONE 2026-11-30` — human lệnh làm. Chưa build, chưa runtime PASS. Không gán SemVer, không bump.  
**Recorded:** 2026-11-30. Human: viết plan chi tiết cho đề xuất 107 mục 6.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25. Không chen 1.4.0 → 1.4.3 → Inserter. Không gán 1.4.4.

Nguồn: [107 mục 6](107_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_EASING_PLANNING.md), [096](096_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_FILL_PLANNING.md), [108](108_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_PASTE_STYLES_PLANNING.md).

## 1. Việc plan này làm

Hai việc, cùng một lượt khi có lệnh làm:

1. Nhãn **None** trên Animation đổi thành **Fade**. Giá trị lưu giữ `''`.
2. Thêm **Pop**: nền hover phóng từ giữa ra đầy nút. Hộp nút và chữ không scale.

Easing đã có áp cho Pop cùng cách nó đang áp cho Rise. Fade không đọc Easing.

## 2. Giá trị

`skvnHoverAnimation` vẫn là string, default `''`. Không attribute mới.

| Nhãn | Lưu | Việc |
|---|---|---|
| Fade | `''` | Fade nền link 0,15s như Hover Colors hiện tại |
| Rise | `rise` | Clip từ mép dưới, giữ nguyên source đã có |
| Pop | `pop` | `::before` scale 0,6 → 1, gốc giữa, 600ms |

Chuỗi lạ, kể cả `fade` và `none`, đọc thành `''`. Không migration.

`style.skvnHover.animation` theo plan 108. `pop` được ghi khi Animation là Pop. `hoverAnimation()` trong editor hiện chỉ nhận `rise`. Lượt này phải nhận thêm `pop`, nếu không Paste styles sẽ ghi `pop` rồi bị đồng bộ thành Fade.

Easing không đổi allowlist: `ease-in`, `ease-out`, `ease-in-out`. Vắng hoặc lạ thành `ease-in-out`.

## 3. Panel

Styles → Hover Colors. Thứ tự option: Fade, Rise, Pop.

Help Animation: Fade keeps the background fade. Rise fills from the bottom. Pop grows the fill from the center.

Easing hiện khi Animation là Rise hoặc Pop. Help Easing nói rõ nó đổi nhịp Rise và Pop, không đổi Fade.

`commitHover` ghi `animation: 'pop'` vào attribute và vào `style.skvnHover` cùng một `setAttributes`. `hoverHasValues` tính Pop là có hover dù chưa cần màu chữ.

## 4. CSS

Hai DOM, đúng contract block extension. Không `!important` trên `transform`, `clip-path`, hay `transition`. `!important` chỉ trên `background` của link khi khóa nền nghỉ, cùng lý do Rise (preset theme khóa `background`).

Fade hôm nay là rule:

`.has-skvn-btn-hover-bg:not(.has-skvn-btn-hover-rise)` đặt `background: var(--skvn-btn-hover-bg)` lúc hover.

Pop phải bị loại khỏi rule đó. Nếu không, nền link fade đầy trước và che scale. Selector fade thành `:not(.has-skvn-btn-hover-rise):not(.has-skvn-btn-hover-pop)` ở cả editor và frontend. Transition `background 0.15s` của link cũng chỉ áp khi không có Rise và không có Pop.

Pop dùng chung vỏ với Rise, viết một lần bằng hai selector, không copy hai khối:

- `position: relative`, `isolation: isolate`, `overflow: hidden` trên link
- hover và focus-visible khóa `background: var(--skvn-btn-rest-bg, transparent)`
- `::before` đầy link, `z-index: -1`, `pointer-events: none`, `border-radius: inherit`, nền `--skvn-btn-hover-bg`
- transition của link chỉ còn `color 0.15s ease`, specificity đủ thắng transition `background-color` của `.skvn-cta` trong step slider `(0,5,0)`, không dùng `!important` trên transition

Riêng Pop, `::before`:

```css
transform: scale(0.6);
transform-origin: center;
transition: transform 600ms var(--skvn-btn-hover-ease, ease-in-out);
```

Lúc `:hover` và `:focus-visible`, cùng transition, `transform: scale(1)`. Transition gắn cả hai trạng thái để đi ra cũng scale, không chỉ đi vào.

Riêng Rise giữ `clip-path` như source hiện tại. Pop không đặt `clip-path`.

`prefers-reduced-motion: reduce`: `transition: none` trên `::before` của Rise và của Pop. Pop lúc hover dùng `scale(1)` ngay, không dừng ở 0,6.

Marker:

| Chỗ | Rise | Pop |
|---|---|---|
| Frontend, trên `.wp-block-button` | `has-skvn-btn-hover-rise` | `has-skvn-btn-hover-pop` |
| Editor, trên `.wp-block` | cùng class | cùng class |

Chỉ gắn marker motion khi đã có nền hover. Chỉ Text, hoặc Pop mà chưa có Background: không marker, không `::before`.

`--skvn-btn-hover-ease` in khi motion là Rise hoặc Pop.

## 5. PHP

`skvn_marine_blocks_sanitize_hover_animation()` allowlist `rise` và `pop`. Còn lại `''`.

`skvn_marine_blocks_hover_field_source()` đã đọc `style.skvnHover.animation`. Không thêm key. Sau allowlist, `pop` đi tiếp vào marker và CSS.

Inline CSS handle `skvn-marine-core-button-hover` nhận khối Pop song song với editor `style.css`. Không enqueue bundle.

## 6. File khi có lệnh làm

Không thêm file.

- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/index.tsx` — nhãn, option, `hoverAnimation`, Easing hiện với Pop, mirror `pop`
- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/style.css`
- `wp-content/plugins/skvn-marine-blocks/modules/core-control/features/button-hover.php`
- `tests/core-control-button-hover.test.mjs`

`attributes.ts` không đổi. `skvnHoverAnimation` đã là string default `''`.

## 7. Test

Mock gọi cùng hàm resolve như PHP.

- `pop` + nền: HTML có `has-skvn-btn-hover-pop`, có `--skvn-btn-hover-ease`, không có `has-skvn-btn-hover-rise`.
- `pop` không nền, chỉ chữ: không có class pop.
- `animation: bounce` vẫn không rise, không pop.
- `style.skvnHover.animation = pop` thắng attribute cũ rỗng hoặc `rise`.
- Fade (`''`) không in `--skvn-btn-hover-ease`.
- Source PHP có `scale(0.6)` và fade rule có `:not(.has-skvn-btn-hover-pop)`.

Nhãn Fade là chuỗi editor. Test PHP không thấy nhãn. Kiểm nhãn khi build xong, trong panel.

## 8. Nghiệm thu khi làm

| ID | Hành vi | Cách kiểm |
|---|---|---|
| FADE-01 | Dropdown ghi Fade, không còn None. Nút cũ không có attribute vẫn fade 0,15s | Panel + hover một nút đã lưu |
| POP-01 | Có Background và Pop: nền phóng từ giữa ra đầy nút khoảng 600ms, lúc rời thì thu về | Frontend, hover và Tab |
| POP-02 | Rộng và cao của link không đổi giữa nghỉ và hover | `getBoundingClientRect` trước và trong hover |
| POP-03 | Easing Ease in và Ease out đổi nhịp scale cả hai chiều | Đổi Easing, hover vào và ra |
| POP-04 | Reduced motion: đủ màu ngay, không scale dở | `prefers-reduced-motion: reduce` |
| POP-05 | Copy styles / Paste styles mang Pop và Easing | Hai `core/button`, dán kiểu |
| POP-06 | Pop không có Background: không lớp tô | Chỉ đặt Text |

Chưa làm các mục này. Chưa build trong lượt viết plan.

## 9. Không làm

- Không lưu chuỗi `fade`. Không đổi nút cũ sang giá trị khác `''`.
- Không scale hộp nút, chữ, hoặc icon.
- Không control thời lượng.
- Không đưa Easing vào Fade.
- Không sửa `wp-includes`.
- Không bump, không gán 1.4.4.

Slide, Wipe và Bounce không còn nằm ở danh sách cấm. Hình của ba kiểu đó ghi ở mục 10, mốc 20:50, chưa code.

## 10. Đề xuất 2026-11-30 20:50 — Slide, Wipe, Bounce

**Status:** `SOURCE DONE 2026-11-30` — human lệnh làm sau mốc 20:50. Chưa build, chưa runtime PASS.

Cùng vỏ với Rise và Pop: chỉ lớp `::before`, đã có Background hover mới chạy, link khóa nền nghỉ, hộp nút và chữ không đổi kích thước, 600ms, `prefers-reduced-motion` thì đủ màu ngay. Giá trị lạ vẫn thành Fade (`''`). Paste styles mang giá trị trong `style.skvnHover.animation`.

Rule fade `:not(.has-skvn-btn-hover-rise):not(.has-skvn-btn-hover-pop)` phải thêm `:not` cho cả ba class mới, nếu không nền link đổi màu trước và che chuyển động.

| Nhãn | Lưu | Chuyển động | Easing |
|---|---|---|---|
| Slide | `slide` | `::before` từ `translateX(-100%)` tới `translateX(0)`, gốc mép trái | Có, cả hai chiều |
| Wipe | `wipe` | Clip ngang, `inset(0 100% 0 0)` tới `inset(0 0 0 0)`, lộ từ trái sang phải. Rise vẫn là clip dọc từ dưới | Có, cả hai chiều |
| Bounce | `bounce` | Cùng scale 0,6 → 1 như Pop, nhưng đường cố định `cubic-bezier(0.34, 1.56, 0.64, 1)` để vượt một nhịp rồi về | Không. Control Easing ẩn khi chọn Bounce |

Bounce không dùng control Easing. Nếu dùng, Ease in sẽ mất nhịp nảy. Pop giữ scale có Easing. Bounce là bản nảy của cùng một scale.

Marker: `has-skvn-btn-hover-slide`, `has-skvn-btn-hover-wipe`, `has-skvn-btn-hover-bounce`. Editor gắn trên `.wp-block`. Frontend gắn trên `.wp-block-button`.

`hoverAnimation()` và `skvn_marine_blocks_sanitize_hover_animation()` nhận thêm ba chuỗi này. Thiếu một chuỗi thì Paste styles ghi đúng mà lúc đồng bộ bị rơi về Fade.

Chưa làm trong mốc này: underline, control thời lượng, scale hộp nút.

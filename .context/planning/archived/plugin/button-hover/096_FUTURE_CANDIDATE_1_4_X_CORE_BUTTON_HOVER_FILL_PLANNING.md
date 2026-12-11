# Core Button hover fill — màu dâng từ dưới lên (Future Candidate 1.4.x)

**Status:** `SOURCE DONE 2026-11-30` — human lệnh làm cùng setting **Animation**. Chưa build, chưa runtime PASS. Không gán SemVer, không bump. Current giữ 1.3.25.  
Plan thực thi Rise: `.local/plan-drafts/button-hover-animation.md` (gitignored). Easing là plan [107](107_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_EASING_PLANNING.md), source đã làm 2026-11-30. Copy/Paste styles là plan [108](108_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_PASTE_STYLES_PLANNING.md), source đã làm cùng ngày. Câu “không control easing” ở mục 5 là quyết định 2026-11-26, bị 107 thay cho riêng easing. Pop là đề xuất 107 mục 6, chưa code. Scale cả nút vẫn ngoài phạm vi.

**Status cũ 2026-11-26, đã thay bởi dòng SOURCE DONE ở trên.**  
**Recorded:** 2026-11-26. Human: thêm animation nút kiểu Slider Revolution “From Soil to Harvest” (màu tô từ dưới lên như nước dâng) vào Hover Colors của `core/button`; gắn milestone **1.4.x**; số patch `x` chốt khi sang 1.4.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25 (convention gap, DP-12, hover marker 089/090).

---

## 1. Vấn đề

Core Button Hover Colors đang đổi màu chữ và nền của `core/button` gần như ngay khi hover. Nền được gán thẳng lên `.wp-block-button__link` và chỉ fade 0,15 giây.

Human muốn nền hover dâng từ mép dưới lên kín nút, cùng kiểu nút “View Our Approach” trên template [From Soil to Harvest](https://www.sliderrevolution.com/templates/from-soil-to-harvest-organic-farm-slider/).

## 2. Hình đã chốt

Quan sát trên template, 2026-11-26. Phần tử human dán (`sr7-txt` `SR7_2196_1-7433-15`, chữ “View Our Approach”) là lớp nhãn. Lớp tô là shape anh em `SR7_2196_1-7433-17`.

| Việc trên template | Giá trị |
|---|---|
| Nhóm nút | `SR7_2196_1-7433-14`, `mouseenter` / `mouseleave` |
| Lớp tô | Shape absolute, đầy nhóm, `z-index` dưới chữ, nền `#4cd964` |
| Hover vào | `playScene` `scene_1` trên layer 15, 16, 17 |
| Hover ra | `playScene` `in` trên cùng các layer |
| Clip của shape | `orig: b` (neo dưới), `type: r` (hình chữ nhật) |
| Lúc nghỉ | clip `0%` — chỉ còn mép dưới |
| Lúc hover | clip lên `100%` trong **600ms**, ease **power3.inOut** |

Trong plugin, màu tô là màu **Hover Colors → Background** đã có (`--skvn-btn-hover-bg`), không hard-code `#4cd964`. `#4cd964` trên template chỉ là một giá trị mẫu. Gradient đã lưu trong `skvnHoverBgGradient` cũng là màu tô: clip mở dần để thấy cả gradient, không scale làm méo gradient.

Nhãn và icon trên template còn dịch ngang vài pixel trong `scene_1`. Phần đó không thuộc plan này.

## 3. Đã có — không làm lại

| Việc | Ở đâu | Giữ |
|---|---|---|
| Bật/tắt feature | Core Control, id `button_hover`, mặc định tắt | Không thêm toggle admin mới |
| Màu chữ / nền / gradient | `skvnHoverTextColor`, `skvnHoverBgColor`, `skvnHoverBgGradient` | Không thêm attribute, không đổi tên, không migration markup |
| Panel | Styles → Hover Colors | Không thêm control animation, duration, easing |
| Marker + biến | `button-hover.php`, `editor.BlockListBlock` | Vẫn một owner hover |
| Fade 0,15s | Inline CSS frontend và `src/core-controls/button-hover/style.css` | Fade **chữ** giữ. Fade **nền cả nút** bị thay bằng lớp tô khi có nền hover |
| Cascade marker | Plan [089](089_VER_1_3_25_HOVER_MARKER_PRESET_CASCADE_REPAIR_PLAN.md), [090](090_VER_1_3_25_WP6_HOVER_MARKER_CASCADE_EXECUTION_PLAN.md) | Fill không thêm owner thứ ba. Làm sau khi rule marker của 1.3.25 là rule nền hover đang thắng |

Decision hiện tại: `docs/decisions/core-control-core-button-hover.md`. Decision đó mô tả hover là đổi màu, chưa mô tả lớp tô. Khi start implementation, sửa decision trong cùng đợt.

## 4. Cách làm khi được xếp lịch

Một lớp tô bằng `::before` trên `.wp-block-button__link`. Không thêm node HTML.

- Nút có `has-skvn-btn-hover-bg`: `::before` đầy link, nền là `var(--skvn-btn-hover-bg)`, cắt từ dưới lên (`clip-path` từ `inset(100% 0 0 0)` tới `inset(0)`), 600ms, ease tương đương `power3.inOut`. Lúc code chốt một `cubic-bezier` và ghi vào plan thực thi. Không đưa GSAP vào plugin.
- Nền của chính link khi hover giữ màu lúc nghỉ. Rule hiện tại `background: var(--skvn-btn-hover-bg) !important` trên link phải bỏ khỏi kênh nền, nếu không cả nút đã đổi màu trước khi nước dâng.
- Theme preset đang khóa `background` hover bằng `!important` (HMGP-010). Cùng selector marker phải giữ nền nghỉ của link, nếu không lớp tô cùng màu với nền link và mắt không thấy nước dâng. Nền nghỉ lấy từ attribute màu của `core/button` tại lúc render / editor (`backgroundColor`, `style.color`, gradient core), ghi vào `--skvn-btn-rest-bg`. Không lưu attribute mới. Sanitize cùng đường `skvn_marine_blocks_sanitize_hover_bg`. Không có màu nghỉ thì không bịa màu.
- Chữ nằm trên lớp tô (`isolation` trên link, `::before` không che text). Màu chữ hover vẫn là `--skvn-btn-hover-text`, fade 0,15s như hiện tại.
- Chỉ có màu chữ, không có nền hover: không có lớp tô. Chỉ fade chữ.
- Feature tắt, hoặc chưa chọn màu: không marker, không animation. Nút đã lưu không đổi hình cho đến khi đã có nền hover.
- `:hover` và `:focus-visible` cùng một trạng thái tô, giống Hover Colors hiện tại.
- `prefers-reduced-motion: reduce`: không transition. Hover vẫn hiện đủ màu nền và màu chữ, ngay lập tức.
- Editor và frontend cùng một motion. Editor gắn marker trên wrapper `.wp-block`, không trên `.wp-block-button`. Selector editor đi xuống `.wp-block-button .wp-block-button__link::before`, cùng cấu trúc comment đầu `src/core-controls/button-hover/style.css`.
- CSS nằm trong inline style handle `skvn-marine-core-button-hover` và `src/core-controls/button-hover/style.css`. Không đưa rule này vào `style.css` của theme.

## 5. Ngoài phạm vi

- Dịch chữ hoặc icon, đổi viền, đổ bóng, scale cả nút.
- Control chọn kiểu animation, thời lượng, easing.
- Step Slider, Hero, Collection CTA tự vẽ một hover khác. Preset `skvn-cta` vẫn chỉ là fallback khi chưa có marker (DP-18, AP-16).
- Theme class `skvn-button--*` khi feature tắt.
- GSAP hoặc dependency motion mới.
- Gán số 1.4.4 hoặc chen hàng đã chốt.

## 6. Luật giữ

- Một owner hover: extension `button-hover`. Preset block không thêm `:hover` nền thứ hai khi marker đang có.
- Plugin đúng khi chỉ cài plugin. Rule fill đi cùng zip plugin.
- `!important` chỉ trên kênh cần thắng preset theme (nền nghỉ của link, màu chữ). Transition và `clip-path` không `!important`.
- Không `opacity: 0` trên chữ hoặc nút.
- Attribute đã phát hành giữ nguyên kiểu string, default `''` (A5.10, A5.11).
- Output path: biến CSS sanitize tại render, không chỉ lúc lưu trong editor.
- UI không thêm chuỗi mới. Text domain hiện tại giữ `skvn-marine-blocks`.

## 7. Lịch

Kho **1.4.x**. SemVer patch **chưa gán**. Human chốt `x` khi sang 1.4.

Không lấy số 1.4.4. Không chen hàng đã chốt: 1.4.0 Migration → 1.4.1 Setup UI → 1.4.2 Layout/Quote Validation → 1.4.3 Map → Inserter.

Lý do để lúc xếp lịch chọn PATCH, không phải MINOR: đây là motion của control hover đã có, không có surface setting mới. Nếu lúc sang 1.4 human muốn số khác, dùng số còn trống. Xác nhận trong plan này không phải lệnh start và không bump metadata.

Phụ thuộc: cascade marker 089/090 phải là rule nền hover đang thắng trước khi đổi rule đó thành nền nghỉ + lớp tô. Làm fill trong lúc 1.3.25 chưa kiểm chứng cascade sẽ tạo owner hover thứ ba.

Start cần lệnh riêng sau khi `x` đã chốt.

## 8. Acceptance

Tất cả **Chưa làm**. Runbook `docs/testing/` chỉ tạo khi mở task. Test source hiện có `tests/core-control-button-hover.test.mjs` phải được nối thêm assertion lớp tô và “link hover không nhận `--skvn-btn-hover-bg` làm background”; lượt này chưa sửa test.

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Việc cần sửa | Cách kiểm | Evidence |
|---|---|---|---|---|---|---|
| BHF-UI-01 | Block UI | Nút có nền hover: màu dâng từ mép dưới lên kín nút khoảng 600ms khi hover và khi focus-visible; rời ra thì rút xuống. Chữ không bị lớp tô che | Chưa làm. Nền hover đổ cả link, fade 0,15s (`button-hover.php`) | `::before` + clip từ dưới lên; link giữ nền nghỉ | Frontend, nút có `skvnHoverBgColor` hoặc gradient; hover và Tab tới nút | Screenshot giữa nhịp và lúc kín; computed `clip-path` |
| BHF-UI-02 | Block UI | Chỉ màu chữ, không nền hover: không có nước dâng. Không chọn màu: nút như core/theme | Đã có source cho “không marker khi không màu”. Fill chưa có | Không phát `::before` khi thiếu nền hover | Ba nút: không màu, chỉ chữ, có nền | DOM không có lớp tô ở hai nút đầu |
| BHF-UI-03 | Block UI | Reduced motion: hover vẫn đủ màu, không có nhịp dâng | Fade hiện bị `transition: none` khi reduce | Clip kết thúc ngay, không transition | Bật `prefers-reduced-motion: reduce`, hover | Computed transition none; màu hover đúng biến |
| BHF-UX-01 | Editor UX | Canvas editor thấy cùng nước dâng khi rê và khi focus-visible. Panel vẫn chỉ Hover Colors | Editor đang fade nền link (`button-hover/style.css`) | Selector đi từ `.wp-block.has-skvn-button-hover` xuống link `::before` | Chọn `core/button`, đặt Background, hover trên canvas, save/reload | Ảnh editor; màu sau reload khớp |
| BHF-UX-02 | Editor UX | Feature tắt ở Core Control: không panel, không tô, attribute đã lưu không mất | Đã có source: attribute đăng ký cả khi toggle tắt | Không đổi chỗ đăng ký attribute | Tắt feature, mở bài viết cũ có màu hover, bật lại | Màu còn trong attribute |
| BHF-TECH-01 | Technical | Không attribute mới. Markup đã lưu không cần migration | Ba attribute string default `''` | Giữ `attributes.ts` | Diff attribute và một nút đã lưu trước khi có fill | Markup cũ vẫn render |
| BHF-TECH-02 | Technical | `:hover` của link không đặt `background` bằng `--skvn-btn-hover-bg`. Theme `!important` không làm cả nút nhảy màu trước lớp tô | Rule hiện tại đặt background hover `!important` trên link | Nền hover chuyển sang `::before`. Link khóa nền nghỉ `--skvn-btn-rest-bg` khi đọc được màu core | DevTools, preset theme có `background !important` trên `:hover` | Computed background của link khác hover bg; `::before` mang hover bg |
| BHF-TECH-03 | Technical | `core/button` trong Hero/Step có marker: một owner hover. Preset `#4cd964` chỉ còn khi chưa có marker | DP-18 / AP-16. 089/090 sửa cascade, chưa phải fill | Fill nằm trong cùng rule marker, không thêm `:hover` ở CSS block | Nút `skvn-cta` có Hover Colors và nút preset không màu hover | Nút có marker dâng theo màu Inspector. Nút không marker giữ preset |
| BHF-TECH-04 | Technical | CSS fill đi cùng plugin, handle riêng, chỉ khi nút hover render. Sanitize biến tại render | Handle `skvn-marine-core-button-hover` đã enqueue có điều kiện | Thêm rule vào cùng handle và editor CSS. Sanitize `--skvn-btn-rest-bg` | Feature tắt: không enqueue. Giá trị nền lạ bị bỏ | Test `core-control-button-hover.test.mjs` cộng assert mới. Xem CSS đã enqueue |

## 9. File được sửa khi start

- `wp-content/plugins/skvn-marine-blocks/modules/core-control/features/button-hover.php`
- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/style.css`
- `wp-content/plugins/skvn-marine-blocks/src/core-controls/button-hover/index.tsx` — chỉ nếu editor cần ghi `--skvn-btn-rest-bg` từ attribute màu core
- `tests/core-control-button-hover.test.mjs`
- `docs/decisions/core-control-core-button-hover.md`
- Runbook mới dưới `docs/testing/` lúc mở task

Không sửa `themes/generatepress/`. Không đưa CSS fill vào theme `style.css`. Không đổi namespace.

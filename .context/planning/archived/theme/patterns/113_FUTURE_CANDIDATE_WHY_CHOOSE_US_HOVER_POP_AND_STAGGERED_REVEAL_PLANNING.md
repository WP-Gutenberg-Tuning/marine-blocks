# Why Choose Us — hover pop/zoom + scroll reveal stagger

**Status:** SOURCE ĐÃ VIẾT 2026-12-03 (human: "Làm luôn hiện tại, không cần semver"). Acceptance chưa kiểm trên trang. Không bump metadata, không chuyển mốc.
**Deviation so với draft:** không dùng `data-skvn-reveal` (attribute tự do sẽ bị editor gỡ khi re-save — A5.2) mà dùng **class `skvn-reveal`** (core/group giữ className qua save). `animations.js` được sửa **1 dòng**: selector mở rộng thành `'[data-skvn-reveal], .skvn-reveal'` — hook generic theo class, không hardcode pattern. Cả ba file đã sửa trong mục 3. `animation-fill-mode: backwards` (không `forwards`) để animation kết thúc không che hover transform.
**Recorded:** 2026-12-03. Human: artifact tham khảo có hover shadow; yêu cầu thêm (a) hover zoom + pop cả thẻ, (b) xuất hiện khi cuộn tới từng thẻ một, fade + trồi lên.
**Current giữ:** V1 / 1.4.0 — Marine Blocks Migration. Scope này không thuộc acceptance 1.4.0, không tự chuyển mốc.
**Nối:** artifact `.local/test-artifacts/Vipafood/vipafood thuần tailwind.html` (line 192–236); pattern `patterns/why-choose-us.php`; runbook test sẽ tạo `docs/testing/why-choose-us-hover-reveal.md`.

## Đã đọc

CONVENTION: Chỉ mục đọc + 0.1–0.5; hàng "CSS frontend, responsive" (A1, A2, A3). `docs/standards/css-layout-safety-contract.md`. `docs/standards/block-ui-editor-ux-technical-review-contract.md` (ba nhóm). Module `THEME_SKVN_MARINE.md` (animation runtime là responsibility theme). `assets/js/animations.js` toàn bộ. GLOBAL + MILESTONES + TENSIONS_OPEN (không tension HIGH liên quan).

## 1. Hiện trạng

Pattern `skvn-marine/why-choose-us` render 4 card `core/group.skvn-why-card` bên trong `.skvn-why-grid` (grid 4/2/1 cột tại line 1978–2039 + 2695 + 2707 `style.css`).

- Card: nền trắng đặc, border, radius, **shadow tĩnh**, padding. Không có `:hover`, không có `transition`.
- Artifact tham khảo: card có `hover:shadow-xl transition-all duration-300` (chỉ shadow, không zoom).
- Runtime reveal đã có sẵn nhưng **chưa được dùng**: `assets/js/animations.js` observe `[data-skvn-reveal]` → thêm `is-skvn-revealed`, threshold 0.16, guard `prefers-reduced-motion` (early-return + class `skvn-reduced-motion` trên `<html>`); khi JS chạy được thì thêm `skvn-motion-ready`. Script đã enqueue (`inc/enqueue.php` line 35, handle `skvn-marine-animations`).
- **Chưa có CSS nào** cho `[data-skvn-reveal]` / `is-skvn-revealed` trong `style.css`, và chưa có pattern nào đặt attribute này.

## 2. Đã chốt (đề xuất, chờ human xác nhận thông số)

### 2.1 Hover — shadow + zoom + pop

| Việc | Quyết định |
|---|---|
| Selector | `.skvn-why-card:hover` trong `@media (prefers-reduced-motion: no-preference)` |
| Transform | `translateY(-6px) scale(1.02)` — "pop lên" + zoom nhẹ |
| Shadow | `var(--skvn-shadow-card-hover)` (token đã có, dùng bởi `.skvn-card--testimonial`) |
| Transition | `transform 200ms ease, box-shadow 200ms ease` đặt trên `.skvn-why-card` (chỉ trong media query no-preference) |
| Editor | Không áp trong `.editor-styles-wrapper` — hover pop chỉ là frontend behavior |

### 2.2 Scroll reveal — fade + trồi lên từng thẻ một

| Việc | Quyết định |
|---|---|
| Attribute | `data-skvn-reveal` thêm vào từng `core/group` card trong `patterns/why-choose-us.php` (4 card) |
| Cơ chế | Dùng **animation**, không dùng transition — tránh xung đột transition-delay với hover (hover cũng đổi transform) |
| Keyframes | `@keyframes skvn-reveal-up`: `opacity 0 → 1`, `translateY(24px) → 0`, duration ~500ms, easing `cubic-bezier(.2,.7,.2,1)` |
| Trigger | `.skvn-motion-ready .skvn-why-grid .skvn-why-card.is-skvn-revealed { animation: ... both; }` |
| Stagger | `animation-delay` theo vị trí: thẻ 1 = 0ms, thẻ 2 = 100ms, thẻ 3 = 200ms, thẻ 4 = 300ms (`:nth-child` trên grid children frontend) |
| Chống ẩn nội dung | Trạng thái ẩn ban đầu (`opacity: 0`) **chỉ** đặt trong scope `.skvn-motion-ready` (JS đã chạy mới ẩn). Không JS → không ẩn. Không dùng `html:not(.js)` fallback nào khác |
| Reduced motion | `prefers-reduced-motion: reduce`: không ẩn, không animation — reveal chỉ là rule trong media query `no-preference` (JS đã early-return nên class `is-skvn-revealed` không bao giờ được thêm, CSS mặc định hiển thị) |
| Editor | Scope frontend: mọi rule reveal bọc ngoài `.editor-styles-wrapper` (dùng selector không match editor, ví dụ `.skvn-motion-ready` — class chỉ tồn tại trên frontend `<html>`). Editor luôn thấy 4 card đầy đủ |
| Font render shift | Chỉ transform/opacity — không đụng layout, không đụng chiều rộng |

### 2.3 Khác biệt so với artifact — không làm trong scope này

- Nền gradient mint `from-accent/30 to-white` của artifact: **giữ nguyên nền trắng đặc** hiện tại. Nếu human muốn đồng bộ nền gradient là scope riêng (đụng token + cả trạng thái không hover).
- Icon Font Awesome → SVG theme: giữ nguyên SVG hiện có.

## 3. Files allowed to change

- `wp-content/themes/skvn-marine/patterns/why-choose-us.php` — thêm `data-skvn-reveal` vào 4 group card (markup comment + div)
- `wp-content/themes/skvn-marine/style.css` — hover rules + reveal keyframes/rules (chèn cạnh block `.skvn-why-*` hiện tại, line ~1978–2039)
- `docs/testing/why-choose-us-hover-reveal.md` — runbook onsite (tạo mới)

## 4. Files forbidden to change

- `themes/generatepress/**`
- `assets/js/animations.js` — runtime chia sẻ đã đủ cho nhu cầu này, không sửa
- Plugin `marine-blocks/**`
- Responsive grid (4/2/1 cột), token, `theme.json`

## 5. Rủi ro / lưu ý kỹ thuật

1. **FOUC reveal**: trạng thái ẩn phụ thuộc `.skvn-motion-ready` do JS thêm ở đầu file animations.js — chạy trước DOMContentLoaded, rủi ro flash thấp. Đã có early-return reduced-motion nên người dùng reduced-motion không bao giờ mất nội dung.
2. **Hover trong lúc reveal**: animation `both` giữ trạng thái cuối; sau khi animation kết thúc transform quay về rule thường, hover transition hoạt động bình thường. Delay stagger nằm trên `animation-delay`, không nằm trên `transition-delay` — hover không bị trễ.
3. **Pattern đã chèn vào trang có sẵn** (vipafood /home): nội dung đã lưu không tự nhận `data-skvn-reveal` mới — reveal chỉ áp dụng khi chèn lại pattern hoặc thêm attribute thủ công. Ghi rõ trong runbook; không auto-migrate nội dung đã lưu.
4. Specificity hover: `.skvn-why-card` là `.wp-block-group`; rule mới không cần `!important`, không đụng layout width (an toàn theo css-layout-safety-contract — không viewport unit, không overflow, không margin âm).

## 6. Ngoài phạm vi

- Nền gradient card, đổi icon, đổi copy, đổi grid.
- Tỏng quát hoá reveal thành API cho pattern khác (chỉ dùng lại runtime sẵn có; nếu sau này nhiều pattern cần, làm scope riêng).
- Editor controls bật/tắt reveal per-card.

## 7. Acceptance

Trạng thái: toàn bộ **Chưa làm**. Đánh giá theo ba nhóm (Block UI / Editor UX / Technical).

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Cách kiểm | Evidence |
|---|---|---|---|---|---|
| WHY-HV-01 | Block UI | Hover card: shadow đậm hơn + thẻ nhích lên + phóng nhẹ (`translateY(-6px) scale(1.02)`), mượt ~200ms | Chưa có hover | Frontend: hover từng card, quan sát + DevTools computed transform/box-shadow | Screenshot/Recording |
| WHY-HV-02 | Block UI | Di chuột ra: card trở về trạng thái gốc mượt, không nhảy | Chưa có | Hover rồi rời chuột | Recording |
| WHY-HV-03 | Block UI | Reduced motion: hover không animate transform (shadow có thể đổi tức thì) | Chưa có | OS bật reduce → hover | Recording |
| WHY-RV-01 | Block UI | Cuộn tới section: 4 card lần lượt fade + trồi lên, thẻ sau trễ hơn thẻ trước ~100ms | Chưa có | Load trang, cuộn từ trên xuống | Recording |
| WHY-RV-02 | Block UI | Card đã revealed giữ trạng thái cuối, không nhấp nháy lại khi cuộn lên xuống | Chưa có (runtime `unobserve` sau reveal) | Cuộn lên xuống nhiều lần | Recording |
| WHY-RV-03 | Block UI | Reduced motion / JS tắt: 4 card hiển thị đầy đủ ngay, không ẩn | Chưa có | Bật reduce hoặc disable JS rồi tải trang | Screenshot |
| WHY-ED-01 | Editor UX | Editor: 4 card luôn hiển thị đầy đủ, không opacity 0, hover không pop | Chưa làm | Mở editor có pattern | Screenshot |
| WHY-TE-01 | Technical | Không đụng layout width/grid; không viewport unit/overflow mới; chỉ transform/opacity/box-shadow | — | Diff `style.css` + geometry check theo css-layout-safety-contract | Diff |
| WHY-TE-02 | Technical | `php -l` pattern pass; markup block comment + div khớp nhau | — | php -l | Output |
| WHY-TE-03 | Technical | Nội dung đã lưu trang cũ (không có attribute) vẫn render bình thường, không vỡ | — | Mở trang hiện có dùng pattern | Screenshot |

## 8. Mở — chờ human quyết trước khi implement

1. **SemVer / milestone nào chứa scope này** (patch theme 1.4.x? gộp current 1.4.0 hay Future Candidate riêng?).
2. Thông số hover đề xuất `translateY(-6px) scale(1.02)` + 200ms — chốt hay đổi số.
3. Stagger 100ms/thẻ — chốt hay đổi.
4. Có đồng bộ nền gradient mint từ artifact không (mình khuyến nghị KHÔNG trong scope này).

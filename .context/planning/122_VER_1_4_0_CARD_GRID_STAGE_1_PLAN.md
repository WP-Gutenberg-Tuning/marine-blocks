# Plan — Marine Blocks Card Grid Stage 1: Surface + Hover

Ngày: 2026-12-25
Phạm vi: Stage 1 only.
Milestone: current milestone (1.4.0).
Spec nguồn: `docs/ideations/cards/marine-blocks-card-grid-stage-1-code-spec-2026-12-25.md`
Plan Stage 2: `123_VER_1_4_1_CARD_GRID_STAGE_2_PLAN.md`

## 1. Mục tiêu

Stage 1 chỉ làm:

- Thêm `surfacePreset: light | dark` ở Card Grid.
- Thêm `hoverPreset: none | lift-border` ở Card Grid.
- Đóng gói visual rules dùng chung cho surface, hover, focus, touch, reduced motion, contrast, legacy safety.

Không làm trong Stage 1: parent variant, auto-index, eyebrow, whole-card link, entrance/stagger, card-count controller, responsive profile, arrow/image choreography, `tabletColumns`, Proof Strip variation.

## 2. Files cần sửa

| File | Mục đích |
|---|---|
| `wp-content/plugins/marine-blocks/src/card-grid/block.json` | Thêm `surfacePreset`, `hoverPreset` |
| `wp-content/plugins/marine-blocks/src/card-grid/edit.tsx` | Thêm Inspector controls, normalize unknown values, áp class lên editor wrapper |
| `wp-content/plugins/marine-blocks/src/card-grid/save.tsx` | Render class contract giống editor |
| `wp-content/plugins/marine-blocks/assets/css/card-chrome.css` | Thêm surface tokens, card base, hover/focus/reduced-motion |
| `docs/testing/card-grid-stage-1.md` (mới) | Runbook onsite/evidence cho Stage 1 |

Không sửa trong Stage 1:

- `src/card/block.json`
- `src/card/edit.tsx`
- `src/card/save.tsx`
- PHP registration nếu handles hiện tại đã gắn đúng
- Namespace/text domain/plugin identity
- Milestone metadata / versioning

## 3. Data model / backward compatibility

Thêm vào `src/card-grid/block.json`:

```json
"surfacePreset": {
  "type": "string",
  "enum": ["light", "dark"]
},
"hoverPreset": {
  "type": "string",
  "enum": ["none", "lift-border"],
  "default": "none"
}
```

Legacy-safe behavior:

- `surfacePreset` không default. Absent = legacy presentation, không tự thành Light.
- `hoverPreset` default `none`. Absent hoặc `none` = không thêm hover mới.
- Unknown values normalize về absent/`none`; không render class lạ.
- Không thêm background/gradient/color attributes.
- Không inline style cho surface/hover.
- Card data model và saved Card markup không đổi.
- Nếu save output của legacy grid/card thay đổi ngoài class opt-in, phải thêm deprecated/migrate/fixtures trước.

## 4. Inspector UI

Trong Card Grid Inspector, mở rộng panel Card style hiện có:

```text
Surface
  [ Default ] [ Light ] [ Dark ]

Hover
  [ None ] [ Lift & Border ]
```

UI rules:

- Surface/Hover chọn ở Grid, không chọn từng Card.
- Không color picker, gradient picker, duration/delay/easing, intensity slider.
- Labels: `Default`, `Light`, `Dark`, `None`, `Lift + border`.
- `Default` (Surface) = không ghi `surfacePreset` attribute, giữ presentation legacy.
- Help text ngắn: Default giữ chrome baseline; Light trên nền sáng; Dark trên section tối; Lift + border chỉ chạy pointer thật và tôn trọng reduced motion.

## 5. Class contract

Saved markup chỉ thêm class khi opt-in:

```html
<div class="skvn-card-grid skvn-card-grid--4 skvn-card-grid--surface-light skvn-card-grid--hover-lift-border">…</div>
```

Dark:

```html
<div class="skvn-card-grid skvn-card-grid--4 skvn-card-grid--surface-dark skvn-card-grid--hover-lift-border">…</div>
```

Legacy/no opt-in:

```html
<div class="skvn-card-grid skvn-card-grid--4">…</div>
```

Giữ current CSS class identity `.skvn-card-grid` / `.skvn-card`. Không tạo `.marine-card*` prefix mới trong Stage 1.

## 6. CSS approach

Thêm trong `assets/css/card-chrome.css`:

- Light/Dark token blocks trên Grid: background, border, border-hover, index/eyebrow/heading/body colors, shadow, shadow-hover.
- Card base trong surface preset: background, border, radius, padding, body color, heading/paragraph colors.
- Hover rule pure CSS, không `transition: all`.
- `@media (hover: hover) and (pointer: fine)` cho hover.
- `:focus-within` cho cùng trạng thái như hover khi Card chứa link/CTA; không tạo trạng thái nổi vô nghĩa trên Card không link.
- `@media (prefers-reduced-motion: reduce)` bỏ transform/transition.
- Responsive padding theo viewport nếu source hiện tại chưa có; không thêm responsive profile.

Token note:

- `#eab308` trong Stage 1 spec là giá trị tạm; trước implementation cần inventory actual token/fallback rồi mới đóng băng.
- Gradient là token trong preset Light/Dark, không là editor setting.

## 7. Motion precedence

Nếu Grid `hoverPreset: lift-border`, Grid là owner duy nhất của transform/border/shadow hover cho Card trong grid đó.

Implementation cần chốt một cơ chế rõ trước code:

- CSS specificity/order, hoặc
- Class gate trên Grid để vô hiệu legacy hover transform trong phạm vi Grid hover.

Legacy Card `motionPreset: hover-lift` không được cộng dồn transform với Grid hover. Entrance motion legacy không đổi semantics.

## 8. Implementation order

1. Inventory actual surface/accent tokens và R4/class migration status.
2. Chốt hover precedence mechanism cụ thể.
3. Thêm `block.json` attributes + normalize/edit/save.
4. Thêm CSS tokens/rules vào card-chrome.
5. Tạo runbook `docs/testing/card-grid-stage-1.md`.
6. Build + PHP lint theo workflow hiện tại.
7. Onsite verification theo runbook.

## 9. Verification / acceptance

Runbook cần ghi exact setup, steps, expected, pass/fail, evidence.

Minimum acceptance:

| ID | Kiểm tra | Evidence |
|---|---|---|
| S1-UI-01 | Light cards giữ hierarchy/contrast trên nền sáng | Desktop/tablet/mobile screenshots |
| S1-UI-02 | Dark cards giữ hierarchy/contrast trên section tối | Desktop/tablet/mobile screenshots |
| S1-UI-03 | Hover từng Card chỉ Card đó lift -6px, border/shadow đổi, không layout shift | Pointer test + geometry |
| S1-UI-04 | Keyboard focus vào CTA/link cho cùng trạng thái như hover, focus ring rõ | Keyboard test |
| S1-UI-05 | Touch/mobile không cần hover, tap đi thẳng | Mobile/touch test |
| S1-UI-06 | Reduced-motion bỏ translate | Reduced-motion evidence |
| S1-UX-01 | Inspector chỉ có Surface Light/Dark + Hover None/Lift + border; không color/gradient | Editor screenshots |
| S1-UX-02 | Editor rest state khớp frontend surface/spacing/typography | Editor/frontend comparison |
| S1-TECH-01 | Legacy grid/card không opt-in không đổi output/presentation | Fixtures before/after |
| S1-TECH-02 | Unknown surface/hover values normalize an toàn | Fixture markup |
| S1-TECH-03 | CSS tải đúng frontend/editor, current/legacy blocks; trang không dùng không phát sinh asset mới | Network/handles evidence |
| S1-TECH-04 | Grid hover và legacy card hover không cộng dồn transform | Fixture có legacy motion |

## 10. Out of scope cho Stage 1

- Stage 2 feature list: Editorial variant, eyebrow, auto-index, `tabletColumns`, Proof Strip variation, CTA pin đáy.
- Thay Proof Strip Tailwind trên Minh Hai Home.
- CSS class rename sang `.marine-card*`.
- Adoption của block suite ngoài.
- Milestone/SemVer assignment.
- Đánh PASS baseline 1.4.2 từ implementation mới.

## Addendum 2026-12-25 — Decisions applied after evaluation

Các quyết định dưới đây được áp thẳng vào plan theo mặc định bảo thủ. Human chỉ cần phản đối nếu muốn đổi; không còn để implementation tự đoán.

### D1. Surface Inspector có Default

Inspector Surface có ba trạng thái UI: `Default`, `Light`, `Dark`.

- `Default` không phải enum saved mới; chọn Default thì xóa `surfacePreset` attribute.
- `Light` ghi `surfacePreset: "light"`.
- `Dark` ghi `surfacePreset: "dark"`.
- Grid cũ absent attribute hiển thị `Default` trong Inspector.

### D2. Hover owner scope thống nhất

Grid `hoverPreset: lift-border` áp cho direct Card children trong Grid đã opt-in. Legacy Card `motionPreset: hover-lift` bị gate trong phạm vi Grid hover; không cộng dồn transform. Stage 2 Editorial Card cũng theo rule này.

### D3. Surface selector scope Stage 1

Stage 1 surface chỉ đổi card chrome và token variables. Không ép màu mọi `h3`/`p` trong Card bằng selector rộng. Typography color của Editorial hierarchy thuộc Stage 2 selector hẹp.

### D4. Token map là gate trước visual PASS

Trước implementation visual acceptance phải có token map thật cho background, border, border-hover, index, eyebrow, heading, body, shadow, shadow-hover ở Light/Dark và fallback không theme. `#eab308` chỉ là giá trị tạm, không đóng băng.

### D5. Core color supports precedence

Nếu Card/Grid đã có core background/text color do editor đặt, Stage 1 không tự ghi đè bằng inline style. Surface preset là chrome/token layer; xung đột core supports phải có fixture và expected behavior trong runbook.

### D6. Whole-card link không thuộc Stage 1

Whole-card link mặc định tắt và không implement trong Stage 1. Stage 2 dùng mô hình Grid policy + Card destination.

### D7. Coding convention review — đã duyệt và áp

- **D7.1 A3 specificity:** chọn phương án B — Grid hover transform chỉ áp cho Card không có `data-skvn-motion="hover-lift"`. Legacy Card giữ transform cũ, Grid vẫn thêm border/shadow; không cộng dồn transform. Không sửa `motion.css`.
- **D7.2 A5.2 default:** `surfacePreset` có `default: ""`; `''`/absent đều map về absent. `Default` UI = không ghi attribute (xóa `surfacePreset`).
- **D7.3 A5.3 group:** panel `Style` chuyển vào `<InspectorControls group="styles">`; panel `Layout` giữ nhóm mặc định.
- **D7.4 A5.11 attribute:** `surfacePreset` được ghi nhận là attribute có default rỗng; cần fixture missing/undefined/unknown trong runbook Stage 1.

## Implementation log 2026-12-25

- `src/card-grid/block.json`: thêm `surfacePreset` (`default: ""`) và `hoverPreset` (`default: "none"`).
- `src/card-grid/edit.tsx` + `save.tsx`: normalize unknown values; Surface UI có `Default | Light | Dark`; `Default` xóa `surfacePreset` attribute, `''`/absent hiển thị `Default`.
- `src/card-grid/edit.tsx`: tách panel `Style` sang `<InspectorControls group="styles">` (D7.3).
- `assets/css/card-chrome.css`: surface tokens Light/Dark, card chrome (background/border/radius/shadow/padding), hover `lift-border`, focus-within, reduced-motion, responsive padding.
- Áp dụng D3: không ép `color`/`h3`/`p` bằng selector rộng trong Stage 1; token `--skvn-card-heading/body` giữ lại cho Stage 2 nhưng chưa apply.
- Áp dụng D7.1 (A3): dùng `:where()` để hạ specificity về trần 1 class + 1 pseudo; grid transform chỉ áp Card không có `data-skvn-motion="hover-lift"`, legacy Card giữ transform cũ, không cộng dồn.
- Fallback `border-color` hover khi không chọn Surface: `var(--skvn-card-border-hover, var(--skvn-color-blue-700, #0369a1))`.
- Runbook: `docs/testing/card-grid-stage-1.md`.
- Chưa chạy `npm run build`/`php -l`; human chạy lệnh build theo workflow. Acceptance Stage 1 vẫn Chưa làm cho tới khi onsite evidence thu thập.

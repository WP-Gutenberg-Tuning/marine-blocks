# Plan — Marine Blocks Card Grid Stage 2: Editorial + Proof Strip

Ngày: 2026-12-25
Phạm vi: Stage 2 after Stage 1 stable.
Milestone: 1.4.1 (scope addition to the already agreed next milestone).
Nguồn: proposal + rebuttal + reconciliation + research + Stage 1 spec trong `docs/ideations/cards/`
Plan Stage 1: `122_VER_1_4_0_CARD_GRID_STAGE_1_PLAN.md`

## 1. Mục tiêu

Stage 2 thêm Editorial Proof Card pattern trên nền Stage 1:

- Card variant `editorial`.
- Eyebrow plain-text sửa tại canvas.
- Auto-index decorative bằng CSS counters.
- `tabletColumns` default 2.
- `Proof strip` variation 4/2/1.
- Equal heights + CTA pin đáy.

Không làm trong Stage 2: parent variant, whole-card/stretched link, entrance/stagger, responsive profile, card-count controller, icon/image/badge/meta slots, CSS rename mới.

## 2. Files dự kiến cần sửa

| File | Mục đích |
|---|---|
| `src/card/block.json` | Thêm `variant: editorial`, `eyebrow`, `showIndex`, `indexLabel` |
| `src/card/edit.tsx` | Editorial canvas fields, index manual/visibility logic |
| `src/card/save.tsx` | Editorial markup + index/eyebrow + attributes |
| `src/card-grid/block.json` | Thêm `tabletColumns`, `autoIndex` |
| `src/card-grid/edit.tsx` | Thêm Tablet columns, Auto index controls |
| `src/card-grid/save.tsx` | Thêm class/attr output tương ứng |
| `assets/css/card-chrome.css` | Editorial style, index CSS counter, eyebrow, equal heights, CTA pin |
| `src/index.ts` hoặc variation registration nếu cần | Đăng ký `Proof strip` variation |
| `docs/testing/card-grid-stage-2.md` (mới) | Runbook Stage 2 |

Không sửa `themes/generatepress/**`, không đổi plugin identity, không tự gán milestone.

## 3. Data model / legacy safety

### 3.1 Card Grid

Thêm:

```json
"tabletColumns": { "type": "number", "default": 2 },
"autoIndex": { "type": "boolean", "default": false }
```

Behavior:

- `tabletColumns: 2` mô hình hóa behavior hiện có ở 1024px.
- `autoIndex: false` mặc định; Proof Strip đặt explicit `true`.
- Không thêm `indexStart`/`indexFormat` controls trong MVP; Editorial style dùng two-digit.
- Không thêm parent `variant`/`cardVariant`.

### 3.2 Card

Giữ các attributes hiện có. Thêm:

| Attribute | Đề xuất | Behavior |
|---|---|---|
| `variant` | Thêm option `editorial` | Opt-in qua variation hoặc Card Variant control |
| `eyebrow` | Plain-text optional | Empty → không in element; sửa tại canvas |
| `showIndex` | Boolean, absent-safe | Explicit false để tắt; absent theo variant/editorial resolver |
| `indexLabel` | Optional manual literal | Không migrate `stepNumber`; manual không ảnh hưởng số sau |

Không thêm `indexStyle`, `surface`, `padding`, `accent`, `linkUrl`, `linkTarget`, `linkAriaLabel` trong Stage 2.

`stepNumber` không rename trong Stage 2. Nếu cần `indexLabel` cho manual label, nó là field Editorial mới, không buộc legacy process-step migrate.

## 4. Content model / InnerBlocks

- Editorial template mặc định: Heading H3 + Paragraph.
- Không đặt placeholder Buttons mặc định để tránh nút rỗng/affordance giả; editor tự thêm `core/buttons` khi có CTA thật.
- Không Image mặc định trong Proof Strip.
- Eyebrow sửa tại canvas bằng plain-text control, không RichText.
- Heading/body/buttons vẫn là InnerBlocks, không chuyển thành field model kiểu Info Box.

## 5. Auto-index contract

Auto-index là derived data, không lưu `01`, `02` vào từng Card. MVP dùng CSS counters ở Grid, chỉ direct Card children được đếm; marker `aria-hidden`.

Resolution table:

| Variant | Grid `autoIndex` | Card `showIndex` | Card `indexLabel` | Kết quả |
|---|---|---|---|---|
| `editorial` | `true` | absent/`true` | rỗng/absent | CSS counter theo DOM position |
| `editorial` | `true` | `false` | rỗng/absent | ẩn marker, vẫn chiếm sequence |
| `editorial` | true/false | absent/`true` | non-empty | manual literal |
| `editorial` | true/false | `false` | non-empty | ẩn marker; manual label giữ nhưng không hiển thị trong MVP |
| `editorial` | `false` | absent/`true` | rỗng/absent | không marker |
| non-editorial | any | any | any | không editorial marker; process-step giữ behavior riêng |

Sequence rules:

- Manual label không thay đổi số các Card sau.
- Hidden label vẫn chiếm vị trí.
- Reorder/duplicate/remove tự cập nhật qua DOM; không reindex attributes.
- Two-digit format cho 01–09, 10/11 tự nhiên.
- Editor DOM khác frontend nên cần fixture trực tiếp cho cả hai, kể cả `core/group` fallback xen giữa.
- Nếu index sau này phải semantic cho screen reader, mở workstream riêng; không đổi MVP im lặng.

## 6. Proof Strip variation

- Block variation của `marine-blocks/card-grid`, title `Proof strip`.
- Bốn `marine-blocks/card` với `variant: editorial`.
- `columns: 4`, `tabletColumns: 2`, `mobileColumns: 1`.
- `equalHeights: true`.
- `autoIndex: true`.
- `hoverPreset: lift-border`.
- Surface chỉ chốt sau khi actual token/contrast map được duyệt; không dùng `#eab308` làm token mặc định.
- Placeholder dạng `Proof point`, `Short supporting statement`; không tạo MOQ/lead time/capacity/certifications/export markets/business facts.
- Native reorder/duplicate/remove; không count controller.

## 7. Equal heights / CTA pin

- Card là flex column.
- Nội dung chiếm phần cao.
- `core/buttons` hoặc vùng cuối khi có CTA pin đáy bằng `margin-top: auto`.
- Behavior cần mô tả khi Card không có Buttons hoặc có nhiều block sau Paragraph.

## 8. Token/class identity

- Dùng current `.skvn-card-grid` / `.skvn-card` classes; không tạo `.marine-card*` ad hoc.
- Token `#eab308` chưa được inventory; execution plan cần actual token map trước khi expose accent/surface controls.
- Nếu custom color control cần thiết, theo project convention: core color-gradient panel/palette/free custom values, không custom swatch-only.

## 9. Motion / interaction boundary

- Hover `lift-border` kế thừa Stage 1; Grid hover chỉ áp Editorial Card, legacy Card non-editorial giữ nguyên.
- Editorial Card không dùng legacy `motionPreset: hover-lift`.
- Entrance/stagger không làm trong Stage 2; không dùng `--card-index`.
- Whole-card link/stretched-link defer; MVP dùng core Button/CTA link nếu editor thêm.
- Card không link không giả affordance clickable.

## 10. Implementation order

1. Chốt Stage 1 verification ổn.
2. Thêm `tabletColumns` và `autoIndex` vào Grid.
3. Thêm Editorial Card attributes và canvas fields.
4. Thêm Editorial CSS: typography hierarchy, index counter, eyebrow, equal heights/CTA pin.
5. Đăng ký `Proof strip` variation.
6. Tạo fixtures current/legacy/process/pricing/image + Proof Strip thiếu optional attrs/unknown values.
7. Tạo runbook `docs/testing/card-grid-stage-2.md`.
8. Build + PHP lint theo workflow hiện tại.
9. Onsite verification theo runbook, kể cả thay Proof Strip Tailwind trên Minh Hai Home nếu human duyệt.

## 11. Verification / acceptance

Tất cả acceptance là **Chưa làm**; chỉ PASS sau runtime evidence onsite.

| ID | Nhóm | Kiểm tra | Evidence |
|---|---|---|---|
| EDI-UI-01 | Block UI | Bốn editorial cards giữ hierarchy và wrapping với title/copy dài, thiếu eyebrow/CTA, số lượng Card khác nhau | Fixtures + desktop/tablet/mobile screenshots, geometry không overflow |
| EDI-UI-02 | Block UI | Equal heights giữ flex-column contract và CTA pin đáy khi có Buttons | So sánh cùng row có/không có Buttons, nhiều block sau Paragraph |
| EDI-UI-03 | Block UI | Hover/focus/touch/reduced-motion theo unified contract; Card không link không giả clickable | Pointer + keyboard + reduced-motion evidence |
| EDI-UX-01 | Editor UX | Eyebrow plain-text, heading/body/CTA sửa đúng canvas model; Inspector chỉ govern config | Keyboard edit + save/reopen + narrow sidebar |
| EDI-UX-02 | Editor UX | Insert/reorder/duplicate/remove/hide/manual index tuân đúng sequence policy, Undo/Redo không lệch attrs | Exact steps + saved markup + preview screenshots |
| EDI-UX-03 | Editor UX | Đổi desktop/tablet/mobile columns không xóa/viết lại nội dung Card | Tree snapshot trước/sau |
| EDI-UX-04 | Editor UX | Proof Strip không tạo placeholder Button mặc định; editor có thể thêm CTA thật | Template inspection + saved content có/không có Buttons |
| EDI-TECH-01 | Technical | Current/legacy/default/process/pricing/image variants không invalid, không đổi output ngoài opt-in intent | Deprecated fixtures + validation/reopen/frontend before-after |
| EDI-TECH-02 | Technical | Static CSS tải đúng frontend/editor, current/legacy blocks; trang không dùng không phát sinh asset mới | Network/handles evidence |
| EDI-TECH-03 | Technical | Auto-index không lưu derived labels vào child attrs; CSS counters đúng direct Card policy trên frontend/editor | Serialized markup + DOM editor/frontend + reorder fixtures, kể cả `core/group` xen giữa |
| EDI-TECH-04 | Technical | Link model giữ một CTA action hợp lệ, không whole-card wrapper/nested interactive mới | DOM/keyboard/focus checks |
| EDI-TECH-05 | Technical | Grid hover chỉ áp Editorial Card; legacy non-editorial hover/entrance không đổi; Editorial không nhận hai hover owners | Selector/DOM/computed transition evidence |
| EDI-TRACE-01 | Trace | Baseline 1.4.2, Stage 1, Stage 2 có checklist/status riêng | Mapping acceptance và evidence theo workstream |

## 12. Out of scope Stage 2

- Whole-card/stretched link.
- Grid entrance/stagger và derived `--card-index`.
- Responsive profile library/auto-fit.
- Card-count controller.
- Icon/image/badge/meta slots.
- Pricing/testimonial rebuild, featured spans, orphan alignment, line clamp.
- Global style library, per-card freeform motion/spacing/colors.
- Adoption block suite ngoài.
- Đánh PASS baseline 1.4.2 từ implementation Stage 2.

## Addendum 2026-12-25 — Decisions applied after evaluation

Các quyết định dưới đây được áp thẳng vào plan theo mặc định bảo thủ. Human chỉ cần phản đối nếu muốn đổi; không còn để implementation tự đoán.

### D1. Hover owner scope thống nhất với Stage 1

Grid `hoverPreset: lift-border` áp cho direct Card children trong Grid đã opt-in. Editorial Card không dùng legacy `motionPreset: hover-lift` trong cùng Grid. Non-editorial Card trong cùng Grid cũng theo Grid hover và legacy hover bị gate.

### D2. `showIndex` schema

```json
"showIndex": { "type": "boolean" }
```

Không default trong schema. Absent = true chỉ trong Editorial resolver. `false` = ẩn marker nhưng vẫn chiếm sequence. Unknown = absent.

### D3. Eyebrow plain-text mechanism

Eyebrow dùng plain-text canvas control: paste rich text bị strip format, Enter không tạo paragraph mới, empty không in element, có accessible label rõ trong editor.

### D4. Auto-index DOM contract

Editorial Card save một marker element riêng cho index khi variant là editorial, kể cả hidden/manual, để counter/layout ổn định. Marker `aria-hidden="true"`. Auto label hiển thị bằng CSS counter; manual label hiển thị literal; hidden marker không hiển thị nhưng vẫn chiếm sequence.

### D5. `tabletColumns` class/CSS contract

`tabletColumns` render class theo giá trị đã normalize, ví dụ `skvn-card-grid--tablet-2`. CSS phải cover mọi giá trị cho phép trong Inspector. Unknown/out-of-range normalize về 2. Proof Strip dùng desktop 4, tablet 2, mobile 1.

### D6. Proof Strip surface explicit

Sau token map được chốt, Proof Strip variation đặt explicit `surfacePreset: "light"` và `hoverPreset: "lift-border"`. Dark là editor đổi Surface sau khi chèn hoặc variation riêng ở phase sau.

### D7. CTA pin selector

Chỉ `.wp-block-buttons` cuối cùng trong Editorial Card được pin đáy bằng `margin-top: auto`. Nếu có block sau Buttons, không tự pin vùng cuối.

### D8. Whole-card link Stage 2 — Grid policy, Card destination

Whole-card link được đưa vào Stage 2, mặc định tắt, không implement Stage 1.

Data model:

```text
card-grid
  wholeCardLink: boolean, default false
  └─ card
       linkUrl: string, default ""
       linkTarget: "_self" | "_blank", default "_self"
       linkLabel: string, default ""
```

Rules:

- Grid `wholeCardLink: false`: không Card nào whole-card clickable, kể cả Card đã có `linkUrl`.
- Grid `wholeCardLink: true`: Card có `linkUrl` hợp lệ thì whole-card clickable; Card không URL thì không clickable và không cursor pointer.
- Card không có toggle riêng trong Stage 2. Có URL là opt-in của Card; không URL là tắt của Card.
- Mỗi Card trỏ sang một link riêng qua `linkUrl`.
- Dùng stretched-link một anchor thật, không bọc toàn Card bằng `<a>`.
- Nếu Card có nested link/button, whole-card link không render và editor nhận warning.
- Accessible name lấy từ heading; `linkLabel` chỉ override khi heading không đủ nghĩa.
- `_blank` tự thêm `rel="noopener noreferrer"`.
- Tắt Grid policy không xóa URL đã nhập; bật lại khôi phục clickable.
- Editor click chọn Card không navigate.

Acceptance bổ sung: LINK-01 đến LINK-09 trong `marine-blocks-whole-card-link-rebuttal-2026-12-25.md`.

## Addendum 2026-12-30 — Tách A/B + implementation log (Nhóm A source)

Human quyết định 2026-12-30:
- Gate Stage 1/Align/E1/E5: **đã qua** (human xác nhận build+onsite verify ổn).
- Stage 2 tách 2 nhóm: **A** (editorial hoàn chỉnh, làm trước) / **B** (Proof Strip variation + whole-card link D8, làm sau khi A PASS onsite).
- Code Nhóm A trước; không code Nhóm B trong cùng đợt.

Nhóm A — source implemented (chưa build/onsite, acceptance vẫn Chưa làm):
- `src/card-grid/block.json`: +`tabletColumns` (number, default 2), +`autoIndex` (boolean, default false).
- `src/card-grid/edit.tsx` + `save.tsx`: normalize tablet (clamp 1..4, default 2); class `skvn-card-grid--tablet-N` + `skvn-card-grid--auto-index`; Inspector thêm Tablet columns + Auto index toggle (Layout panel). `getCardGridClassName` giữ đồng bộ edit/save.
- `src/card/block.json`: +`eyebrow` (string, default ""), +`showIndex` (boolean, no default, absent-safe per D2), +`indexLabel` (string, default ""). `variant` giữ string tự do (không ép enum) để không invalidate legacy giá trị ngoài danh sách.
- `src/card/edit.tsx`: Editorial option trong Variant; Inspector `Editorial` panel (Eyebrow plain text, Show index, Index label manual); render marker + eyebrow trong canvas trước `<InnerBlocks>`.
- `src/card/save.tsx`: render editorial marker (`aria-hidden`, class hidden khi `showIndex===false`) + eyebrow `<p>`; không inline style; motion logic giữ nguyên.
- `assets/css/card-chrome.css`: `.skvn-card__index` + `--hidden`; editorial eyebrow/heading/body dùng surface tokens (selector hẹp `.skvn-card--editorial`); auto-index CSS counter trên direct `.skvn-card.skvn-card--editorial` children (manual label suppress counter via `:not(:empty)::after`); tablet `--tablet-1..4` đặt sau fallback 1024px; CTA pin `.wp-block-buttons:last-child { margin-top:auto }` cho editorial equal-heights (frontend + editor inner-blocks path).

Nhóm B — chưa code: `src/card-grid/variations.ts` (Proof Strip), wire `src/index.ts`, whole-card link attrs + stretched link + CSS.

Runbook: `docs/testing/card-grid-stage-2.md` (Nhóm A section). Build/lint/onsite chưa chạy.

### Scope flip 2026-12-30 — `indexStyle` vào Stage 2

§3 gốc loại `indexStyle` khỏi Stage 2. Human duyệt CSS preset nhỏ (3 preset, không picker): `above` (default) / `watermark` / `inline` — plan + implementation log tại `129_VER_1_4_1_CARD_INDEX_STYLE_PRESETS_PLAN.md`. Review fix R1–R4-B, R6 (file 127) cũng đã code trong cùng đợt.

### Auto-index contract 2026-12-31

§5 auto-index được làm rõ thành contract chính thức: `docs/marine-blocks-card-grid-auto-index-contract-2026-12-31.md` — **editorial-only, direct-child-only**; non-editorial card và card trong `core/group` không được đếm và không chiếm số; giữ behavior, KHÔNG mở rộng counter sang descendant, KHÔNG gỡ `core/group` khỏi allowedBlocks trong 1.4.1; thêm Inspector warning (generic + precise grouped-editorial) — đã code trong `src/card-grid/edit.tsx`, runbook section A2b, usage guide §1.3.

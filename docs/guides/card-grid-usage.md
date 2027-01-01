# Hướng dẫn sử dụng — Marine Blocks Card Grid + Card

Ngày: 2026-12-30
Milestone: V1 / 1.4.1 (working build; các acceptance EDI-*/IDX-*/HOV-* Chưa làm — PASS chỉ theo onsite evidence)
Phạm vi: plugin `wp-content/plugins/marine-blocks/` (không phụ thuộc theme SKVN để chạy đúng khung).
Liên quan: plan 122 (Stage 1 surface/hover), 123 (Stage 2 editorial, addendum A/B), 124 (align contract), 126 (E1/E5), 127 (review), 128 (hover owner), 129 (index presets). Runbook: `docs/testing/card-grid-stage-2.md`, `docs/testing/card-grid-hover-owner-1.4.1.md`.

---

## 1. Card Grid — các thuộc tính

### 1.1 Layout

| Thuộc tính | Giá trị | Mặc định | Ghi chú |
|---|---|---|---|
| Desktop columns | 2–5 | 3 | `skvn-card-grid--N` |
| Tablet columns | 1–4 | 2 | class `--tablet-N` **chỉ khi ≠ 2** (2 = behavior legacy, không churn markup) |
| Mobile columns | 1–2 | 1 | `--mobile-N` |
| Width (toolbar) | Normal / Wide / Full | Wide khi chèn mới (variation) | Card cũ không có align = Normal |
| Density | Default (legacy) / Compact / Comfortable / Spacious | Comfortable khi chèn mới; absent = legacy | owns card padding + internal rhythm (index/eyebrow/heading/body/CTA gaps, body line-height); `gap` riêng; chọn Default để quay lại spacing cũ |
| Gap | sm / md / lg | md | 1rem / 1.5rem / 2rem |
| Inset | none / sm / md / lg | md | padding-inline của grid. Density không override Inset về CSS; Inspector chỉ disable Inset khi Density set (tránh chỉnh 2 nguồn padding cùng lúc). Chọn Density = Default để dùng lại Inset |
| Equal height cards | on/off | off | flex-column + CTA pin đáy cho editorial |

Breakpoints CSS: tablet ≤1024px, mobile ≤640px. Grid cũ (không có `--tablet-*`) giữ fallback 2 cột tablet.

Density token table (spec `docs/testing/marine-blocks-card-grid-density-spec-2026-12-31.md`): Compact 16/14px, rhythm 6/12, line-height 1.45 · Comfortable 24/18px, 8/16, 1.55 · Spacious 32/20px, 12/20, 1.65. User spacing trên inner block thắng density default; legacy grid không density giữ spacing hiện tại; CTA pin đáy giữ nguyên ở mọi density.

### 1.2 Style

| Thuộc tính | Giá trị | Mặc định | Tác dụng |
|---|---|---|---|
| Card style | default / elevated / bordered / featured | default | chrome card (shadow/border) |
| Content alignment | left / center / right / justify | left | text-align + buttons justify |
| Surface | Default / Light / Dark | Default (= legacy, không ghi attr) | token background/border/index/eyebrow/heading/body/shadow; Light = nền sáng, Dark = section tối |
| Hover | None / Lift + border | None | lift −6px + border + shadow, `@media (hover:hover) and (pointer:fine)`, tôn trọng reduced-motion, có `:focus-within` |

### 1.3 Auto index

| Thuộc tính | Giá trị | Mặc định |
|---|---|---|
| Auto index (editorial cards) | on/off | off |

- Bật → **chỉ Card editorial** trong grid hiển thị số 01, 02, 03 (CSS counter, `decimal-leading-zero`).
- Số là **derived data**: không lưu vào attribute, tự cập nhật khi reorder/duplicate/remove.
- **Contract (editorial-only, direct-child-only)** — `docs/marine-blocks-card-grid-auto-index-contract-2026-12-31.md`: chỉ direct editorial card children được đếm. Card non-editorial **không chiếm số**; editorial card bọc trong `core/group` không được đánh số và không chiếm số. Trộn grid → [thường, editorial, editorial] = editorial cards nhận 01, 02 (sequence của editorial, không phải vị trí grid).
- **Inspector warning** hiện khi auto-index bật và grid có direct non-editorial card hoặc `core/group` (copy chính xác theo contract, 2 mức: generic và grouped-editorial).
- Manual label trên card (xem 2.3) không làm lệch số card sau; hidden marker vẫn chiếm sequence.

### 1.4 Align + variations

- `supports.align = [wide, full]`; variation chèn mới: `Card Grid` (Wide, default) và `Card Grid (Narrow)` (Normal).
- Wide: `max-width: var(--wp--style--global--wide-size, --skvn-wide-width)`. Full: reset GP bleed trong plugin CSS (specificity ≥ (0,3,1)) — zip plugin đứng độc lập không theme.
- Legacy grid absent align giữ Normal.

## 2. Card — các thuộc tính

### 2.1 Variant

`default` / `featured` / `process-step` / `pricing` / `editorial` (SelectControl, panel Style). Class `skvn-card--{variant}` khi ≠ default.

- **process-step**: step number watermark góc (4.5rem, mờ), `Content` panel có Step number.
- **editorial**: card chữ cho proof point — xem 2.2–2.4.

### 2.2 Editorial — eyebrow

- Sửa **tại canvas** bằng PlainText (placeholder "Eyebrow"); paste rich text bị strip, Enter không tạo dòng mới.
- Empty → không render element trong markup đã lưu.
- Màu theo token `--skvn-card-eyebrow` (theo Surface Light/Dark).

### 2.3 Editorial — index

| Thuộc tính | Giá trị | Mặc định | Tác dụng |
|---|---|---|---|
| Show index | on/off | on (absent = on) | off = ẩn marker, vẫn giữ slot sequence |
| Index label | text | rỗng | manual literal (vd "A"); rỗng → dùng auto counter khi grid bật |
| Index style | Above heading / Watermark corner / Inline with eyebrow | Above heading | preset vị trí/hình thức; class chỉ khi ≠ default |

3 preset (duyệt theo plan 129):

- **Above heading** (default): số 2.25rem/900 trên eyebrow + heading.
- **Watermark corner**: số 4.5rem mờ (opacity 0.12) góc phải-trên, nằm sau nội dung (z-index pattern process-step); mobile ≤640px thu 3.25rem.
- **Inline with eyebrow**: số 0.8125rem cùng dòng eyebrow; eyebrow trống → số một dòng trên heading.

Màu index luôn theo token `--skvn-card-index` (không có picker — preset chỉ đổi vị trí/hình thức). Marker luôn `aria-hidden="true"`; `Show index = off` thắng mọi preset.

**Heading scale (plugin-owned scoped exception)** — `docs/ideations/marine-blocks-card-grid-token-map-heading-scale-handoff-2026-12-31.md`: heading trong editorial card có size/line-height plugin-owned (`--skvn-card-heading-size` 1.125rem/1.25; mobile 1.0625rem/1.3); global H3 vẫn theme-owned; user typography trên heading block thắng (no `!important`).

**Token map chưa duyệt:** các fallback hex của surface Light/Dark là giá trị tạm — Light/Dark chưa phải brand contract cho đến khi review trên trang thật (desktop/tablet/mobile, rest/hover/focus/reduced-motion, contrast index/eyebrow/heading/body). Chưa mở picker/preset mới dựa trên palette chưa duyệt.

### 2.4 Editorial — template + equal heights

- Template editorial mới chèn: Heading H3 + Paragraph (không image, không buttons placeholder — plan 123 §4; vẫn add thủ công được).
- Grid `Equal height cards` + Card editorial có Buttons cuối → CTA pin đáy (`margin-top:auto`, chỉ khi Buttons là phần tử cuối).

### 2.5 Motion

| Thuộc tính | Giá trị | Mặc định |
|---|---|---|
| Motion preset | None / Fade up / Fade in / Hover lift | None |
| Trigger | On scroll / Always (entrance) | On scroll |
| Devices | Desktop / Tablet / Mobile (toggles) | Desktop+tablet bật, mobile tắt |

- **Hover owner rule (plan 128, Option C)**: Grid `lift-border` bật → Grid owns toàn bộ hover (lift −6px, border, shadow, transition 220ms) cho mọi card trong grid; Card hover-lift bị ignore. Grid `none` hoặc ngoài grid → Card hover-lift owns (−0.35rem, 200ms) bằng **pure CSS theo attribute** — preview editor ≡ frontend, không cần view script.
- Devices là viewport-based (desktop ≥1024, tablet 768–1023, mobile ≤767) — pure CSS media query, không UA detection.
- Inspector: khi card nằm trong grid `lift-border`, option "Hover lift" disabled + help text (mọi variant).
- Entrance (fade-up/in) vẫn qua view script (`marine-blocks-motion-view`); reduced-motion tắt cả entrance lẫn hover transform.

## 3. Editor behavior

- Grid dùng `useInnerBlocksProps` → card là direct child của grid trong canvas (fix E1) — layout canvas khớp frontend.
- `card-chrome.css` load cả editor + frontend và là **nguồn style duy nhất** của card/card-grid block (one-owner dedup, plan 131): theme không còn rule duplicate, handle **không có dependency** vào theme stylesheet — plugin-only/theme-inactive/editor đều load standalone. Editor preview hover/surface/index preset khớp frontend.
- Toolbar width (Normal/Wide/Full) cập nhật canvas ngay; Inspector Summary tách width khỏi cards-per-row.

## 4. Trạng thái nghiệm thu

| Nhóm | Trạng thái |
|---|---|
| S1-* (surface/hover Stage 1), AC-* (align), FX-* (E1/E5) | PASS theo human (gate 2026-12-30) |
| EDI-* (editorial, eyebrow, auto-index, tablet, CTA pin) | Chưa làm — runbook stage-2 |
| IDX-01..09 (index presets) | Chưa làm — runbook stage-2 §A6 |
| HOV-01..10 (hover owner) | Chưa làm — runbook hover-owner |
| Nhóm B: Proof Strip variation, whole-card link (D8/LINK-*) | Chưa code — sau khi Nhóm A PASS |

## 5. Ràng buộc đã chốt (tóm tắt)

- Màu surface/index/eyebrow/heading/body theo token; token map chưa duyệt → không mở picker.
- Editorial body color áp cho mọi `<p>` trong card **trừ** eyebrow (exempt qua specificity) — core paragraph frontend không mang class block, nên không narrow được theo `.wp-block-paragraph` (contract đã khai báo, audit 2026-12-31 mục E).
- Không reindex số khi reorder (derived data); không `indexStyle` picker (chỉ 3 preset).
- Whole-card link: Grid policy + Card destination, mặc định tắt, stretched-link một anchor thật (Nhóm B).
- Legacy absent-safe: attribute mặc định không tự thêm class/markup mới khi re-save.

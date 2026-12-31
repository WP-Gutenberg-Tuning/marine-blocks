# Plan — Card Grid Editor UI Fix (E1 + E5)

Ngày: 2026-12-25
Loại: Implementation (code).
Milestone: 1.4.0 (scope addition).
Nguồn: `docs/ideations/cards/marine-blocks-card-grid-diagnose-125-result-2026-12-25.md`.
Liên quan: Stage 1 plan 122, align plan 124.

## 1. Mục tiêu

Sửa đúng hai root cause đã được diagnose 125 xác nhận, không đụng gì khác:

- **E1** — editor canvas xếp dọc vì grid có một wrapper `.block-editor-inner-blocks` giữa grid và card.
- **E5** — frontend hover no-op vì plugin `card-chrome.css` load trước theme `style.css`, theme có rule duplicate cùng specificity nên thắng.

## 2. Root cause (tóm tắt từ diagnose 125)

| Defect | Root cause |
|---|---|
| E1 | `src/card-grid/edit.tsx` dùng `<InnerBlocks>` bên trong `<div {...blockProps}>` → grid có đúng 1 direct child là wrapper; grid 4 cột chỉ chứa wrapper, card xếp dọc bên trong. Frontend (`<InnerBlocks.Content>`) không có wrapper nên đúng. |
| E5 | Plugin hover `:where(.skvn-card-grid--hover-lift-border) .skvn-card:hover` (0-2-0) bằng theme `.skvn-card-grid--card-style-bordered .skvn-card` (0-2-0); theme `style.css` load sau → theme thắng border/shadow. Đã loại trừ class thiếu, legacy motion, chưa deploy, pointer/media. |

## 3. Cách sửa (opinionated)

### E1 — `useInnerBlocksProps`

Sửa `src/card-grid/edit.tsx` để Card trở thành direct child của grid trong editor, giống frontend.

- Import thêm `useInnerBlocksProps` từ `@wordpress/block-editor` (bỏ `InnerBlocks` nếu không còn dùng).
- Thay:
  ```tsx
  const blockProps = useBlockProps({ className: getCardGridClassName(attributes) });
  const innerBlocksProps = useInnerBlocksProps(blockProps, {
      allowedBlocks: ['marine-blocks/card', 'core/group'],
      template: TEMPLATE,
  });
  ```
- Return dùng Fragment để tách `InspectorControls` ra ngoài grid div:
  ```tsx
  return (
      <>
          <InspectorControls>…</InspectorControls>
          <InspectorControls group="styles">…</InspectorControls>
          <div {...innerBlocksProps} />
      </>
  );
  ```
- Không đổi `TEMPLATE`, `allowedBlocks`, class generation, surface/hover/summary đã có.
- Không sửa `card/edit.tsx` (Card là flow container, không bị lỗi grid).

Lý do chọn `useInnerBlocksProps` thay vì `display: contents` trên wrapper: đây là pattern chính thức của Gutenberg cho block custom cần inner block làm grid/flex items; giữ nguyên khả năng chọn block và không thêm CSS editor-only.

### E5 — load order qua dependency

Sửa `marine-blocks.php`: cho `skvn-marine-card-chrome` phụ thuộc `skvn-marine-style` (handle stylesheet chính của theme SKVN, khai báo tại `theme/inc/enqueue.php:24`).

- Tại `wp_register_style('skvn-marine-card-chrome', …, array(), filemtime(...))` → đổi `array()` thành `array( 'skvn-marine-style' )`, kèm comment lý do cascade.
- Không bỏ `:where()` trong `card-chrome.css` — giữ nguyên thiết kế specificity thấp; load sau theme là đủ để plugin thắng mọi tie cùng specificity.
- Không sửa `style.css` theme (tránh xóa duplicate gây rủi ro cho testimonial/pricing card đang dùng `.skvn-card`).

Lý do chọn dependency thay vì tăng specificity: một dòng PHP giải quyết toàn bộ cascade duplicate (surface + hover + base), đúng tinh thần "one owner" và đúng pattern trong `docs/standards/gutenberg-block-extension-css-contract.md`. Khi theme không active, dependency thiếu sẽ bị bỏ qua, plugin vẫn load bình thường (standalone an toàn).

Side-effect mong muốn: surface preset (`:where(.skvn-card-grid--surface-light) .skvn-card` 0-1-0) cũng sẽ thắng theme base `.skvn-card` 0-1-0 — Stage 1 surface giờ mới thực sự hiển thị gradient/border trên SKVN.

## 4. Files cần sửa

| File | Thay đổi |
|---|---|
| `wp-content/plugins/marine-blocks/src/card-grid/edit.tsx` | E1: `useInnerBlocksProps` + Fragment |
| `wp-content/plugins/marine-blocks/marine-blocks.php` | E5: dependency `skvn-marine-style` cho `skvn-marine-card-chrome` |
| `docs/testing/card-grid-editor-ui-fix-1.4.0.md` (mới) | Runbook verify E1 + E5 |

Không sửa: `themes/generatepress/**`, `themes/skvn-marine/style.css`, `card/edit.tsx`, `card/save.tsx`, block identity.

## 5. Verification / acceptance

Runbook `docs/testing/card-grid-editor-ui-fix-1.4.0.md` ghi exact steps + evidence.

| ID | Defect | Kiểm tra | Evidence |
|---|---|---|---|
| FX-E1-01 | E1 | Insert Card Grid, set Desktop columns 4 → canvas 4 card một hàng ngay, không Save | Editor screenshot |
| FX-E1-02 | E1 | Đổi 4→3→2 canvas cập nhật ngay | Editor capture |
| FX-E1-03 | E1 | Editor DOM: `.skvn-card-grid` direct children là các card block wrapper, không còn `.block-editor-inner-blocks` duy nhất | DOM snapshot |
| FX-E5-01 | E5 | Frontend hover card: transform/border-color/box-shadow đổi rõ | Computed style before/after |
| FX-E5-02 | E5 | Keyboard `:focus-within` cho cùng trạng thái | Focus test |
| FX-E5-03 | E5 | `prefers-reduced-motion` bỏ transform | Reduced-motion evidence |
| FX-E5-04 | E5 | Surface Light hiển thị gradient/border đúng (side-effect) | Screenshot |
| FX-REG-01 | legacy | Grid/Card cũ không opt-in vẫn giữ output cũ | Fixture before/after |

## 6. Out of scope

- E2/E4/E6 editorial (Stage 2 plan 123).
- E3 selection affordance, E7 width (plan 124), E8/E9 operational.
- Rename columns → cards-per-row, layout preset (addendum của fix proposal).
- Inspector grouping/summary (Phase 7).
- Hover preview trong editor canvas (hover là frontend-only theo Phase 3).

## 7. Implementation order

1. Sửa `card-grid/edit.tsx` (E1).
2. Sửa `marine-blocks.php` dependency (E5).
3. Tạo runbook `docs/testing/card-grid-editor-ui-fix-1.4.0.md`.
4. Build + PHP lint theo workflow (human chạy).
5. Onsite verify theo runbook.

## Implementation log 2026-12-25

- `src/card-grid/edit.tsx`: import `useInnerBlocksProps` (bỏ `InnerBlocks`); grid dùng `useInnerBlocksProps(blockProps, { allowedBlocks, template })`; `InspectorControls` tách ra Fragment. Card trở thành direct child của grid trong editor.
- `marine-blocks.php`: `skvn-marine-card-chrome` đăng ký với dependency `skvn-marine-style` để load sau theme, thắng tie specificity. Không đổi `card-chrome.css` (giữ `:where()`), không đụng theme `style.css`.
- Runbook: `docs/testing/card-grid-editor-ui-fix-1.4.0.md`.
- Chưa chạy `npm run build` / `php -l`; human chạy lệnh build theo workflow. Acceptance FX-* vẫn Chưa làm cho tới khi onsite evidence thu thập.

## Correction 2026-12-31 — dependency claim sai cho WP ≥6.9.1

Bản fix E5 ghi "Khi theme không active, dependency thiếu sẽ bị bỏ qua, plugin vẫn load bình thường (standalone an toàn)" — **đúng cho WP < 6.9.1, sai cho WP ≥ 6.9.1**: `WP_Dependencies::all_deps()` (current core 7.2) đặt `$keep_going = false` khi thiếu dependency → asset bị **drop** kèm `_doing_it_wrong` (warning được thêm từ 6.9.1). Dependency vô điều kiện cũng drop card chrome trong **editor** (editor không đăng ký `skvn-marine-style`). Audit: `docs/testing/marine-blocks-card-grid-1-4-1-theme-dependency-audit-2026-12-31.md`. Fix: dependency điều kiện — đăng ký rỗng ở `init`, gắn `skvn-marine-style` tại `wp_enqueue_scripts` priority 20 (`marine_blocks_card_chrome_theme_dependency()`), chỉ khi theme đã đăng ký handle.

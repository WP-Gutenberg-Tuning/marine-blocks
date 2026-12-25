# Card Grid Editor UI Fix — Onsite Test (E1 + E5)

Milestone: 1.4.0 (scope addition).
Plan: `.context/planning/126_VER_1_4_0_CARD_GRID_EDITOR_UI_E1_E5_FIX_PLAN.md`.
Source diagnose: `docs/ideations/cards/marine-blocks-card-grid-diagnose-125-result-2026-12-25.md`.

## Preconditions

- Đã build plugin + lint PHP (lệnh workflow).
- Deploy plugin đã build lên onsite `https://minhhaifishery.com/`.
- Home ID 22 có Marine Card Grid (Desktop columns 4, Mobile 1, Equal heights, Surface Light, Card style Bordered, Hover Lift + border).

## E1 — Editor canvas truth

### Steps

1. Mở editor Home, chọn Card Grid.
2. Inspector Desktop columns = 4.
3. Nhìn canvas: 4 Card hiển thị một hàng ngang, không xếp dọc.
4. Đổi Desktop columns 4 → 3 → 2, quan sát canvas cập nhật ngay (không cần Save).
5. Inspect DOM (DevTools): `.skvn-card-grid` có 4 direct children là các card block wrapper (`.wp-block-marine-blocks-card`), không còn một `.block-editor-inner-blocks` duy nhất.

### Expected

- FX-E1-01: 4 cột hiển thị ngay khi set 4.
- FX-E1-02: đổi cột cập nhật ngay.
- FX-E1-03: DOM direct children = card wrappers.

### Evidence

- Screenshot canvas (4 cột).
- Capture 4→3→2.
- DOM snapshot (indent) quanh `.skvn-card-grid`.

## E5 — Frontend hover truth

### Steps

1. Mở frontend Home (desktop, pointer thật).
2. Rê chuột lên card đầu: ghi computed `transform`, `border-color`, `box-shadow` trước và sau.
3. Tab/focus vào link/CTA trong card → `:focus-within` cho cùng trạng thái.
4. Bật `prefers-reduced-motion: reduce` (DevTools → Rendering) → hover không còn transform.
5. Kiểm Surface Light hiển thị gradient/border đúng (side-effect).

### Expected

- FX-E5-01: hover đổi `transform` (~ -6px), `border-color` accent, `box-shadow` đậm hơn.
- FX-E5-02: focus-within cùng trạng thái.
- FX-E5-03: reduced-motion không lift.
- FX-E5-04: surface light hiện gradient (trắng → sky-50), border sky-50.

### Evidence

- Computed style before/after cho 3 property.
- Screenshot hover + focus.
- Screenshot reduced-motion.
- Screenshot surface light.

## Legacy regression

- FX-REG-01: grid/card cũ không opt-in (không surface/hover) giữ nguyên output/presentation trước sau.

## Pass / Fail

PASS khi mọi FX-* đạt và không có horizontal overflow. FAIL nếu một mục lệch → ghi lại chính xác property/DOM lệch.

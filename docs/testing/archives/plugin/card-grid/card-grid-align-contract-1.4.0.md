# Card Grid Align Contract — Onsite Test

Milestone: 1.4.0 (scope addition).
Plan: `.context/planning/124_VER_1_4_0_CARD_GRID_ALIGN_CONTRACT_PLAN.md`.
Acceptance: AC-UI-01–04, AC-UX-01–03, AC-TECH-01–06.

## Target

- SKVN Marine classic (GeneratePress): Minh Hai Home + một page có sẵn Card Grid.
- Wave Tuning block theme (nếu onsite có): một page chứa Card Grid trong constrained layout.

## Preconditions

- Đã `npm run build` và lint PHP (lệnh workflow).
- Plugin `marine-blocks` active; theme đúng (SKVN Marine hoặc Wave Tuning).
- Có một grid cũ (legacy) chưa từng có `align` để đối chiếu.

## Steps

### 1. Insert default (AC-UI-01, AC-UX-01)

1. Mở editor, chèn `Card Grid` (variation default `Card Grid`).
2. Check toolbar hiện `Wide` đang chọn; grid hiện `alignwide`.
3. Lưu, xem frontend: đo width desktop ≈ wideSize (SKVN 1200px; Wave Tuning 1280px).

### 2. Switch width (AC-UI-02, AC-UX-02)

1. Đổi toolbar Wide → Normal → Full.
2. Canvas đổi ngay mỗi lần, không cần Save.
3. Frontend sau Save: Normal ≈ contentSize (760px), Full breakout không tràn ngang.

### 3. Summary separation (AC-UI-03)

1. Mở Inspector → Layout.
2. Dòng Summary hiện `Wide · Desktop N · Mobile M`, tách khỏi các control columns.

### 4. Nested limit (AC-UI-04)

1. Đặt Card Grid vào Group/Column hẹp.
2. Help trong Summary ghi rõ width do toolbar quyết định, Wide/Full cần parent cho breakout.

### 5. Legacy (AC-UX-03, AC-TECH-01)

1. Mở page có grid cũ (không `align`).
2. Width không đổi so với trước; mở editor không tự ghi `align`.
3. Saved markup: `alignwide`/`alignfull` chỉ xuất hiện khi user chọn; nội dung Card không đổi.

### 6. Mobile / tablet (AC-TECH-03)

1. 360px và 1024px: không horizontal scroll; gutter ≥ page gutter.
2. Grid vẫn theo `mobileColumns` hiện có.

### 7. Classic / block theme (AC-TECH-04, AC-TECH-05)

1. SKVN/GeneratePress: `alignwide` honored; `.skvn-card-grid.alignfull` không bị GP bleed (`calc(100% + 80px)`/`-40px`).
2. Wave Tuning: `alignwide` theo core `--wp--style--global--wide-size` (1280px).

## Geometry evidence

Chạy trong DevTools console trên page desktop có scrollbar dọc:

```javascript
const selectors = [
	'.entry-content',
	'.entry-content > .alignfull',
	'.entry-content > .alignwide',
	'.skvn-card-grid.alignfull',
	'.skvn-card-grid.alignwide',
];

({
	clientWidth: document.documentElement.clientWidth,
	scrollWidth: document.documentElement.scrollWidth,
	boxes: selectors.map((selector) => {
		const el = document.querySelector(selector);
		return [selector, el && el.getBoundingClientRect()];
	}),
});
```

Pass khi: `scrollWidth <= clientWidth`; full surface không âm left; right ≤ clientWidth; Normal/Wide/Full phân biệt rõ.

## Pass / Fail criteria

- PASS: mọi AC mục trên đạt; screenshots + geometry đủ.
- FAIL: bất kỳ tràn ngang, legacy đổi width, alignfull bleed, hoặc variation làm sai nhóm inserter (LBL-*).

## Evidence cần gửi lại

- Screenshots editor: toolbar, Summary, canvas Normal/Wide/Full.
- Screenshots frontend desktop/tablet/mobile.
- Geometry console output.
- Saved markup (code editor) cho legacy và alignwide/alignfull.
- Inserter screenshot (xác nhận Card Grid vẫn thuộc Marine Layout, tên không trùng gây nhầm).

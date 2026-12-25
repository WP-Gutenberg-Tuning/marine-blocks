# Core Group Canvas Color — 1.4.0 trailing onsite runbook — đã loại bỏ

> Đã loại bỏ 2026-12-03. Source plugin đã gỡ. Runbook dưới đây giữ nguyên để blame. Không chạy acceptance GCC từ file này.

Feature: Core Control `group_canvas_color` (default off). Panel "Canvas Color" trên `core/group`: nền tràn hai mép site qua box-shadow + clip-path, nội dung giữ Wide/Content width. Plan: `.context/planning/archived/plugin/layout/111_VER_1_4_0_GROUP_CANVAS_COLOR_EXECUTION_PLAN.md`.

## Preconditions

- [ ] Plugin `marine-blocks` build mới đã deploy lên runtime + PHP lint pass.
- [ ] Feature **Core Group Canvas Color** đã bật trong `SKVN Marine → Core Control`.
- [ ] Palette theme hiện tại (10 slug) — test dùng `skvn-sky-50` (nhạt) và `skvn-blue-900` (đậm).
- [ ] Trang test đủ cao để có thanh cuộn dọc.

## Editor (GCC-UX-01, GCC-UX-02)

1. Chọn một Group cấp cao nhất, giữ **Wide width 1200px**. Sidebar → Styles → panel **Canvas Color**.
2. Chọn `skvn-sky-50` → preview tràn hai mép canvas ngay, nội dung giữ trong 1200px. *(GCC-UX-01)*
3. Bấm **Clear** → mất nền tràn; chọn lại → có. *(GCC-UX-01)*
4. Tắt feature trong Core Control → panel ẩn, attribute giữ; bật lại → hiệu ứng trở lại. *(GCC-UX-02)*

## Frontend

5. Update trang, xem FE desktop: Wide + canvas → nền tràn tới hai mép, nội dung 1200px *(GCC-UI-01)*; Group None 760px + canvas → nền tràn, hộp ~760px *(GCC-UI-02)*.
6. Group không canvas → giống trước feature *(GCC-UI-03)*.
7. Đặt cả Background gốc (`skvn-blue-900`) + Canvas (`skvn-sky-50`, khác màu): trong hộp = blue-900, hai bên = sky-50 *(GCC-UI-04, spec §13)*.
8. Slug lạ sửa tay trong nội dung đã lưu → không class, không var, không enqueue *(GCC-TECH-01; mock test `tests/core-control-group-canvas.test.mjs` đã PASS tự động)*.

## Geometry (GCC-GEO-01)

Console trên trang FE (desktop, tablet, mobile; ít nhất một desktop có scrollbar dọc):

```js
({
	clientWidth: document.documentElement.clientWidth,
	scrollWidth: document.documentElement.scrollWidth,
	box: document.querySelector('.wp-block-group.has-marine-blocks-canvas-color')?.getBoundingClientRect(),
});
```

Pass: `scrollWidth <= clientWidth`, box left ≥ 0, right ≤ clientWidth, chiều cao nền = chiều cao section.

## MB-06 matrix (GCC-IND-01)

- Plugin-only zip + theme SKVN: Group canvas đúng.
- WindPress on/off: không regression layout block.

## Evidence cần trả

- Screenshot editor sau khi chọn màu (step 2, 4).
- Screenshot FE desktop + mobile (step 5, 7).
- Console geometry output (3 viewport).
- Ghi chú console/log nếu có lỗi.

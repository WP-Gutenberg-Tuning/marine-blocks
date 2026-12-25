# Why Choose Us — hover pop + staggered scroll reveal (plan 113)

Ngày: 2026-12-03. Source đã viết, chưa kiểm runtime. Scope: pattern `skvn-marine/why-choose-us`, theme CSS, 1 dòng `animations.js`.

## Target URL / page

- Trang local có pattern Why Choose Us chèn **mới** sau khi build (ví dụ draft page test), hoặc trang onsite vipafood `/home/` **chỉ riêng hover** (trang đó là nội dung đã lưu, chưa có class `skvn-reveal` — reveal sẽ không chạy ở đó, xem §Lưu ý).
- Preview: `http://localhost:8080/` sau khi sync theme sang runtime `/mnt/d/Github/minhhaifish`.

## Setup / preconditions

- Theme `skvn-marine` mới nhất (style.css + animations.js + pattern) đã copy sang runtime.
- Trang test chèn pattern **SKVN Why Choose Us Grid** mới từ inserter và lưu.
- Máy test KHÔNG bật `prefers-reduced-motion` cho các case chính.

## Test steps + expected

### T1 — Hover pop (WHY-HV-01/02)

1. Mở trang test frontend, hover lần lượt từng card.
2. Expected: card nhích lên + phóng nhẹ, shadow đậm hơn, mượt ~200ms; rời chuột trở về bình thường, không nhảy.

### T2 — Scroll reveal stagger (WHY-RV-01/02)

1. Tải lại trang, cuộn từ đầu trang xuống tới section Why Choose Us.
2. Expected: 4 card lần lượt fade + trồi lên (thẻ sau trễ ~100ms so với thẻ trước).
3. Cuộn lên rồi xuống lại: card không animate lại.

### T3 — Fallback (WHY-RV-03 / HV-03)

1. Bật `prefers-reduced-motion: reduce` (DevTools → Rendering → Emulate prefers-reduced-motion) rồi tải lại: 4 card hiển thị ngay, không ẩn, hover không animate.
2. Disable JavaScript rồi tải lại: 4 card hiển thị ngay (trạng thái ẩn chỉ áp khi JS chạy).

### T4 — Editor (WHY-ED-01)

1. Mở trang trong editor: 4 card hiển thị đầy đủ, không opacity 0.
2. Lưu bài rồi mở lại frontend: class `skvn-reveal` vẫn còn trong HTML card (className được core/group giữ nguyên), reveal vẫn chạy.

### T5 — Nội dung đã lưu cũ (WHY-TE-03)

1. Mở trang onsite hoặc trang cũ đã chèn pattern từ trước (không có class `skvn-reveal`).
2. Expected: 4 card render bình thường, không ẩn; **hover shadow/zoom chạy được** (CSS hover không phụ thuộc class mới), reveal không chạy cho tới khi re-chèn pattern.

## Pass criteria

T1–T4 đúng expected, không console error. T5 không vỡ layout.

## Evidence cần gửi lại

- Screenshot/recording T1, T2.
- Note kết quả T3, T4, T5.
- Nếu fail: DevTools computed `transform`/`box-shadow` khi hover, và HTML card (check class `skvn-reveal`).

## Lưu ý

- Trang vipafood `/home/` hiện tại là nội dung đã lưu không có class `skvn-reveal` → chỉ hover chạy, reveal không chạy. Muốn reveal trên đó phải chèn lại pattern hoặc thêm class thủ công. Không auto-migrate nội dung đã lưu.
- Không cần build plugin (chỉ đổi theme). Copy theme sang runtime là đủ.

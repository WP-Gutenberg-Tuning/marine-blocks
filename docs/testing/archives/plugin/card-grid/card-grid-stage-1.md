# Card Grid Stage 1 — Surface + Hover Onsite Test

Status: runbook mới, chưa chạy onsite. Acceptance chỉ PASS sau khi human thu evidence theo runbook này.

Target: WordPress editor và frontend page chứa `marine-blocks/card-grid` (hoặc legacy `skvn-marine/card-grid`) với Card Grid Stage 1.

Preconditions:

- Plugin build mới đã deploy.
- Card Grid/Card vẫn hoạt động như baseline trước Stage 1.
- Có sẵn một section tối để test Dark surface nếu cần.

Setup:

1. Tạo draft page dùng Card Grid với 2–4 Cards.
2. Trước khi chọn Surface/Hover, lưu baseline output/presentation của Card Grid/Card.
3. Kiểm `Surface = Default` (không ghi attribute), sau đó `Surface = Light`, rồi `Surface = Dark`, cuối cùng `Hover = Lift + border`.
4. Lưu page và mở Preview.

Test steps:

1. So sánh baseline không opt-in với output trước khi chọn Surface/Hover.
2. Test Light surface trên nền sáng: hierarchy, contrast, border, radius, shadow.
3. Test Dark surface trên section tối: hierarchy, contrast, border, radius, shadow.
4. Hover từng Card trên desktop pointer: chỉ Card đó lift, border/shadow đổi, không layout shift.
5. Keyboard Tab tới link/CTA trong Card: focus-within nhận cùng trạng thái như hover; focus ring rõ.
6. Test Card không có link: không cursor pointer, không hover giả.
7. Test touch/mobile: không cần hover để thấy nội dung, tap đi thẳng.
8. Test reduced motion: không translate; border/shadow có thể đổi tức thời.
9. Test legacy Card có `motionPreset: hover-lift` trong cùng Grid có `hoverPreset: lift-border`: legacy Card giữ transform cũ, Grid không cộng dồn transform.
10. Test nội dung cũ thiếu `surfacePreset`/`hoverPreset` (absent) và nội dung có giá trị unknown: không invalid, không render class lạ, không đổi presentation ngoài opt-in.
11. Kiểm network: frontend/editor nhận card chrome CSS; trang không dùng Card Grid không phát sinh asset mới không cần thiết.

Pass:

- Không invalid block/recovery warning.
- Baseline không opt-in không đổi output/presentation.
- Light/Dark giữ hierarchy/contrast và geometry ổn định.
- Hover/focus/touch/reduced-motion đúng contract.
- Network/handles đúng trên current và legacy block names.

Fail khi:

- Legacy Card đổi diện mạo chỉ vì thêm Stage 1 attributes.
- Unknown surface/hover values render class lạ hoặc invalid content.
- Grid hover và legacy Card hover cộng dồn transform.
- Focus ring bị cắt hoặc hover giả trên Card không link.
- Asset dư trên trang không dùng Card Grid.

Evidence human cần gửi lại:

- Screenshots desktop/tablet/mobile cho Light và Dark.
- Pointer test, keyboard test, touch test, reduced-motion test.
- Serialized markup trước/sau opt-in.
- Network/handles evidence cho frontend và editor.
- Ghi rõ environment, URL, build, và bất kỳ console error nào.

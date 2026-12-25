# CASE-012 — Content width bật nhưng header vẫn tràn vì con là Full width

## Metadata

- Date: 2026-12-11.
- Category: Gutenberg / FSE layout.
- Theme: Wave Tuning (child Ipsum). Cơ chế là core Gutenberg, áp dụng cho mọi group constrained trong theme này.
- Status: **PROVEN**. Chưa có `FIXED` trong source và chưa có `ONSITE_VERIFIED` sau khi human đổi alignment.
- Surface: Frontend header, mọi trang, vì header là template part. Đo desktop 1920px. Viewport khác chưa đo; rule không gắn breakpoint.

## Summary

Người dùng bật **Inner blocks use content width** trên group header và thấy logo cùng menu vẫn sát hai mép màn hình, ngoài khung 1280px. Toggle đang chạy đúng. Group con **Header Row** đặt **Full width**, nên bị loại khỏi rule content width và bị kéo margin âm bằng padding ngang của group cha.

## Symptoms

- Câu người dùng: header đã bật content width, nhưng content (menu header) tràn ra ngoài, trên mọi trang.
- Trang đo: https://toihoc.whyschools.org/
- Ảnh editor: panel Layout, toggle **Inner blocks use content width** đang bật.

## State Delta

| | Đúng (khung nội dung) | Sai (header đang hiện) |
|---|---|---|
| Điều kiện | Block con không có alignment Full | Header Row là `alignfull` |
| Geometry desktop 1920 | Khung 1280px từ x=315 đến x=1595 | Hàng header x=0, rộng 1910. Logo x=0. Menu x=1774–1839 |

Delta: class `alignfull` trên Header Row, cộng rule margin âm của riêng container đó.

## Evidence

Đo frontend https://toihoc.whyschools.org/ ngày 2026-12-11, viewport 1920px, `documentElement.clientWidth` 1910.

- `--wp--style--global--content-size`: `1280px`
- `--wp--style--global--wide-size`: `1280px`
- Group cha: `is-layout-constrained`, `has-global-padding`, padding `32px 128px` (spacing 40 dọc, spacing 80 ngang), rộng 1910, x=0.
- Header Row: class `alignfull`, `margin: 0 -128px`, `max-width: none`, rộng 1910, x=0.
- Logo: x=0, rộng 120.
- Menu (`.wp-block-navigation__container`): x=1774, right=1839.
- Rule phát ra cho đúng container:

```css
.wp-container-core-group-is-layout-ba212766 > .alignfull {
  margin-right: calc(var(--wp--preset--spacing--80) * -1);
  margin-left: calc(var(--wp--preset--spacing--80) * -1);
}
```

- Rule content width bỏ qua Full width:

```css
.is-layout-constrained > :where(:not(.alignleft):not(.alignright):not(.alignfull)) {
  max-width: var(--wp--style--global--content-size);
  margin-left: auto !important;
  margin-right: auto !important;
}
.is-layout-constrained > .alignwide {
  max-width: var(--wp--style--global--wide-size);
}
```

`scrollWidth` bằng `clientWidth` (1910). Trang không có scrollbar ngang. "Tràn" ở đây là logo và menu nằm ngoài khung 1280px, không phải trang bị kéo rộng hơn viewport.

## Hypotheses

- Loại: toggle **Inner blocks use content width** hỏng. Parent đã có `is-layout-constrained`. Rule content width có trong stylesheet.
- Loại: thiếu CSS theme để kẹp header. Owner là alignment của block con. Thêm CSS sẽ che Full width thay vì sửa setting.
- Giữ: Header Row là Full width nên thoát constraint và nhận margin âm.

## Root Cause

**Inner blocks use content width** chỉ kẹp block con không có alignment riêng vào `contentSize`. Block **Full width** bị loại (`:not(.alignfull)`). Với group có padding ngang, WordPress thêm margin âm bằng đúng padding đó cho con `alignfull`, nên hàng phá padding và trải hết viewport.

Trên site đã đo, `contentSize` và `wideSize` đều là 1280px. Bỏ Full width thì hàng về khung đó.

## Causal Chain

```text
Group cha bật constrained + padding ngang spacing 80
→ Header Row giữ align full
→ rule content width bỏ qua .alignfull
→ container phát margin âm spacing 80
→ logo và menu sát mép viewport, ngoài khung 1280px
```

## Fix

Layer sở hữu: alignment của group **Header Row** trong Site Editor. Không sửa CSS theme, không tắt toggle ở group cha.

1. Mở **List View**.
2. Chọn group **Header Row** (group con). Không chọn group cha đang bật toggle.
3. Thanh công cụ của block → **Align** → **Wide width**. Đang là **Full width**.
4. Nút Align nằm trên thanh block, không nằm trong panel Layout.

Part header đã lưu trong database thắng file theme. Pattern `wave-tuning/header` trong theme đã là `alignwide`. Site đã customize part thì đổi Align trên part đó; **Clear customizations** mới lấy lại file theme và sẽ mất menu `ref` đang gán.

## Cách tư vấn người dùng theme

Khi người dùng nói đã bật content width mà logo hoặc menu header vẫn sát mép:

- Không nói toggle sai, và không bảo họ tắt rồi bật lại.
- Nhờ họ chọn group con trong List View và đọc alignment trên thanh block.
- Nếu là **Full width**, bảo đổi sang **Wide width**.
- Một câu giải thích: Full width nằm ngoài content width. WordPress kéo nó ra hai bên đúng bằng padding của group cha.

Dùng **Wide** khi họ muốn khung `wideSize` (trên theme này là 1280px). Bỏ alignment (None) thì hàng lấy `contentSize`. Trên site đã đo hai giá trị trùng 1280px. Trên `theme.json` trong repo, content là 760px và wide là 1280px; site có thể đã đổi Global Styles. Đọc biến `--wp--style--global--content-size` và `--wp--style--global--wide-size` trên trang trước khi hứa một con số.

## Regression Guard

Không có test tự động. Setting nằm trên template part đã lưu, không nằm trong CSS theme.

## Verification

- Đã chứng minh trên frontend desktop 1920px bằng `getBoundingClientRect` và stylesheet rule, 2026-12-11.
- Chưa đo tablet hoặc mobile.
- Chưa có ảnh sau khi human đổi sang Wide và lưu.

## General Principle

Constrained layout không thắng alignment Full của block con. Content width bật trên cha và hàng vẫn sát mép viewport thì mở block con và bỏ Full width, trước khi viết CSS.

## Related Files

- `wp-content/themes/wave-tuning/patterns/header.php`
- `wp-content/themes/wave-tuning/parts/header.html`
- Trang đo: https://toihoc.whyschools.org/

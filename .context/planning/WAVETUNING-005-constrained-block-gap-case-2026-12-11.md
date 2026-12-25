# WAVETUNING-005 — Block gap của layout constrained vẫn dính vào Group

Ngày: 2026-12-11
Phạm vi: ghi case, không sửa code. Theme: Wave Tuning, child của Ipsum.
Quy ước nhãn: **[Quan sát]** = đã đọc trong source; **[Suy luận]** = rút từ cơ chế đã đọc, chưa đo trên trang Wave.

## 0. Kết luận

Rule này không phải style của một Group. Đó là block gap của cả site. Mọi block có class `is-layout-constrained` đều trúng, kể cả Group khi bật **Inner blocks use content width**.

Tắt cho một Group: sidebar Group → **Dimensions → Block spacing** → **0**. Core in rule riêng của Group đó và rule này thắng rule toàn site. Không thêm checkbox mới. Checkbox chỉ ghi lại `blockGap: 0`, là việc control Block spacing đã làm.

## 1. Rule người dùng thấy

```css
:root :where(.is-layout-constrained) > * {
  margin-block-start: var(--wp--preset--spacing--40);
  margin-block-end: 0;
}
```

Cùng bộ còn hai rule đi kèm, trong `wp_get_layout_definitions()`:

- `> :first-child` → `margin-block-start: 0`
- `> :last-child` → `margin-block-end: 0`

Layout `flow` (`is-layout-flow`) dùng cùng kiểu margin. Layout flex và grid không dùng rule này: chúng dùng `gap` và đưa margin của con về 0.

## 2. Số 40 đến từ đâu

**[Quan sát]** Ipsum, `.local/ipsum/theme.json`:

- `settings.spacing.spacingSizes` slug `40` = `clamp(24px, 2.33vw, 32px)`
- `styles.spacing.blockGap` = `var(--wp--preset--spacing--40)`

**[Quan sát]** `wp-content/themes/wave-tuning/theme.json` không khai `blockGap`. Child không ghi đè, nên gap gốc của Ipsum còn nguyên.

## 3. Core in rule này thế nào

**[Quan sát]** `wp-includes/block-supports/layout.php`, `wp_get_layout_definitions()`, layout `constrained`, `spacingStyles`:

- `> *` có `margin-block-start: null` và `margin-block-end: 0`
- `null` là chỗ chờ. Giá trị thật được điền sau.

**[Quan sát]** `wp-includes/class-wp-theme-json.php`, `get_layout_styles()`:

- Khi đang in style của root (`ROOT_BLOCK_SELECTOR` = `body`) và theme bật block gap, selector là `:root :where(.is-layout-constrained) > *`
- Chỗ `null` được thay bằng `styles.spacing.blockGap` của root
- `:where()` không cộng specificity. `:root` là pseudo-class, nên cả rule ở mức `(0, 1, 0)`

Flow và constrained không phải flex/grid nên không dùng được thuộc tính `gap`. Core giả lập khoảng cách giữa các block con bằng margin trên của từng con, và xóa margin dưới để margin cũ của đoạn văn không cộng thêm một lần nữa.

## 4. Vì sao Group vẫn trúng

Group bật **Inner blocks use content width** thì layout type là `constrained` và markup có class `is-layout-constrained`. Selector không ghi tên Group. Nó khớp mọi container constrained trên trang.

Đổi Group sang Row hoặc Stack thì class chuyển sang layout flex. Rule margin này hết áp vào Group đó. Khoảng cách chuyển sang `gap`.

## 5. Tắt trên một block, không tắt cả site

**[Quan sát]** Cơ chế đã có trên Group: **Dimensions → Block spacing**.

- Để trống: Group dùng block gap của theme, tức rule ở §1.
- Gõ `0`: core in rule của riêng container, dạng `.wp-container-core-group-is-layout-… > * { margin-block-start: 0; margin-block-end: 0; }`

**[Suy luận]** Rule container có một class cộng một element, specificity `(0, 1, 1)`, thắng `(0, 1, 0)` của rule toàn site. Rule toàn site vẫn nằm trong CSS. Nó chỉ không còn thắng trên các con của Group đã đặt 0. Group khác giữ nguyên.

Không làm checkbox “tắt gap” riêng. Nó ghi cùng attribute `style.spacing.blockGap` mà control Block spacing đã ghi.

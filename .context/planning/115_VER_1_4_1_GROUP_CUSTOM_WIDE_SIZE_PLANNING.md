# 1.4.1 — Group wide size riêng vs Category Grid 1200px

**Ngày:** 2026-12-03  
**Trạng thái:** P1 đã có source (2026-12-03). Chưa kiểm trên trang. P2–P4 nằm ở Archive.  
**Không thay** scope đã chốt **1.4.1 — SKVN Theme Init Setup UI** (`.context/MILESTONES.md`, human 2026-11-04). Đây là hạng mục CSS ghi kèm, current vẫn 1.4.0.

Liên quan: `docs/testing/alignwide-constrained-max-width-audit-2026-12-03.md` mục **AW-07**.

## Việc cần giải thích

Group constrained đặt content width và wide width **1280px**. Category Grid con vẫn **1200px**. Class con:

```text
skvn-category-grid … alignwide wp-block-marine-blocks-product-category-grid
```

## Vì sao 1280 không tới grid

WordPress 7.1.4 (`wp-includes/block-supports/layout.php`, đọc trên runtime local):

- Wide size **toàn site** là biến `--wp--style--global--wide-size` (theme.json `wideSize` = 1200px). Rule gốc: `.is-layout-constrained > .alignwide`.
- Wide size **riêng Group** không ghi đè biến đó. Core in literal lên selector riêng: `.wp-container-core-group-is-layout-* > .alignwide { max-width: 1280px }`. Specificity (0,2,0). Đoạn `wp_get_layout_style()` khoảng dòng 572–605.

Category Grid (`src/product-category-grid/style.css`) đặt:

```css
max-width: var(--wp--style--global--wide-size, var(--skvn-wide-width, 1200px));
```

Specificity (0,4,0). Rule này thắng literal 1280px, rồi biến resolve về 1200px của site.

GeneratePress (chỉ đọc): `.full-width-content .entry-content .alignwide { max-width: unset }` ở (0,3,0). Bỏ `max-width` ở plugin thì rule GP vẫn thắng rule 1280px của core. Grid sẽ giãn theo Group Full, không dừng ở 1280.

## Plugin khác làm gì

Không plugin nào trong bảng đọc wide size của **core/group cha** rồi áp cho block con. Họ sở hữu chiều rộng trên container của chính họ.

| Nguồn | Cách làm | Có theo Group 1280 không |
|---|---|---|
| **WordPress core Group** — `layout.php` như trên; pattern hai hộp trong [Pattern structure (Developer Blog, 2024)](https://developer.wordpress.org/news/2024/03/pattern-design-tips-and-tricks-for-developers/) | Group ngoài Full (nền). Con Wide lấy wide size của **chính Group đó** nếu không có CSS mạnh hơn. Theme block (Twenty Twenty-Four / Five) không thêm `max-width` riêng cho block con. | Có, với block core (heading, image) khi không bị CSS khác đè |
| **GenerateBlocks 1.x Container** — [Container overview](https://docs.generateblocks.com/article/container-overview/) | Hai block. Container ngoài full cho nền. Nút toolbar thêm Container trong, **Max Width của block trong** (mặc định global width, sửa ở Sizing). Trước 1.7, `div.gb-inside-container` cũng lấy global container width của plugin, không lấy layout của Group cha. | Không. 1280 phải đặt trên container trong |
| **Kadence Blocks Row Layout** — [Row Layout](https://www.kadencewp.com/help-center/docs/kadence-blocks/row-layout-block/) | Hàng ngoài giữ nền. Chiều rộng nội dung là control của chính Row: **Inherit Max Width From Theme** hoặc **Custom Content Max Width** (desktop / tablet / mobile). | Không. 1280 là số của Row, không phải wide size của Group Gutenberg |
| **Elementor Container Boxed** — đã ghi trong `docs/decisions/group-two-box-full-bleed-background.md` §3.1 | Hộp ngoài 100% (nền). `.e-con-inner` có `max-width` content width của container đó. | Không. Width nằm trên element con của Elementor |
| **Spectra Container** — [flex properties](https://wpspectra.com/docs/spectra-container/) | Tài liệu này chỉ mô tả direction / align / justify của container. Không có API “đọc wide size Group cha”. | Không thấy cơ chế kế thừa Group 1280 |
| Plugin đã cài trên runtime local (ngoài Marine Blocks) | CSS của chúng không có selector `.alignwide` (grep `wp-content/plugins` ngày 2026-12-03). | Không đụng case này |

## P1

P1 giữ toolbar Wide của grid và lấy đúng số user đã gõ trên Group. GenerateBlocks và Kadence đặt width trên container của chính họ, nên không dùng cho case chỉ sửa Group.

### Việc đã làm

Chỉ `core/group` có `layout.wideSize` khác rỗng. Trên wrapper Group, ghi custom property:

```text
--wp--style--global--wide-size: <wideSize đã sanitize>
```

Rule Category Grid đã dùng biến đó. Trong Group 1280px, biến kế thừa thành 1280px. Group không khai wide size riêng giữ 1200px từ `body`. Group lồng nhau: Group trong ghi biến của chính nó, không kế thừa số của Group ngoài.

Không hard-code 1280. Không thêm control width trên Category Grid. Không đổi class `alignwide`.

`layout.contentSize` không nằm trong P1. Con không align đã nhận content size bằng literal của core. Bug đang thấy chỉ ở con `alignwide`.

### Chỗ đã sửa

| File | Việc |
|---|---|
| `inc/group-wide-size.php` | Frontend: `render_block_core/group` ghi biến khi `wideSize` là length (`px`, `em`, `rem`, `%`, `vw`, `vh`). |
| `assets/js/group-wide-size-editor.js` | Editor: cùng biến trên wrapper `BlockListBlock`. |
| `functions.php` | Nạp file PHP trên. |
| `src/product-category-grid/style.css` | Giữ rule biến. Không thêm số 1280. |

AW-01–AW-03 chưa copy fallback 1200px. GeneratePress không sửa.

### Kiểm tra

- Group wide 1280 + Category Grid `alignwide` → width 1280, nền Group vẫn full.
- Group không khai wide size + grid Wide → vẫn 1200.
- Grid `alignfull` → vẫn full theo nền.
- Hai Group lồng nhau, wide 1280 và 1100 → grid trong Group trong rộng 1100.

## Archive

Các hướng không làm cho case Group 1280 / grid Wide 1200.

### P2 — bỏ alignwide trên grid

Core áp content size literal lên con không có class align. Đổi default align của Category Grid làm grid đứng một mình trên trang mất Wide 1200.

### P3 — width riêng trên Category Grid

Cùng mô hình GenerateBlocks và Kadence: max-width nằm trên block con. User phải gõ 1280 lần nữa trên grid. Không sửa case chỉ đổi Group.

### P4 — gỡ max-width ở plugin

Đúng với theme block không có GeneratePress. Trên stack hiện tại `.full-width-content .entry-content .alignwide { max-width: unset }` (0,3,0) vẫn đè literal 1280px của core (0,2,0), grid giãn theo nền Full. Chỉ xem lại sau khi bỏ GeneratePress. Không làm cùng đợt với P1.

## Không làm trong 1.4.0

- Không sửa `style.css` của Category Grid để hard-code 1280.
- Không copy fallback `1200px` sang collection / slider / feature showcase (AW-01–AW-03).
- Không sửa `themes/generatepress/**`.

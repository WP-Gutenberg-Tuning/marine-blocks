# V1 / 1.4.0 — Nhãn inserter đã sửa tay trong build — Execution plan

Created: **2026-12-11**.
Status: **Source implemented 2026-12-11 — awaiting human build and inserter check.**
Current: **V1 / 1.4.0 — Marine Blocks Identity & Compatibility Migration**.
Nhánh: làm trên nhánh đang có working tree này. Không bump metadata. Không đổi **MB-01–MB-09**.

Human 2026-12-11 sáng: sửa tiêu đề trong `build/*/block.json` rồi quên từng dòng. Bản đầu của file này chỉ chép những dòng đó và giữ một category `skvn-marine`.

**Quyết định cùng ngày, chiều:** human chọn cách 1. Ba category, thứ tự Marine Slider → Marine Collection → Marine Layout. Tiền tố **Marine** nằm trên tên category để không trùng nhóm của plugin khác. Tên block **Responsive Spacer** giữ đủ, không rút thành Spacer. Icon và màu để sau, khi human rảnh. Spec để implement là **mục 7**. Mục 1–3 và mục 6 là bản sáng, không còn là việc cần làm.

Authority: plan [047](047_VER_1_4_0_MARINE_BLOCKS_MIGRATION_PLANNING.md), [112](112_VER_1_4_0_MARINE_BLOCKS_RENAME_EXECUTION_PLAN.md). Icon vẫn thuộc plan [056](056_FUTURE_CANDIDATE_BLOCK_INSERTER_ORGANIZATION.md). Không mở R4, không find-replace `skvn`.

---

## 1. Việc cần làm — đã thay bằng mục 7

Bản sáng, không implement. Sửa `title` và `description` trong `src/*/block.json` cho khớp bản human đã gõ trong `build/`. Giữ `"category": "skvn-marine"`. Sau đó bỏ sửa tay trong `build/` và để `npm run build` copy `block.json` từ `src/`.

Nhóm inserter đã hiện tên **Marine Blocks**. Slug đăng ký vẫn là `skvn-marine` trong `marine_blocks_register_category()` (`wp-content/plugins/marine-blocks/marine-blocks.php`, khoảng dòng 159–172). Variation slider/collection cũng trỏ `category: 'skvn-marine'`. Đổi slug trong `block.json` mà chưa đăng ký slug `marine-blocks` thì block rời nhóm đó.

Working tree 2026-12-11 (chưa commit) đã lệch sẵn, implementer không được giữ nguyên:

- 12 file `src/*/block.json`: `category` đã bị đổi thành `marine-blocks`. Accordion description đã thành “Marine Blocks”.
- 12 file `build/*/block.json`: cùng đổi category, cộng title/description ở bảng mục 2.

Việc implement gồm hoàn tác slug trong `src/` và không commit bản `build/` sửa tay.

---

## 2. Chuỗi mang sang `src/`

Chỉ các dòng human đã đổi trong `build/` so với HEAD. Block không có trong bảng thì không sửa title hay description.

| File `src/` | `title` | `description` |
|---|---|---|
| `accordion/block.json` | `Marine Accordion` | `Accessible accordion skeleton for Marine Blocks content.` |
| `card/block.json` | `Marine Card` | `Governed editable card for Marine Blocks layout grids.` |
| `slide/block.json` | `Marine Slide` | `Single slide for the Marine Blocks slider block.` |
| `card-grid/block.json` | `Card Grid` | `Governed responsive card grid for repeated Marine Blocks layout sections.` |
| `product-category-grid/block.json` | `Product Category Grid` | Giữ nguyên: `Dynamic grid of WooCommerce product categories with shared category details.` |
| `product-collection/block.json` | Giữ `SKVN Product Collection` | `Dynamic Marine Blocks product grid or carousel collection.` |

`category` của cả 12 block, kể cả sáu file trên và sáu file không đổi chữ, trả về `skvn-marine`.

Sáu file không đổi title/description: `feature-showcase`, `post-collection`, `slider`, `responsive-spacer`, `step-slide`, `step-slider`. Title còn `SKVN Feature Showcase`, `SKVN Post Collection`, `SKVN Slider` là cố ý của lượt này. Description Post Collection giữ `Dynamic SKVN post grid or carousel collection.`

---

## 3. Không làm trong lượt này

- Không ghi `(even tags)` vào description Product Category Grid. Cụm đó có trong `build/` và không phải đổi tên thương hiệu.
- Không đổi title variation: `SKVN Hero Slider`, `SKVN Product Showcase`, `SKVN Card Carousel`, `SKVN Product Grid`, `SKVN Product Carousel`, `SKVN Post Grid`, `SKVN Post Carousel` (`src/slider/variations.ts`, `src/product-collection/variations.ts`, `src/post-collection/variations.ts`).
- Không đổi slug category, không sửa `marine_blocks_register_category()`, không sửa `name` `marine-blocks/*`.
- Không sửa `build/` bằng tay. Không commit `build/*/block.json` như diff sửa nhãn.
- Không đụng token màu, nhãn `SKVN System` / `SKVN Heading` / `SKVN UI` trong `src/collection/constants.ts`, và không đụng `title: __( 'SKVN' )` trong heading number.
- Không mở plan 056 (icon, grouping, keywords).

Đổi slug category chỉ được làm ở một plan khác, cùng lúc với đăng ký slug mới và `category` của variation. Bỏ prefix `SKVN` trên bốn title còn lại, hoặc thêm prefix `Marine` cho mọi block và variation, cũng là lượt riêng. Human chưa chọn hai hướng đó.

---

## 4. File

Được sửa: sáu `src/*/block.json` ở mục 2, cộng hoàn tác `category` trên sáu `src/*/block.json` còn lại.

Cấm: `wp-content/themes/generatepress/**`, `marine-blocks.php` (trừ khi một plan sau đổi slug), file variation, database, option/meta.

`build/*/block.json`: `git checkout --` các file đó sau khi `src/` đúng, rồi human build. Lệnh human tự chạy (agent không chạy build):

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build
```

---

## 5. Acceptance

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Việc cần sửa | Cách kiểm |
|---|---|---|---|---|---|
| LBL-01 | Editor UX | Inserter hiện đúng năm title và bốn description ở mục 2 | Chưa làm — chữ mới chỉ nằm trong `build/` sửa tay | Sửa `src/` rồi build | Inserter: Marine Accordion, Marine Card, Marine Slide, Card Grid, Product Category Grid. Product Collection vẫn tên SKVN, description nói Marine Blocks |
| LBL-02 | Editor UX | Cả 12 block và variation slider/collection vẫn nằm nhóm hiện tên Marine Blocks | `src/` đang trỏ slug `marine-blocks` chưa đăng ký | Trả `category` về `skvn-marine` | Inserter nhóm Marine Blocks còn đủ block; variation Hero / Product Showcase / Card Carousel không rơi nhóm khác |
| LBL-03 | Technical | `build/*/block.json` khớp `src/` sau build; không còn `(even tags)` | `build/` lệch `src/` | Checkout `build/` rồi `npm run build` | `git diff` `build/` và `src/` không còn title/description/category lệch nhau |

Frontend block: N/A. Title và description trong `block.json` là nhãn inserter, không đổi markup đã lưu.

---

## 6. Default — đã thay bằng mục 7

Bản sáng: khi human nói implement, làm mục 2 và mục 3. Quyết định chiều cùng ngày thay default này. Implement theo mục 7.

---

## 7. Spec đã chốt — cách 1

Khi human nói implement, làm mục này. Không làm mục 1–3.

### 7.1 Ba category

Thay category `skvn-marine` trong `marine_blocks_register_category()`. Giữ chỗ đầu inserter, đúng thứ tự:

| Thứ tự | Slug | Title |
|---|---|---|
| 1 | `marine-slider` | Marine Slider |
| 2 | `marine-collection` | Marine Collection |
| 3 | `marine-layout` | Marine Layout |

Không đăng ký thêm category trống tên Marine Blocks. Không tiền tố Marine trên title từng block. Tiền tố chỉ ở ba category.

### 7.2 Block trong từng nhóm

Thứ tự trong nhóm là thứ tự `registerMarineBlock` và `registerBlockVariation` trong `src/index.ts`. Ảnh inserter hiện tại chứng minh inserter xếp theo thứ tự đăng ký, không xếp theo alphabet.

**Marine Slider**

| Hiện trên inserter | Nguồn |
|---|---|
| Hero Slider | variation `skvn-hero-slider`, đã `isDefault` |
| Split Slider | variation `skvn-product-showcase`, đổi title. Slug variation giữ nguyên |
| Card Carousel | variation `skvn-card-carousel` |
| Step Slider | block `step-slider` |
| Feature Showcase | block `feature-showcase` |

**Marine Collection**

| Hiện trên inserter | Nguồn |
|---|---|
| Product Grid | variation `skvn-product-grid`, đặt `isDefault: true` để chiếm chỗ block Product Collection |
| Product Carousel | variation `skvn-product-carousel` |
| Product Category Grid | block `product-category-grid` |
| Post Grid | variation `skvn-post-grid`, đặt `isDefault: true` |
| Post Carousel | variation `skvn-post-carousel` |

**Marine Layout** — đúng 3 block thì Responsive Spacer nằm ô phải khi inserter rộng 3 cột:

| Hiện trên inserter | Nguồn |
|---|---|
| Card Grid | block `card-grid` |
| Accordion | block `accordion` |
| Responsive Spacer | block `responsive-spacer`. Title giữ `Responsive Spacer` |

### 7.3 Không hiện ở inserter gốc

- **Card:** thêm `parent` trỏ `marine-blocks/card-grid`. Vẫn chèn được bên trong Card Grid. `allowedBlocks` của Card Grid đã có card.
- **Slide** và **Step Slide:** đã có `parent`. Giữ.
- **Product Collection** và **Post Collection:** không còn dòng riêng. `isDefault` trên Grid chiếm dòng đó, cùng cơ chế Hero Slider đang chiếm dòng Slider.
- **Slider:** không có dòng tên Slider. Hero Slider đã chiếm dòng đó.

### 7.4 Title block

Bỏ tiền tố `SKVN` trên title trong `block.json`. Description nào còn chữ `SKVN` đổi thành `Marine Blocks`. Không ghi `(even tags)`.

| File | Title |
|---|---|
| `slider/block.json` | Slider |
| `slide/block.json` | Slide |
| `step-slider/block.json` | Step Slider |
| `step-slide/block.json` | Step Slide |
| `feature-showcase/block.json` | Feature Showcase |
| `product-collection/block.json` | Product Collection |
| `post-collection/block.json` | Post Collection |
| `product-category-grid/block.json` | Product Category Grid |
| `card-grid/block.json` | Card Grid |
| `card/block.json` | Card |
| `accordion/block.json` | Accordion |
| `responsive-spacer/block.json` | Responsive Spacer |

`category` trong `block.json` và trong từng variation trỏ slug mục 7.2. Working tree sáng 2026-12-11 đang để `marine-blocks` hoặc `skvn-marine`. Cả hai slug đó không dùng cho spec này.

### 7.5 Không làm

- Không sửa icon, không thêm màu. Phần đó ở plan 056, human làm khi rảnh.
- Không đổi slug variation (`skvn-hero-slider`, `skvn-product-showcase`, …) và không đổi `name` block `marine-blocks/*`.
- Không sửa `build/` bằng tay. Sau khi `src/` đúng, `git checkout --` các `build/*/block.json` đã sửa tay, rồi human build:

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build
```

- Không đụng token màu và nhãn `SKVN System` / `SKVN Heading` / `SKVN UI` trong `src/collection/constants.ts`.
- Không đụng `themes/generatepress/**`, database, option/meta.

### 7.6 Acceptance

| ID | Hành vi mong đợi | Cách kiểm | Hiện trạng |
|---|---|---|---|
| LBL-04 | Ba đầu mục đúng thứ tự Marine Slider, Marine Collection, Marine Layout | Mở inserter, đối với mục 7.2 | Đã có source / Chờ kiểm chứng |
| LBL-05 | Layout là Card Grid, Accordion, Responsive Spacer. Spacer ở ô phải khi panel 3 cột | Đếm 3 ô. Panel hẹp hơn thì ô phải không còn là hợp đồng | Đã có source / Chờ kiểm chứng |
| LBL-06 | Không còn dòng SKVN, không còn Product Collection, Post Collection, Slider, Card ở inserter gốc | Ảnh inserter | Đã có source / Chờ kiểm chứng |
| LBL-07 | Card vẫn chèn được trong Card Grid. Slide vẫn chèn được trong Slider | Chèn từng cặp, bài cũ mở không invalid | Đã có source / Chờ kiểm chứng |

LBL-01–03 thuộc bản sáng, không dùng làm gate.

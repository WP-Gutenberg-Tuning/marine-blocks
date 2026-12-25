# Handoff — Audit alignwide `max-width: none` vs Group constrained (1.4.1)

**Created:** 2026-12-03  
**Routing:** `EXPLAIN` / audit only. **Không code.** Không sửa CSS, không `npm run build`, không commit, không sửa `.context/MILESTONES.md`.

Copy khối `text` dưới cho agent audit.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu

Tìm mọi rule CSS cùng pattern vừa làm Category Grid thoát layout constrained của core/group, rồi tổng hợp thành một ledger để sửa trong 1.4.1. Lượt này chỉ search + viết báo cáo. Không sửa source.

## Pattern đã chứng minh (đừng đoán thêm cơ chế)

Trang https://vipafood.com/home/ : Group ngoài `alignfull` + `is-layout-constrained`, Category Grid con `alignwide`.

WordPress (wp-includes/block-supports/layout.php) giới hạn con Wide bằng:

  {container} > .alignwide { max-width: <wideSize hoặc var(--wp--style--global--wide-size)> }

Specificity của rule đó là (0,2,0).

GeneratePress (chỉ đọc, không sửa) `.full-width-content .entry-content .alignwide` đặt `max-width: unset` ở (0,3,0).

Rule plugin cũ trên Category Grid gộp `.alignfull` và `.alignwide` rồi đặt `max-width: none` ở (0,4,0). Rule đó thắng cả layout constrained lẫn GP, nên grid giãn 100% theo nền Full. Heading không dính rule này nên vẫn nằm trong content size.

Cách sửa đã chốt cho Category Grid (tham chiếu, không làm lại):

- File: wp-content/plugins/marine-blocks/src/product-category-grid/style.css
- `.alignfull` giữ `max-width: none` (nền / full vẫn fill parent).
- `.alignwide` đổi thành `max-width: var(--wp--style--global--wide-size, var(--skvn-wide-width, 1200px))`.
- Bản build đã vá tay trong build/style-index.ts.css và style-index.ts-rtl.css. Đừng coi build/ là nguồn thứ hai: search `src/` và theme CSS. Nếu build lệch source, ghi một dòng, không sửa.

Giới hạn của cách sửa đó (ghi vào ledger, không “fix” trong lượt này): rule (0,4,0) gắn wide size global. Wide size tùy chỉnh trên từng Group (literal trong `.wp-container-core-group-is-layout-* > .alignwide`) specificity thấp hơn nên không thắng. Theme wide size hiện là 1200px (`theme.json` `settings.layout.wideSize`).

## Việc phải làm

1. Search repo (plugin `src/**/*.css`, `assets/css/**/*.css`, theme `skvn-marine/**/*.css`). Bỏ qua `themes/generatepress/**` và `node_modules`.
2. Lập mọi selector đặt `max-width: none` hoặc `max-width: unset` lên `.alignwide`, hoặc gộp `.alignfull` với `.alignwide` trong cùng một rule có `max-width: none`.
3. Với mỗi hit, ghi: file, selector, specificity ước lượng, block nào, hệ quả khi block đó là con `alignwide` của Group `alignfull` + constrained. Đánh dấu hit đã sửa (category grid) là DONE, không đưa vào việc 1.4.1.
4. Seed đã thấy trước khi viết prompt này — phải tự grep lại, không copy nguyên nếu file đã đổi:
   - src/collection/style.css
   - src/feature-showcase/style.css
   - src/slider/style.css
   - src/step-slider/style.css
   - src/product-category-grid/style.css (đã tách alignwide / alignfull)
5. Kiểm tra theme `style.css` có rule `.alignwide { max-width: none }` hoặc tương đương cho block plugin không. Rule canvas `.entry-content > .alignwide { max-width: var(--skvn-wide-width) }` là owner top-level, không phải bug, trừ khi specificity của nó thua rule plugin.
6. Viết ledger Markdown (không sửa CSS):

   docs/testing/alignwide-constrained-max-width-audit-2026-12-03.md

   Mỗi hàng: ID, file:line, selector, block, top-level alignwide có cần giữ không, nested trong Group constrained có bị full-bleed không, đề xuất sửa (cùng hướng category grid: tách alignfull / alignwide), risk (custom wideSize trên Group, editor vs frontend, namespace `skvn-marine` lẫn `marine-blocks`).

7. Cuối ledger: danh sách file sẽ sửa ở 1.4.1, ước lượng một commit CSS, và lệnh build để human chạy sau (không chạy trong lượt này):

   source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build

## Version

Human 2026-12-03: gom các hit còn lại để sửa trong 1.4.1. Chưa code.

`.context/MILESTONES.md` hiện gán **1.4.1 — SKVN Theme Init Setup UI** (human 2026-11-04). Ledger phải ghi tension này ở đầu file: batch CSS là việc human muốn đưa vào 1.4.1, không thay scope Setup UI. Không sửa MILESTONES.md, không bump, không đổi current 1.4.0.

## Đọc

- docs/standards/css-layout-safety-contract.md — mục Container Nesting.
- docs/decisions/group-two-box-full-bleed-background.md — phương án B (Full + constrained). Không mở lại phương án A (pseudo bleed) hay C (attribute).
- wp-includes/block-supports/layout.php trên runtime D:\Github\minhhaifish chỉ để trích selector `> .alignwide` (khoảng dòng 362 và 603). Không sửa file core.

## Cấm

- Sửa CSS, PHP, TS, build/, theme.json, generatepress.
- Commit, deploy, đụng DB / vipafood.com.
- Global replace `skvn`.

## Output

1. Đường dẫn ledger.
2. Bảng hit: DONE (category grid) / còn sửa trong 1.4.1 / không phải bug (kèm lý do).
3. Tension 1.4.1 Setup UI vs batch CSS — một câu, không đề xuất đổi version trừ khi human hỏi.
```

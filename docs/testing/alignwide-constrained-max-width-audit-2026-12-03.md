# Ledger — Audit alignwide `max-width: none` vs Group constrained (1.4.1)

**Ngày:** 2026-12-03 · **Loại:** EXPLAIN / audit only — không sửa CSS trong lượt này.
**Pattern đã chứng minh:** plugin rule gộp `.alignfull` + `.alignwide` đặt `max-width: none` ở (0,4,0) thắng cả WP layout constrained (0,2,0) lẫn GP `.full-width-content .entry-content .alignwide` (0,3,0). Khi block là con `.alignwide` của Group `alignfull` + `is-layout-constrained`, block giãn 100% theo nền Full thay vì dừng ở wideSize.

## Tension — 1.4.1 Setup UI vs batch CSS

`.context/MILESTONES.md` gán **1.4.1 — SKVN Theme Init Setup UI** (human 2026-11-04). Batch CSS này là việc human muốn đưa vào 1.4.1 nhưng **không thay scope Setup UI** — nó là phụ lục sửa song song, không chuyển current (vẫn 1.4.0), không bump, không sửa MILESTONES.md trong lượt audit.

## Bảng hit

| ID | File:line | Selector | Block | Top-level alignwide cần giữ? | Nested trong Group constrained có bị full-bleed? | Đề xuất sửa | Risk | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| AW-01 | `src/collection/style.css:14–21` | `.entry-content .wp-block-marine-blocks-product-collection.skvn-collection.alignfull, …-post-collection…alignwide, … (8 selector, cả hai namespace)` | product-collection / post-collection (Grid + Carousel) | Có — full-bleed collection là design hiện hành | Có — `max-width: none` (0,4,0) thắng layout (0,2,0) và GP (0,3,0), giãn 100% theo nền Full | Tách `.alignwide` thành rule riêng: `max-width: var(--wp--style--global--wide-size, var(--skvn-wide-width, 1200px))`, giữ `.alignfull` như hiện tại | Custom wideSize trên từng Group (literal trong `.wp-container-core-group-is-layout-*`) (0,3,0) thua (0,4,0) — wide size tùy chỉnh không có hiệu lực trên block này; editor vs frontend cùng bundle nên hành vi đồng bộ; hai namespace phải tách cùng lúc | Còn sửa 1.4.1 |
| AW-02 | `src/feature-showcase/style.css:10–17` | `.entry-content .wp-block-marine-blocks-feature-showcase.skvn-feature-showcase.alignfull, …alignwide, … (4 selector, cả hai namespace)` | feature-showcase | Có | Có — cùng cơ chế AW-01 | Tách alignwide như AW-01 | Như AW-01. Lưu ý feature showcase là hero-style panel — cần human xác nhận UX wide có chủ ý không | Còn sửa 1.4.1 |
| AW-03 | `src/slider/style.css:10–17` | `.entry-content .wp-block-marine-blocks-slider.skvn-slider.alignfull, …alignwide, … (4 selector, cả hai namespace)` | slider (Hero, Product Showcase, Card Carousel) | Có | Có — cùng cơ chế AW-01 | Tách alignwide như AW-01 | Như AW-01. Slider Hero thường design full-bleed **chủ ý** — đây là risk UX lớn nhất trong batch; đề xuất vẫn tách theo pattern đã chốt nhưng human review lại trang Hero trước nghiệm thu | Còn sửa 1.4.1 |
| AW-04 | `src/step-slider/style.css:15–22` | `.entry-content …skvn-step-slider.alignfull` | step-slider | — | Không — rule chỉ nhắm `.alignfull`, không gộp `.alignwide`, không đụng cap constrained | Không cần | N/A | Không phải bug |
| AW-05 | `src/product-category-grid/style.css:29–42` | alignfull rule riêng (lines 29–35) + alignwide rule riêng `max-width: var(--wp--style--global--wide-size, var(--skvn-wide-width, 1200px))` (lines 36–42) | product-category-grid | Có | Không — đã tách theo cách sửa đã chốt trong handoff | Không cần (đã sửa full-bleed) | Cap đang là wide size **global 1200px**, không phải wide size của Group cha. Xem AW-07 | DONE (full-bleed). AW-07 mở |
| AW-06 | theme `skvn-marine/style.css:1001` + `:1055` | `.skvn-full-width-canvas .entry-content > .alignwide` / `.skvn-full-width-content > .alignwide` — `max-width: var(--skvn-wide-width)` | Owner top-level canvas | Có | Không phải bug về ý đồ, nhưng chỉ (0,3,0): **thua** mọi plugin rule (0,4,0) AW-01–03 khi block là descendant — chỉ thắng khi là con trực tiếp `> .alignwide` | Không sửa; sau khi AW-01–03 tách, các rule này trở thành owner cap thực tế cho top-level wide | Nếu sau 1.4.1 vẫn thấy plugin alignwide vượt `--skvn-wide-width` ở top-level, re-check rule mới của plugin có hạ specificity hay không | Không phải bug |

Đã kiểm thêm: `assets/css/card-chrome.css` không có selector alignwide/alignfull; `assets/css/full-width-canvas-editor.css` (theme) là editor-only top-level root-container, không phải bug; `src/step-slider/editor.css` chỉ comment, không rule width.

## AW-07 — Group wide 1280px, Category Grid alignwide vẫn 1200px

**Human 2026-12-03.** Note trước. **Chưa sửa.** Sang **1.4.1** thảo luận rồi mới sửa. Không đổi CSS trong 1.4.0.

Quan sát: Group cha constrained đặt content width và wide width **1280px**. Con là Category Grid:

```text
class="skvn-category-grid skvn-category-grid--gap-large skvn-category-grid--media-contain skvn-category-grid--radius-md skvn-category-grid--padding-md skvn-category-grid--shadow-soft alignwide wp-block-marine-blocks-product-category-grid"
```

Width dùng của grid là **1200px**, không phải 1280px.

Nguyên nhân đã có trong source (không cần sửa để ghi nhận): rule alignwide của Category Grid đặt `max-width: var(--wp--style--global--wide-size, var(--skvn-wide-width, 1200px))` ở (0,4,0). Hai biến đó là wide size toàn site trong `theme.json` (`settings.layout.wideSize` = 1200px). WordPress ghi wide size riêng của Group (1280px) lên `.wp-container-core-group-is-layout-* > .alignwide` ở khoảng (0,2,0), nên rule plugin thắng và grid không theo 1280.

P1 đã có source: `.context/planning/115_VER_1_4_1_GROUP_CUSTOM_WIDE_SIZE_PLANNING.md`. P2–P4 ở mục Archive của plan đó.

Câu hỏi để 1.4.1 (chưa chọn):

- Cap alignwide của plugin có nên nhường wide size của Group cha (1280) thay vì wide size global (1200) không.
- Nếu chọn nhường, AW-01–AW-03 không được copy nguyên fallback 1200px.
- GeneratePress `.alignwide { max-width: unset }` (0,3,0) vẫn mạnh hơn rule layout của Group. Bỏ `max-width` ở plugin chưa đủ để 1280 có hiệu lực.

Build vs source: chỉ có category-grid bị lệch trước đó và đã được vá tay khớp source; collection/feature-showcase/slider trong `build/style-index.ts.css` vẫn chứa `max-width: none` khớp đúng source chưa sửa — không có divergence thứ hai.

## File sẽ sửa ở 1.4.1 (một commit CSS)

AW-07 **không** nằm trong commit này. 1.4.1 thảo luận trước; chưa có file CSS được phép đổi cho case 1280.

1. `wp-content/plugins/marine-blocks/src/collection/style.css`
2. `wp-content/plugins/marine-blocks/src/feature-showcase/style.css`
3. `wp-content/plugins/marine-blocks/src/slider/style.css`

Sau khi sửa `src/`, rebuild để build/ sync (không vá tay):

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build
```

## Tham chiếu

- `docs/standards/css-layout-safety-contract.md` — Container Nesting.
- `docs/decisions/group-two-box-full-bleed-background.md` — phương án B (Full + constrained); không mở lại phương án A/C.
- WP core `wp-includes/block-supports/layout.php` (~dòng 362, 603) — selector `{container} > .alignwide` (0,2,0).
- GeneratePress `.full-width-content .entry-content .alignwide` — `max-width: unset` (0,3,0). Chỉ đọc, không sửa.
- Handoff: `docs/workflows/prompts/agent-handoff-1.4.1-alignwide-constrained-max-width-audit.md`.

# Sắp xếp plan và ý tưởng đã làm vào archived — 2026-12-11

Kế hoạch vệ sinh tài liệu. Không phải milestone sản phẩm. Không bump version. Không đặt tên `NNN_VERSION_x_y_z_...`.

Phase 2 (chuyển file) đã chạy ngày 2026-12-11. Commit này không viết lại link trong `AGENTS.md`, `MILESTONES.md`, hay các plan khác.

Human 2026-12-11 đưa WAVETUNING-001 đến 003 vào `archived/theme/wave-tuning/`. Chưa commit.

Năm câu hỏi đã được human chốt ngày 2026-12-11 (mục cuối). Lượt sửa plan này **không** `git mv`, không tạo thư mục, không sửa thân file khác, không commit.

Chỉ còn 5 file Step Slider ở mục «Chờ human chốt» chưa được phép chuyển. Mọi file trong bảng di chuyển được thực thi ở phase 2 mà không đợi năm câu nữa.

## Số liệu sau khi chốt (2026-12-11)

Ba thư mục plan/ý tưởng, 196 file markdown:

| Nơi | Đếm | Chuyển | Để yên | Còn chờ human |
|---|---:|---:|---:|---:|
| `.context/planning/` (110 root + 19 plan trong `archived/`, không tính `archived/README.md`) | 129 | 77 | 47 | 5 |
| `docs/ideations/` | 64 | 6 | 58 | 0 |
| `.context/proposals/` (gitignored, 0 file tracked) | 3 | 1 | 2 | 0 |
| **Cộng** | **196** | **84** | **107** | **5** |

84 + 107 + 5 = 196. Sáu plan số cũ (001, 002, 006, 007, 008, 038) đã vào tập chuyển, không còn nằm ngoài số 78.

47 plan «để yên» = 42 file còn mở hoặc đang làm + 5 file header vẫn cấm (`026`, `071`, `073`, `074`, `080`). `038` đã rời nhóm cấm. 5 file chờ human là Step Slider, không nằm trong 47.

Ngoài 196 file: `docs/demo-prep/` 8 markdown và `docs/tasks/` 1 file để yên. `docs/research/` 3 file để yên. Decision, standard, testing không đụng.

## Bối cảnh và mục tiêu

`.context/planning/` đang để plan đã làm, plan đang mở, và việc Wave Tuning trên nhánh `feature/marine-blocks-wave-tuning` cùng một mặt phẳng. Trên đĩa hôm nay các kho số nhiều vẫn là `archives` (`planning/archives/`, `docs/decisions/archives/`, `docs/explain/archives/`); nghiên cứu Woo vẫn là `docs/ideations/archive/`. Tên thư mục tài liệu đã xong trong plan này là `archived`. Khi thực thi, các thư mục số nhiều đó được đổi tên thành `archived`.

Mục tiêu: plan đã làm nằm ở `archived/<owner>/<feature>/` (đúng hai cấp). Human 2026-12-11 chốt tên thư mục tài liệu đã xong là `archived`; `archive` và `archives` trong plan này đổi theo, trừ `docs/ideations/archive/` (nghiên cứu Woo). Ideation là ngoại lệ human vừa đặt tên: cấp 1 là status (`promoted` hoặc `rejected`), cấp 2 là feature. Owner của ideation ghi trong INDEX, không thành thư mục thứ ba. Thân file không viết lại, nên `git blame` vẫn trỏ tác giả gốc với file đang tracked. Index là nội dung mới duy nhất trong thư mục đích.

Luật «loại bỏ tính năng thì không xóa doc» (human 2026-12-03) nói về **gỡ tính năng**, không nói về **đổi chỗ**. Archive trong plan này là relocation. File đã ghi `đã loại bỏ` (plan 111) được chuyển chỗ, không xóa, không viết lại thân.

## Phạm vi

### Có thư mục đích

| Thư mục | Vì sao vào | Hình thư mục | Ghi chú thực thi |
|---|---|---|---|
| `.context/planning/` | Plan đánh số và plan Wave Tuning. `GLOBAL.md` gọi đây là planning snapshots | `archived/<owner>/<feature>/` | 19 plan trong `archived/` (kể cả 019, 023, 025) chuyển hết vào cây mới. `archived/README.md` ở lại làm pointer ở phase 3 |
| `docs/ideations/` | Scratchpad ý tưởng. Index `README-claude.md` | `promoted/<feature>/` và, khi có file, `rejected/<feature>/` | Không dùng `closed/`. `docs/ideations/archive/` giữ nguyên: đó là nghiên cứu Woo Archive B2B, không phải kho tài liệu đã xong. Hầu hết ideation bị gitignore; 4 file tracked đều ở lại |
| `.context/proposals/` | GLOBAL: proposal không phải protocol. Draft 032 đã bị plan 1.3.8 thay | `archived/plugin/slider/` | Cả thư mục gitignored. Phase 2 là move filesystem |

Hai hình không được «sửa lại» cho giống nhau. Planning là owner rồi feature. Ideation là status rồi feature: cấp 1 là `promoted` hoặc `rejected`, cấp 2 là feature. Human 2026-12-11 yêu cầu tên thư mục tiếng Anh; `rejected` là từ status đã có trong `docs/ideations/README-claude.md`. Agent sau không được đổi ideation về `owner/feature`.

### Đứng ngoài

| Thư mục | Vì sao không đụng |
|---|---|
| `docs/decisions/` | Decision đang hiệu lực và decision đã đóng. Trên đĩa là `docs/decisions/archives/`; đích khi thực thi là `archived/`. Plan layout này không sửa decision trong lượt viết |
| `docs/standards/`, `docs/workflows/`, `docs/testing/`, `docs/debug-casebook/`, `docs/testing/archives/audits/`, `docs/curriculum/`, `docs/product/`, `docs/examples/` | Protocol, hợp đồng, runbook, casebook |
| `docs/artifacts/` | Mockup. Không phải plan |
| `.context/GLOBAL.md`, `MILESTONES.md`, `MILESTONES_HISTORY.md`, `TENSIONS_*.md`, `CONVENTION.md`, `modules/` | Protocol đang load |
| `docs/explain/` | Không phải kho plan. Trên đĩa là `explain/archives/` (1 bài research); đích tên là `archived/` |
| `docs/research/` (3 file) | Ghi chú nghiên cứu, không phải plan. Giữ dù plan 046 và 067 được chuyển |
| `docs/ideations/archive/` | Woo Archive B2B (3 file). Giữ nguyên tên và chỗ |
| `docs/ideations/icon logo/` | SVG/PNG, không phải plan markdown |
| `docs/ideations/sliders/**` và các phiếu `step-slider-phase1/`, `step-slider-phase2/` | Không có plan đã gắn theo luật ideation mới. Để nguyên |

`docs/demo-prep/` và `docs/tasks/` không tạo `archived/`. Luật «thiếu dấu PASS thì coi là đã test» chỉ áp cho plan có source. Hai chỗ này không đạt điều kiện đó.

## Cây đề xuất

Phase 1 chỉ tạo nhánh đã có ít nhất một file trong bảng chuyển. Không tạo `rejected/` (chưa có file trên đĩa). Không tạo `quote-flow/`, `migration/`, `catalog/`, `wave-tuning/`.

```text
.context/planning/archived/
  INDEX.md
  plugin/
    slider/
    step-slider/
    collection/
    carousel/
    feature-showcase/
    editor-controls/
    editor-frames/
    button-hover/
    hover-marker/
    layout/
    migration/
    sidebar/
    spacer/
    content-actions/
    category/
    core-control/
    pdp/
    convention/
    seo/
  theme/
    typography/
    post/
    blog/
    loading/
    product/
    patterns/
    brand/
    layout/
  woocommerce/
    archive/
  shared/
    foundation/

docs/ideations/promoted/
  INDEX.md
  blog/
  button-hover/
  layout/
  slider/
  step-slider/

.context/proposals/archived/
  INDEX.md
  plugin/
    slider/
```

`theme` = theme `skvn-marine`. `plugin` = `skvn-marine-blocks` / Marine Blocks. `woocommerce` chỉ khi chủ đề là trang archive shop, không phải block Marine đọc dữ liệu Woo.

## Quy tắc phân loại

Agent áp theo thứ tự, dừng ở luật đầu tiên khớp. Đọc tên file, H1, dòng Status khoảng 40 dòng đầu (xa hơn nếu status chỉ xuất hiện sau), rồi đối chiếu heading milestone.

1. **Giữ — đang làm.** `047`, `112`, `114`, `116`, `094` (IN PROGRESS), `118`, và mọi file `WAVETUNING-*`, `INDEX-MARINE-BLOCKS-WAVE-TUNING.md`, `ipsum-child-theme-prompt-wave-tuning.md`, `wave-tuning-migration-report.md`. Plan 110 không thuộc nhóm này: header ghi source đã viết và không thuộc MB-01–MB-09.
2. **Giữ — header nói chưa bắt đầu.** `FUTURE_CANDIDATE` chưa có source, `chưa start`, `chưa lệnh code`, `không code`, `Planning only`, `Chỉ research`. Thiếu dấu PASS không đủ để giữ nếu source đã có (luật 4).
3. **Chuyển — milestone carry.** Plan của `DONE_WITH_CARRY_OVER` (1.3.17, 1.3.20, 1.3.22, 1.3.25) và `DEFERRED_WITH_CARRY_OVER` (1.3.18, 1.3.19) chuyển dù carry register còn trỏ file. Status INDEX giữ nguyên hai nhãn đó. Cột quyết định ghi một câu carry còn gì. Không ghi DONE giả.
4. **Chuyển — source đã có, chỉ thiếu dấu PASS.** Human 2026-12-11: nếu không bị chỉ đích danh là chưa xong, «source đã viết, acceptance chưa PASS» coi là đã test onsite và đạt. Status INDEX: `DONE`. Không áp cho file luật 2.
5. **Chuyển — milestone DONE và header không mở việc.** `DONE` kể cả 1.3.21 carry waived. Header không được nói chưa có source, chưa lệnh code, hoặc chỉ là research.
6. **Chuyển — đã loại bỏ ở plan.** H1 có `đã loại bỏ` và note nói source đã gỡ. Status: `rejected`.
7. **Chuyển — file đã nằm `planning/archived/`.** Cả 19 plan, kể cả file lệch milestone. Không trả về root. Không để flat. Status không được nâng thành DONE nếu MILESTONES không nói DONE.
8. **Ideation.** `promoted` trong index hoặc header → `promoted/<feature>/`. `confirmed` và plan tương ứng đã nằm bảng chuyển hoặc `decisions/archived/` → cùng `promoted/<feature>/`, status INDEX là `confirmed` (không có thư mục `confirmed`). `confirmed` mà việc còn lại vẫn là 1.4.x chưa xong → để nguyên. `rejected` hoặc H1 `đã loại bỏ` → `rejected/<feature>/`. Không có plan dính theo ba nhãn trên → để nguyên, kể cả cụm `sliders/`. Đoạn «Đã loại» bên trong một phiếu review không làm cả file thành `rejected`.
9. **Step Slider 1.3.24.** Milestone DONE không tự chuyển file nào header còn «chưa start», «chưa lệnh code», «Không code», hoặc «PLANNING» kèm việc chưa implement. Những file đó nằm mục chờ human. File source đã viết và chỉ thiếu dấu PASS thì chuyển, status `DONE`, `plugin/step-slider/`.

### Owner và feature

- Block, Inspector, slider, collection, button hover, core control → `plugin`.
- Typography theme, post hero, blog sidebar, loading screen, trang product ở theme → `theme`.
- Category Grid → `plugin/category` dù đọc term Woo.
- `059` và `060` → `woocommerce/archive` (feature trang shop archive, không phải thư mục đích `archived/`).
- `025` gồm post, product và archive. Một feature phải thắng: `theme/post`, vì human cho phép `post` khi tiêu đề là cải thiện trang Post / Product / Archive.
- `019` là umbrella slider + carousel + showcase. Một feature: `plugin/slider`, vì file nói không tạo họ block Slider thứ hai.
- Không tách một file thành hai nơi. Không thêm cấp thư mục thứ ba dưới `archived/`.

Token cụ thể hơn thắng: `step-slider` / `step-slide` thắng `slider`; `carousel` thắng `collection`; `category` thắng `woocommerce`; hover nút core thắng `core-control` (`button-hover`). Hover marker cascade (`089`, `090`) là `plugin/hover-marker`, không nhét vào `button-hover`.

INDEX của file đã chuyển ghi phần còn sống nếu có. `033` không còn trỏ `096`/`107`/`108`/`109` như việc mở: bốn file đó cũng chuyển. `091` heading chuyển; `094` ở lại vì IN PROGRESS.

## Mẫu INDEX.md

`planning/archived/INDEX.md` và `docs/ideations/promoted/INDEX.md` là file mới. Không tóm tắt lại thân. Khi có file `rejected`, thêm `docs/ideations/rejected/INDEX.md`. Đợt này chưa tạo `rejected/` vì không có file.

| Cột | Nội dung |
|---|---|
| File | Tên file, giữ nguyên |
| Old path | Từ root repo |
| New path | Sau chuyển |
| Quyết định | Một câu. Với carry: câu đó nói phần còn treo, không xóa ý carry |
| Status | Giữ nhãn thật: `DONE`, `DONE_WITH_CARRY_OVER`, `DEFERRED_WITH_CARRY_OVER`, `rejected`, `superseded`, `FUTURE_CANDIDATE`, `PENDING`, `PLANNING`, `confirmed`, `promoted` |
| Milestone | `V1 / x.y.z` hoặc `none` |
| Owner | Bắt buộc với ideation (không có cấp thư mục owner). Planning có thể bỏ vì path đã có owner |
| Blame | `Thân không sửa. git mv giữ history.` hoặc `Không có git history (gitignore).` |

Ví dụ:

| File | Old path | New path | Quyết định | Status | Milestone | Blame |
|---|---|---|---|---|---|---|
| `049_VER_1_3_20_PRODUCT_CATEGORY_GRID_EXECUTION_PLAN.md` | `.context/planning/049_...` | `.context/planning/archived/plugin/category/049_...` | Category Grid đã có source; carry CG/DS và evidence onsite vẫn ghi trong MILESTONES | DONE_WITH_CARRY_OVER | V1 / 1.3.20 | Thân không sửa. git mv giữ history. |
| `023_VERSION_1_3_4_CORE_CONTROL_PLANNING.md` | `.context/planning/archived/023_...` | `.context/planning/archived/plugin/core-control/023_...` | Banner archive nói hover đã có decision; Copy/Paste chưa ship. MILESTONES vẫn 1.3.4 PENDING | PENDING | V1 / 1.3.4 | Thân không sửa. git mv giữ history. |

Phase 2 dùng `git mv` cho file tracked. Cấm copy rồi xóa. Cấm sửa byte trong file vừa chuyển.

## Bảng di chuyển — planning (77)

Old path của nhóm A và E là `.context/planning/archived/<file>`. Các nhóm khác là `.context/planning/<file>`. New path là `.context/planning/archived/` cộng cột đích.

### A. Đã nằm `archived/`, README coi là xong (16)

| File | Đích | Status | Milestone |
|---|---|---|---|
| `000_VERSION_1_1_0_PLANNING.md` | `shared/foundation/` | DONE (README: DECIDED) | 1.1.0 nền |
| `004_VERSION_0_8_0_EDITOR_CONTROLS_PLANNING.md` | `plugin/editor-controls/` | DONE | 0.8.0 |
| `011_VERSION_1_2_0_SLIDER_EDITOR_AND_MOTION_PLANNING.md` | `plugin/slider/` | DONE | 1.2.0 |
| `015_VERSION_1_2_1_SKVN_SLIDER_PRESETS_AND_INSERTER_PLANNING.md` | `plugin/slider/` | DONE | 1.2.1 |
| `016_VERSION_1_2_3_FEATURE_SHOWCASE_PLANNING.md` | `plugin/feature-showcase/` | DONE | 1.2.3 |
| `017_VERSION_1_3_0_SLIDER_DYNAMIC_RENDERING_ARCHITECTURE_PLANNING.md` | `plugin/slider/` | DONE | 1.3.0 |
| `020_VERSION_1_3_2_FEATURE_SHOWCASE_AUTOPLAY_AND_LINKS_PLANNING.md` | `plugin/feature-showcase/` | DONE | 1.3.2 |
| `021_VERSION_1_3_1_SLIDER_EDITOR_AND_CORE_TRANSITIONS_PLANNING.md` | `plugin/slider/` | DONE | 1.3.1 |
| `024_VERSION_1_3_3_DYNAMIC_COLLECTIONS_PLANNING.md` | `plugin/collection/` | DONE | 1.3.3 |
| `029_VER_1_3_6_TYPOGRAPHY_SCOPE_ISOLATION_PLANNING.md` | `theme/typography/` | DONE | 1.3.6 |
| `030_VER_1_3_7_SINGLE-POST-HERO-LAYOUT.md` | `theme/post/` | DONE | 1.3.6 trục C |
| `031_VER_1_3_6_SLIDER_BOTTOM_CENTER_FLANK_CONTROLS_PLANNING.md` | `plugin/slider/` | DONE | 1.3.6 |
| `033_VER_1_3_8_CORE_BUTTON_HOVER_FIX_PLAN.md` | `plugin/button-hover/` | DONE | 1.3.8 |
| `034_VER_1_3_12_BLOG_SIDEBAR_CONTENT_SETTINGS_PLANNING.md` | `theme/blog/` | DONE | 1.3.12 |
| `035_VER_1_3_13_LOADING_SCREEN_PLANNING.md` | `theme/loading/` | DONE | 1.3.13 |
| `036_VER_1_3_14_POST_HEADING_NUMBERING_PLANNING.md` | `theme/typography/` | DONE | 1.3.14 |

Decision còn hiệu lực vẫn ở `docs/decisions/`, không đi theo plan.

### B. Ba file `archived/` lệch milestone — vẫn vào cây (3)

Human 2026-12-11: không trả về root, không để flat.

| File | Đích | Status | Vì sao status không phải DONE |
|---|---|---|---|
| `019_FUTURE_CANDIDATE_SLIDER_CAROUSEL_SHOWCASE_UX_PLANNING.md` | `plugin/slider/` | FUTURE_CANDIDATE | Header: `Status: FUTURE_CANDIDATE`. Umbrella carousel/showcase nhưng không tạo họ Slider thứ hai, nên feature là `slider` |
| `023_VERSION_1_3_4_CORE_CONTROL_PLANNING.md` | `plugin/core-control/` | PENDING | Header: `implementation not started`. Banner: Block Copy/Paste chưa implement. MILESTONES current vẫn **1.3.4 PENDING** |
| `025_VER_1_3_5_POST_PRODUCT_ARCHIVE_IMPROVEMENTS.md` | `theme/post/` | PLANNING | Banner archive nói theme layer shipped. MILESTONES current vẫn **1.3.5 PLANNING**. Một feature: `post` |

### C. Root, milestone DONE hoặc đã loại bỏ (13)

| File | Đích | Status | Milestone | Vì sao |
|---|---|---|---|---|
| `028` | `plugin/collection/` | DONE | 1.3.7 | MILESTONES DONE. Header «READY TO IMPLEMENT» là câu cũ |
| `032` | `plugin/slider/` | DONE | 1.3.8 | MILESTONES DONE. Header cùng kiểu câu cũ |
| `044`, `062`, `063`, `068`, `069`, `070`, `072`, `075` | `plugin/slider/` | DONE | 1.3.21 | Human đóng milestone, carry waived. `075` có source |
| `086` | `plugin/step-slider/` | DONE | 1.3.24 | «Source bước 1–6 đã viết». Cột Playback 230px ghi làm sau 1.4.x và không thuộc lần code này. Thiếu PASS lấy luật 4 |
| `088` | `plugin/step-slider/` | DONE | 1.3.24 | «SOURCE DONE — bài đã lưu chờ human». Chỗ chờ là dấu test bài đã lưu, luật 4 coi là đã qua |
| `111` | `plugin/layout/` | rejected | 1.4.0 | H1 `đã loại bỏ` 2026-12-03. Source đã gỡ |

`018`, `079`, `081`, `082`, `083` không đi theo nhóm này.

### D. Carry — chuyển, không nâng thành DONE (24)

INDEX phải giữ nhãn và một câu carry.

| Milestone | Status INDEX | File | Đích |
|---|---|---|---|
| 1.3.17 | DONE_WITH_CARRY_OVER | `040`, `041`, `042`, `043` | `plugin/carousel/` |
| 1.3.18 | DEFERRED_WITH_CARRY_OVER | `045` | `plugin/carousel/` |
| 1.3.18 | DEFERRED_WITH_CARRY_OVER | `046` | `theme/loading/` |
| 1.3.19 | DEFERRED_WITH_CARRY_OVER | `048`, `050`, `051` | `plugin/sidebar/` |
| 1.3.19 | DEFERRED_WITH_CARRY_OVER | `052` | `plugin/carousel/` |
| 1.3.19 | DEFERRED_WITH_CARRY_OVER | `053` | `plugin/editor-frames/` |
| 1.3.19 | DEFERRED_WITH_CARRY_OVER | `055` | `plugin/spacer/` |
| 1.3.19 | DEFERRED_WITH_CARRY_OVER | `057` | `plugin/content-actions/` |
| 1.3.20 | DONE_WITH_CARRY_OVER | `049`, `061` | `plugin/category/` |
| 1.3.20 | DONE_WITH_CARRY_OVER | `059`, `060` | `woocommerce/archive/` |
| 1.3.22 | DONE_WITH_CARRY_OVER | `067` | `theme/product/` |
| 1.3.22 | DONE_WITH_CARRY_OVER | `076`, `077` | `plugin/pdp/` |
| 1.3.25 | DONE_WITH_CARRY_OVER | `084`, `092` | `plugin/convention/` |
| 1.3.25 | DONE_WITH_CARRY_OVER | `089`, `090` | `plugin/hover-marker/` |

Câu carry ghi vào INDEX, không xóa:

- 1.3.17: gói C/D và editor preview còn treo sang 1.3.18. `045` header vẫn nói implementation editor chưa bắt đầu; file vẫn chuyển vì thuộc 1.3.18.
- 1.3.20: CG/DS, AM1/AL/AR/AC còn trong carry register. `059` thân vẫn nói Blog và Archive M2 chưa start.
- 1.3.22: human tạm PASS, rework 1.4.x còn ghi trong `076`/`077`.
- 1.3.25: PCA/WP6 và runtime PASS chưa đóng. `092` thân nói WP5 chưa làm.
- 1.3.19: DS/TD/S19/SR2 chưa runtime PASS. `054` không thuộc bảng này.

`054` ở lại root: header «chờ chốt Q1–Q3, chưa triển khai visual controls».

### E. Source đã viết, thiếu PASS — luật 4, status DONE (15)

| File | Đích | Ghi INDEX một câu |
|---|---|---|
| `091_HEADING_FONT_SCOPE_H1_H3_REPAIR_PLAN.md` | `theme/typography/` | Lát theme `IMPLEMENTED` (`4d93e93`). E2E còn ở `094`, file đó IN PROGRESS, không chuyển |
| `095` | `plugin/step-slider/` | Source đã viết 2026-11-26. Onsite chưa PASS → luật 4 |
| `096` | `plugin/button-hover/` | `SOURCE DONE 2026-11-30`. Câu pop chưa code là việc của `109`, và `109` cũng chuyển |
| `098`, `099`, `102` | `plugin/step-slider/` | Overlay step-slide, source đã viết |
| `103` | `plugin/step-slider/` | JSON export, source đã viết |
| `104` | `plugin/seo/` | Alt/title lúc upload, source đã viết. Acceptance «Chưa làm» → luật 4 |
| `105` | `theme/typography/` | 6XL/7XL source đã viết. `customFontSize` để 1.4.x nằm ngoài source này |
| `106` | `plugin/step-slider/` | Contained logo, source viết cùng plan |
| `107`, `108`, `109` | `plugin/button-hover/` | Header `SOURCE DONE 2026-11-30`. `107` mục 6 pop đã tách sang `109` |
| `110` | `plugin/step-slider/` | Pre-init, source 2026-12-01. Không thuộc MB-01–MB-09 nên không bị luật giữ 1.4.0 |
| `113` | `theme/patterns/` | «SOURCE ĐÃ VIẾT 2026-12-03». Không thuộc acceptance 1.4.0 |

### F. Sáu plan số cũ — human duyệt 2026-12-11 (6)

Đã vào tập chuyển. Không còn ở mục chờ. Status INDEX: `superseded`. Đích đầy đủ dưới `archived/`.

| File | Đích | Vì sao |
|---|---|---|
| `001_VERSION_0_7_0_BRAND_PROFILE_PLANNING.md` | `.context/planning/archived/theme/brand/` | Mốc 0.7.0 đã đóng bằng quote form |
| `002_VERSION_1_1_0_VISUAL_GOVERNANCE_PLANNING.md` | `.context/planning/archived/theme/brand/` | Mốc 1.1.0 đã đóng bằng layout blocks. Hướng 2.0 nằm ở plan 013, 013 ở lại root |
| `006_VERSION_1_1_0_PRODUCT_PAGE_SIDEBAR_PLANNING.md` | `.context/planning/archived/theme/product/` | Trang product làm sau ở 1.3.22. Tên file là 1.1.0 |
| `007_VERSION_0_7_1_SKVN_ADAPTIVE_GRID_PLANNING.md` | `.context/planning/archived/theme/layout/` | Mốc 0.7.1 đã dùng cho quote handoff |
| `008_FUTURE_CANDIDATE_GUTENBERG_TURBO_PLANNING.md` | `.context/planning/archived/plugin/migration/` | Tên Supercharger đã bị Marine Blocks thay. Plan 047 ở lại root |
| `038_VER_1_3_7_COLLECTION_CAROUSEL_VISUAL_LOCK_PLANNING.md` | `.context/planning/archived/plugin/carousel/` | Mốc 1.3.7 đã đóng bằng plan 028. Header vẫn ghi chờ lệnh làm; human vẫn cho đưa vào |

Cộng planning trong bảng A–F: 16 + 3 + 13 + 24 + 15 + 6 = 77.

## Ideation → `promoted/<feature>/` (6)

Không có thư mục `confirmed`. Owner nằm cột INDEX. Cả sáu file bị gitignore: move filesystem, blame ghi «không có git history». `README-claude.md` sửa path ở phase 3, không xóa entry.

| File | Feature | Status INDEX | Owner | Vì sao không ở lại |
|---|---|---|---|---|
| `blog-sidebar-content-settings.md` | `blog` | promoted | theme | Index `promoted`. Decision đóng ở `docs/decisions/archived/`. Header file vẫn `status: open` — lấy index |
| `hero-slider-transparent-fill-1.4.x.md` | `slider` | promoted | plugin | Header `promoted` sang tension 2026-11-25. Tension vẫn OPEN; chuyển file không đóng tension |
| `page-content-container-centering.md` | `layout` | promoted | theme | Header `promoted` sang tension 2026-11-25, tension vẫn OPEN |
| `button-hover-diagnosis.md` | `button-hover` | confirmed | plugin | Index `confirmed`. Plan `033` đã trong bảng chuyển. Không có thư mục confirmed nên ngồi cạnh promoted |
| `hero-slide-background-focal.md` | `slider` | confirmed | plugin | Index `confirmed`. Plan `069` chuyển theo 1.3.21 |
| `step-slider-preinit-stack-quality-old.md` | `step-slider` | confirmed | plugin | Index `confirmed`. Plan `110` chuyển theo luật 4. Mục «Đã loại» trong thân là phương án bị loại, không đổi status file |

### `rejected/` — chưa tạo

Đích khi có file: `docs/ideations/rejected/<feature>/` và `docs/ideations/rejected/INDEX.md`. `README-claude.md` ghi `skvn-canvas-color-spec.md` là đã loại bỏ 2026-12-03. Lần liệt kê `docs/ideations/` ngày 2026-12-11 không thấy file. Không bịa path, không tạo `rejected/` rỗng.

Các phiếu `step-slider-phase1/` và `step-slider-phase2/` có chữ «Đã loại» cho từng phương án. Đó không phải H1 của file. Để nguyên.

## Proposal (1)

| File | Đích | Status |
|---|---|---|
| `032_SLIDER_PARALLAX_1_3_6_PROPOSAL.md` | `.context/proposals/archived/plugin/slider/` | superseded |

Draft trước plan `032`. Milestone 1.3.8 DONE. Không có git history.

## Giữ live

### Planning — 47 file còn mở hoặc đang làm

**1.4.0 và typography đang viết:** `047`, `112`, `114`, `116`, `094`.

**Wave Tuning và nhánh hiện tại:** `INDEX-MARINE-BLOCKS-WAVE-TUNING.md`, `ipsum-child-theme-prompt-wave-tuning.md`, `wave-tuning-migration-report.md`, `WAVETUNING-001-analysis-ipsum-vs-generatepress.md`, `WAVETUNING-001-answers-2026-12-09.md`, `WAVETUNING-001-checklist.md`, `WAVETUNING-001-plan.md`, `WAVETUNING-001-review-branch-2026-12-10.md`, `WAVETUNING-002-post-content-width-research-2026-12-10.md`, `WAVETUNING-003-heading-font-elements-fix-2026-12-10.md`, `118`.

**Chưa start hoặc còn là việc tương lai:** `001`, `002`, `003`, `005`, `006`, `007`, `008`, `009`, `010`, `012`, `013`, `014`, `022`, `027`, `037`, `039`, `054`, `056`, `058`, `064`, `065`, `066`, `078`, `085`, `087`, `091_FUTURE_CANDIDATE_1_4_X_MARINE_SETTINGS_UX_REORGANIZATION_PLANNING.md`, `093`, `097`, `100`, `115`, `117`.

`091` heading không nằm danh sách này. File settings UX cùng số 091 thì có.

### Không chuyển vì header — 6 file, đã chốt, không phải câu hỏi mở

| File | Câu header | Vì sao luật 4 không áp |
|---|---|---|
| `026` | Milestone 1.3.6 «đang active»; trục B deferred sang 1.3.8 | History: CARRIED_WITH_SCOPE_DEBT, không nằm danh sách carry human cho chuyển. Umbrella chưa phải một việc đã ship |
| `038` | `PLANNING — waiting human demo data + làm B` | Chưa có lệnh làm. 1.3.7 DONE không kéo theo visual lock này |
| `071` | `Planning only — chưa sửa tới lệnh Tiến hành` | Chưa có source `overlayColor`. Không phải onsite pass |
| `073` | `Chỉ research. Chưa sửa runtime.` | Research, không có source |
| `074` | `Chỉ research. Chưa sửa runtime` | Research. Câu «075 chưa code» trong thân là cũ; `075` vẫn chuyển |
| `080` | `chưa start; chưa SemVer; không code` | Header cấm. Không lấy câu source ở AGENTS để ghi đè header của chính plan |

### Ideation để nguyên (58)

Mọi file markdown ideation không có trong bảng 6 file `promoted/`. Gồm:

- Index `README-claude.md`.
- Bốn file tracked: `coding-convention-building/coding-convention-digest.md`, `megamenu/README.md`, `svg-maps/README.md`, `svg-maps/bao-cao-tong-hop-ban-do-tuong-tac.md`.
- `pdp-related-theme-plugin-independence.md`: index `confirmed` dạng debt, «làm chi tiết sau rename 1.4.0». 1.4.0 đang IN PROGRESS. Plan `076`/`077` vẫn chuyển; ideation này ở lại.
- Cụm `sliders/` (17 markdown), `step-slider-phase1/` (4), `step-slider-phase2/` (2), hai báo cáo `skvn-slider-engine-strategy-*`. Không có plan đã gắn theo luật 8.
- `docs/ideations/archive/` (3 file Woo).
- Các ý `open` hoặc chưa promote: quote 1.4.4, responsive type (plan `116` đang sống), hero FSE (plan `118` đang sống), JSON export research (plan `103` chuyển nhưng ideation vẫn `open`, không phải promoted/confirmed), layout-unit, future milestones, product tab, product architecture, megamenu, svg-maps, rotating-heading, và các file không có nhãn promoted/rejected/confirmed-đã-có-plan.

### Proposal để nguyên (2)

`GOVERNANCE_SPLIT_PROPOSAL.md` (file nói chưa phải protocol). `proposal-layout-blocks.md` (plan `003` / 1.4.2 vẫn PENDING).

### Research, task, demo

Ba file `docs/research/` ở lại. `docs/tasks/slider-parallax-timing-fix-1.3.8-patch.md` ở lại: không có dòng source-done, và demo-prep cùng mùa còn nói bug parallax. Tám markdown `docs/demo-prep/` ở lại: lịch demo, không phải plan có source.

## Chờ human chốt — Step Slider 1.3.24

Đây là danh sách duy nhất còn đợi human. Phase 2 không chuyển các file này. Nếu human sau đó nói chuyển, đích đều là `plugin/step-slider/`, status INDEX lấy đúng câu còn mở, không ghi DONE giả.

| File | Còn mở (đúng cụm header) | Đích nếu sau này được chuyển |
|---|---|---|
| `018_VERSION_1_3_10_FULLSCREEN_STEP_SLIDER_PLANNING.md` | Header vẫn «Status: **PLANNED — chưa start**» và «implementation chưa start», trái milestone 1.3.24 DONE. O08-E «Chưa chốt ngưỡng» | `plugin/step-slider/` |
| `079_VER_1_3_24_FULLSCREEN_STEP_SLIDER_EXECUTION_PLAN.md` | «Chưa PASS runtime, chưa lệnh code giai đoạn 2.» Giai đoạn 2 (autoplay/loop) không chỉ là thiếu dấu PASS | `plugin/step-slider/` |
| `081_VER_1_3_24_STEP_SLIDER_FRONTEND_VISUAL_PLAN.md` | «Chưa tự coi là lệnh code. Khi human nói làm, làm đúng mục Việc» | `plugin/step-slider/` |
| `082_VER_1_3_24_STEP_SLIDER_EDITOR_UI_PLAN.md` | «Plan này chỉ mô tả khung soạn thảo. Không code». Code được giao cho `086` khi «được lệnh code» | `plugin/step-slider/` |
| `083_VER_1_3_24_STEP_SLIDER_SETTINGS_PARITY_PLAN.md` | «Status: **PLANNING**». Phase A có source, nhưng SS-SET-07 «Chưa implement» và «khi có lệnh code» | `plugin/step-slider/` |

`086` và `088` không nằm bảng này. Chúng ở nhóm C.

## Việc plan này không làm

- Không `git mv`, không tạo thư mục, không sửa thân plan/ideation/proposal khác.
- Không đổi `MILESTONES.md`, `AGENTS.md`, `GLOBAL.md`.
- Không bump version.
- Không xóa plan 111. Chỉ đề xuất chuyển.
- Không chuyển Wave Tuning, `047`, `112`, `114`, `116`, `118`, `094`.
- Không chuyển 5 file Step Slider ở mục chờ.
- Không tạo `docs/ideations/closed/` và không tạo `rejected/` khi chưa có file.
- Không đụng `docs/ideations/archive/`.

## Rủi ro

Phase 3 mới sửa link. Đợt này không sửa.

| Chỗ | Vì sao nặng |
|---|---|
| `AGENTS.md` | Trỏ `047` (ở lại) và nhiều plan sắp chuyển: `055`, `076`, `078` (ở lại), `080` (ở lại), `089` |
| `.context/MILESTONES.md` | Carry register trỏ `049`, `055`, `057`, `059`, `060`, `066` (ở lại), `076`, `078`, `089` |
| `.context/GLOBAL.md` khoảng dòng 57 và danh sách plan trong `[manual]` | Đang dạy đưa plan xong vào `planning/archived/` |
| `.context/README.md` mục Planning | Cùng luật `archived/` |
| `.context/planning/archived/README.md` | Sau phase 2 mọi path plan trong bảng này chết. Phase 3 đổi file index này thành đoạn trỏ `archived/INDEX.md`. Không sửa plan đã chuyển |
| `.context/modules/` | Chưa mở từng file. Phase 3 grep `planning/` trong ba module |
| `docs/decisions/README.md` | Trỏ `047` (không gãy). Decision khác có thể trỏ plan sắp chuyển |
| Link trong plan còn sống | Sửa ở file còn sống. Không sửa thân file đã chuyển. `074` ở lại nhưng trỏ `075` sắp chuyển |
| `docs/testing/` và `docs/workflows/prompts/` | Phase 3 grep số plan |
| `docs/ideations/README-claude.md` | Sửa path 6 dòng promoted/confirmed. Không xóa entry. Không sửa thân 6 file |
| File gitignored | Ideation và proposal không có blame |

`git grep` trước phase 3, tối thiểu: `planning/archived/`, `planning/049_`, `planning/055_`, `planning/076_`, `planning/089_`, `planning/111_`, `button-hover-diagnosis.md`, `blog-sidebar-content-settings.md`.

## Thứ tự thực thi sau

Năm câu đã chốt. Không đợi thêm để chuyển 78 file. Năm file Step Slider chỉ chuyển sau một câu trả lời riêng.

**Phase 1.** Tạo đúng cây ở mục «Cây đề xuất», gồm INDEX. Mỗi dòng bảng chuyển có cột `Chưa chuyển`. Không tạo `rejected/`. Không di chuyển file.

**Phase 2.** `git mv` file planning tracked. Move filesystem cho 6 ideation và 1 proposal. Không sửa byte file vừa chuyển. Không đụng `018`, `079`, `081`, `082`, `083`. Cập nhật INDEX thành `Đã chuyển`. `planning/archived/` sau bước này chỉ còn `README.md`.

**Phase 3.** Sửa path ở mục Rủi ro, kèm ghi chú ngắn trên link trong file còn sống. `archived/README.md` thành pointer tới `archived/INDEX.md`. Một câu trong `GLOBAL.md` và `.context/README.md`: plan đã làm nằm ở `planning/archived/<owner>/<feature>/`. Ideation đã promote nằm ở `docs/ideations/promoted/<feature>/`. Không viết lại thân file đã chuyển. Không đụng luật SemVer của tên file planning.

Khi một tính năng bị loại bỏ sau này: vẫn không xóa doc. Thêm `đã loại bỏ` và ngày vào H1, rồi `git mv` với status `rejected` (plan) hoặc vào `rejected/<feature>/` (ideation).

## Đã chốt 2026-12-11

1. **Carry thì vẫn chuyển.** Plan của 1.3.17, 1.3.20, 1.3.22, 1.3.25 (`DONE_WITH_CARRY_OVER`) và 1.3.18, 1.3.19 (`DEFERRED_WITH_CARRY_OVER`) vào cây mới dù carry register còn trỏ file. Phase 3 sửa link. INDEX giữ nhãn carry, không ghi DONE giả.
2. **1.3.24 chuyển nếu header đã khóa.** Đọc lại `018`, `079`, `081`, `082`, `083`, `086`, `088`. `086` và `088` vào bảng chuyển, status DONE, `plugin/step-slider/`. Năm file kia chờ human, chưa được phép chuyển.
3. **Thiếu dấu PASS, source đã có, thì coi là đã test.** Nhóm `091` heading, `095`, `096`, `098`, `099`, `102`, `103`, `104`, `105`, `106`, `107`, `108`, `109`, `110`, `113` chuyển, status DONE. Header `chưa start` / `FUTURE_CANDIDATE` chưa có source / `chưa lệnh code` / research thì không áp. `071` không có source overlay. `073`/`074` là research. `026` không thuộc câu 1. `038` human duyệt chuyển riêng ngày 2026-12-11 (mục F). Không đụng Wave Tuning, `047`, `112`, `114`, `116`, `118`, `094`.
4. **Ideation không dùng `closed/`.** `promoted/<feature>/` và `rejected/<feature>/` (human 2026-12-11 yêu cầu tên thư mục tiếng Anh; `rejected` là từ status trong `README-claude.md`). Cấp 1 là status, cấp 2 là feature, owner ở INDEX. `confirmed` đã có plan chuyển thì ngồi trong `promoted/` với status `confirmed`. `confirmed` mà 1.4.x còn sống (`pdp-related`) thì để nguyên. Không có plan dính thì để nguyên, gồm cả `sliders/`. `docs/ideations/archive/` giữ là Woo Archive.
5. **019, 023, 025 vào cây mới.** `019` → `plugin/slider/`, status `FUTURE_CANDIDATE`. `023` → `plugin/core-control/`, status `PENDING` (Copy/Paste chưa ship, 1.3.4 vẫn PENDING). `025` → `theme/post/`, status `PLANNING` (MILESTONES 1.3.5 vẫn PLANNING).
6. **Feature folder Why Choose Us.** Human 2026-12-11 đổi feature folder `why-choose-us` thành `patterns`. Plan `113` nằm ở `.context/planning/archived/theme/patterns/`. Owner vẫn là `theme`.
7. **Tên thư mục.** Human 2026-12-11 chốt tên thư mục tài liệu đã xong là `archived`; `archive` và `archives` trong plan này đổi theo, trừ `docs/ideations/archive/` (nghiên cứu Woo).
8. **Sáu plan số cũ.** Human 2026-12-11 duyệt `001`, `002`, `006`, `007`, `008`, `038` vào tập chuyển. Đường dẫn viết bằng `archived/`. Chi tiết ở mục F.
9. **Onsite 2026-12-11, đợt hai.** Human archive carry 1.3.19–1.3.20, pass 080, pass hover marker với nợ animation tới 1.4.4, pass 094.

## Đề xuất thêm 2026-12-11 — plan số cũ còn ở root

Bucket A đã chốt 2026-12-11. Sáu file đó nằm ở mục F, đã tính vào số 84, không còn chờ. Ảnh human chụp root `.context/planning/`. `006` trên ảnh trông như `1.0.0`; file thật là `1.1.0`. `047` và `039` giữ.

### A. Đã chốt — xem mục F

`001`, `002`, `006`, `007`, `008`, `038`.

### B. Giữ

| File | Version trên tên | Milestone tìm được | Vì sao một câu |
|---|---|---|---|
| `003_VERSION_1_1_0_LAYOUT_BLOCKS_PLANNING.md` | 1.1.0 | 1.1.0 `DONE — VALIDATION DEFERRED`. Header bổ sung: validation là 1.4.2, `PENDING`, source card đã có | Vẫn là plan sống của 1.4.2, không phải header future của mốc đã xong |
| `005_VERSION_2_0_0_FOOTER_BUILDER_PLANNING.md` | 2.0.0 | Header: Future Candidate, hướng lúc tách GeneratePress | 2.0.0 chưa start |
| `009_VERSION_1_6_0_SKVN_SURFACE_PRESETS_PLANNING.md` | 1.6.0 | MILESTONES `PENDING` | 1.6.0 chưa start |
| `010_VERSION_1_7_0_FRONT_PAGE_TRANG_CHUYEN_DOI_SO_PLANNING.md` | 1.7.0 | MILESTONES `PENDING` | 1.7.0 chưa start |
| `012_VERSION_3_0_0_PAGE_DISPLAY_DECOUPLING_PLANNING.md` | 3.0.0 | Header: planning | 3.0.0 chưa start |
| `013_VERSION_2_0_0_TO_3_0_0_STANDALONE_BLOCK_THEME_PLANNING.md` | 2.0.0–3.0.0 | Header: planning. MILESTONES vẫn nhắc khi tách GeneratePress | 2.0.0 chưa start; file này là plan sống của hướng đó |
| `014_VERSION_1_X_SKVN_ELEMENT_CPT_PLANNING.md` | 1.x trước 2.0 | Header: `planning`, chưa start | Không gắn một mốc đã DONE |
| `022_FUTURE_CANDIDATE_SLIDER_EXTENSION_API_PLANNING.md` | 2.x | Header: `FUTURE CANDIDATE` | 2.x chưa start |
| `026_VER_1_3_6_BLOCK_EDITOR_UX_AND_SLIDER_PARALLAX_PLANNING.md` | 1.3.6 | History: `CARRIED_WITH_SCOPE_DEBT`, không phải DONE | Umbrella còn nợ; đã chốt trước đó là không chuyển |
| `027_VERSION_1_5_0_WOO_CATALOG_PLUGIN_PLANNING.md` | 1.5.0 | MILESTONES `BRAINSTORM / PLANNING IN PROGRESS` | 1.5.0 chưa start |
| `037_VER_1_5_3_TOC_BLOCK_AND_SHORTCODE_PLANNING.md` | 1.5.3 | Header: `PLANNED` | 1.5.3 chưa start |
| `039_ROADMAP_C_B2B_TOOLKIT_CAROUSEL_FIRST_PLANNING.md` | roadmap | Vẫn là bản đồ stack | Giữ, không phải plan của một mốc đã đóng |
| `047_VER_1_4_0_MARINE_BLOCKS_MIGRATION_PLANNING.md` | 1.4.0 | `IN PROGRESS` | Current. Giữ |
| `054_DESIGN_SIDEBAR_VISUAL_CONTROLS_PLAN.md` | none | Header: chờ chốt Q1–Q3, chưa triển khai | Chưa start |
| `056_FUTURE_CANDIDATE_BLOCK_INSERTER_ORGANIZATION.md` | 1.4.x TBD | MILESTONES `PLANNED — chưa start` | Chưa start |
| `058_FUTURE_CANDIDATE_EDITOR_CONTEXT_MENU_AFTER_2_0.md` | sau 2.0 | Header: `Deferred` | Chưa start |
| `064_FUTURE_CANDIDATE_BRAND_KIT_COLOR_SYSTEM.md` | none | Header: `FUTURE CANDIDATE`, chưa start | Chưa start |
| `065_FUTURE_CANDIDATE_CATEGORY_PICKER_UI_REDESIGN.md` | none | Header: `FUTURE CANDIDATE`, chưa start | Chưa start |
| `066_FUTURE_CANDIDATE_GROUP_ISLAND_BLOCK.md` | 1.4.x TBD | Header: chưa SemVer, chưa start | Chưa start |
| `071_VER_1_3_21_SLIDE_OVERLAY_COLOR_PLAN.md` | 1.3.21 | 1.3.21 `DONE`. Header: `Planning only — chưa sửa` | Không có source `overlayColor`. Không coi là đã test |
| `073_VER_1_3_21_PARALLAX_TRANSLATE_EDGE_RESEARCH.md` | 1.3.21 | 1.3.21 `DONE`. Header: `Chỉ research. Chưa sửa runtime` | Research, không có source |
| `074_VER_1_3_21_SLIDER_TEXT_ANIMATION_RESEARCH.md` | 1.3.21 | 1.3.21 `DONE`. Header: `Chỉ research` | Research. Plan làm thật là 075, đã chuyển |

### C. Cần human nhìn

Không có. Các file số cũ hoặc khớp mốc đã đóng (A), hoặc vẫn là việc chưa start / plan sống của mốc phía trước (B).

## Đã đọc

Không đọc hết thân mọi plan.

Lượt đầu: Chỉ mục `CONVENTION.md` và mục 0.1–0.4; `GLOBAL.md` đến mục planning; `MILESTONES.md` các heading status và carry; `MILESTONES_HISTORY.md` heading và đoạn 1.3.6; `archived/README.md`; `docs/decisions/README.md` phần cấu trúc; `docs/ideations/README-claude.md`; liệt kê tên file planning, ideation, proposals. Không đọc `wp-content/`.

Lượt chốt 2026-12-11, header (khoảng 40–80 dòng, xa hơn khi status nằm sau):

- Step Slider: `018`, `079`, `081`, `082`, `083`, `086`, `088`.
- Nhóm source: `091` heading, `095`, `096`, `098`, `099`, `102`, `103`, `104`, `105`, `106`, `107`, `108`, `109`, `110`, `113`.
- Ngoại lệ: `026`, `038`, `071`, `073`, `074`, `080`.
- Archives lệch: `019`, `023`, `025`.
- `README-claude.md` lại, cộng grep status `promoted` / `rejected` / `đã loại bỏ` trên `docs/ideations/**/*.md`. File `skvn-canvas-color-spec.md` không có trên đĩa.

Lượt plan số cũ còn ở root, 2026-12-11: H1 và dòng Status khoảng 30–60 dòng đầu của `001`, `002`, `003`, `005`, `006`, `007`, `008`, `014`. Các file `009`, `010`, `012`, `013`, `022`, `026`, `027`, `037`, `038`, `039`, `047`, `054`, `056`, `058`, `064`, `065`, `066`, `071`, `073`, `074` dùng header đã đọc ở lượt trước, đối chiếu lại status trong `MILESTONES.md` và heading `0.7.0`, `0.7.1`, `1.0.0`, `1.1.0` trong `MILESTONES_HISTORY.md`. Không đọc hết thân.

Không chạy build, lint, WP-CLI, hay commit. Không `git mv`.

## Onsite human chốt PASS 2026-12-11

Sáu mục dưới đây human đóng. Không sửa `MILESTONES.md` hay runbook trong lượt này. Plan 029 đã nằm trong `archived`. Không đánh PASS cho plan `094`.

| # | ID | Milestone | Lời human | Nguồn |
|---|---|---|---|---|
| 1 | Font heading / typography scope | 1.3.6 | Đã xong. Theme FSE thì có thể tùy chỉnh. | `docs/testing/typography-scope-isolation-1.3.6.md` dòng 6, trước đó «chờ human verify onsite/local». Status ghi ở đây: **PASS**, human 2026-12-11 |
| 2 | Flank controls `‹ pagination ›` | 1.3.11 | Pass. Các vị trí khác không vỡ | `docs/testing/onsite-slider-flank-controls-1.3.6.md`; `MILESTONES.md` khoảng dòng 657–662 |
| 3 | Hover nút trong Slider và trên card collection | 1.3.11 | Pass | `docs/testing/onsite-button-hover-1.3.7.md`; `MILESTONES.md` khoảng dòng 665–670 |
| 4 | Product/Post Grid và Carousel, dữ liệu thật | 1.3.11 | Đang dùng trên trang thật, tính là Pass | `docs/testing/onsite-dynamic-collections-1.3.3.md`; `MILESTONES.md` khoảng dòng 673–675 |
| 5 | Logo lúc tải và fade chuyển trang, LDR-01–09 | 1.3.18 | Ổn, tính là Pass. Trang `https://minhhaifishery.com/home/` | `MILESTONES.md` dòng 82; `docs/testing/site-loading-navigation-ux-hotfix-1.3.18.md` |
| 6 | Mũi tên carousel căn giữa | 1.3.18 | Pass | `MILESTONES.md` dòng 59, «Arrow centering source chờ onsite» |

## Onsite chưa PASS — chờ human chốt 2026-12-11

Còn **2** nhóm, cả hai thuộc 1.1.2. 1.3.21 carry đã waived. Carry 1.3.19–1.3.20, icon sidebar 080, hover marker WP6 và plan 094 đã được human đóng ở mục dưới. Chưa commit.

### 1.1.2 — PENDING

- Quote data-flow từ trang sản phẩm / card / block. Runbook `docs/testing/onsite-quote-flow-0.7.0.md` và `onsite-quote-flow-0.7.1.md`. Trạng thái: checkbox chưa tick. `MILESTONES.md` khoảng dòng 200–201.
- Map block nhìn thấy trên trang map. Runbook `docs/testing/onsite-map-block-1.1.2.md`. Trạng thái: checkbox chưa tick. `MILESTONES.md` khoảng dòng 202 và 210.

## Carry 1.3.19–1.3.20 đã archive 2026-12-11

Human đóng carry onsite này bằng cách archive. Sẽ có một thiết kế tổng quát kiểu Rank Math sau này. Đây là ghi chú, không mở milestone mới và không code.

Đã đóng, không còn «chưa PASS»: geometry Category, geometry Woo Archive, sidebar DS/TD, S19/SR2, khung editor CP/EF, Responsive Spacer, Content Actions. Các plan `048`, `049`, `050`, `051`, `052`, `053`, `055`, `057`, `059`, `060`, `061` đã nằm trong `archived/` từ trước, không chuyển lại. `054` còn ở root thì chuyển vào `archived/plugin/sidebar/`, status `superseded` (header có thể vẫn ghi chưa build).

## Ghi chú 1.4.4

Hover animation của hover marker đang sai. Human 2026-12-11 chốt pass onsite cho nút primary, white, text, newsletter và CTA Step Slider. Sửa khi tới 1.4.4. Không sửa trong lượt này. Plan `084`, `089`, `090`, `092` đã nằm trong `archived/`, không chuyển lại.

## Icon sidebar và 094 — human Pass 2026-12-11

- `080`: hover và lúc sidebar đang mở, Pass. Source `wp-content/plugins/marine-blocks/src/design-sidebar/sidebar-icon.tsx`. Đích `archived/plugin/sidebar/`. Status `DONE`.
- `094`: font heading và chữ hero slider, Pass. Đích `archived/theme/typography/`. Status `DONE`. Câu trước đó «094 chưa được gọi tên» hết hiệu lực.

### Không phải test, vì chưa code

`079` «chưa lệnh code giai đoạn 2». `081` «Chưa tự coi là lệnh code». `082` «Không code». `083` «PLANNING», SS-SET-07 «Chưa implement». `085` «PLANNING — chưa lệnh code».

Lượt 2026-12-11 sau commit `565ef22`: liệt kê mọi markdown ở root `.context/planning/`. Đọc lại header `079`, `081`, `082`, `083`, `080`, `085`, `094`, `100`, `114`, `118`. Bảy file human gọi đã xong vẫn nằm ở root.

## Human 2026-12-11: 7 file đã xong, phần root còn lại đối chiếu milestone

Chờ chuyển. Chưa commit. Chưa `git mv`. Human chốt bảy file là đã xong. Status lúc chuyển: `DONE`.

| File | Đích | Vì sao |
|---|---|---|
| `003_VERSION_1_1_0_LAYOUT_BLOCKS_PLANNING.md` | `.context/planning/archived/plugin/layout/` | Layout blocks. Human nói đã xong |
| `014_VERSION_1_X_SKVN_ELEMENT_CPT_PLANNING.md` | `.context/planning/archived/plugin/element/` | Element CPT thuộc plugin. Human nói đã xong |
| `018_VERSION_1_3_10_FULLSCREEN_STEP_SLIDER_PLANNING.md` | `.context/planning/archived/plugin/step-slider/` | Contract Step Slider. Human nói đã xong |
| `071_VER_1_3_21_SLIDE_OVERLAY_COLOR_PLAN.md` | `.context/planning/archived/plugin/slider/` | Overlay slide. Human nói đã xong |
| `073_VER_1_3_21_PARALLAX_TRANSLATE_EDGE_RESEARCH.md` | `.context/planning/archived/plugin/slider/` | Research parallax. Human nói đã xong |
| `074_VER_1_3_21_SLIDER_TEXT_ANIMATION_RESEARCH.md` | `.context/planning/archived/plugin/slider/` | Research animation chữ. Human nói đã xong |
| `026_VER_1_3_6_BLOCK_EDITOR_UX_AND_SLIDER_PARALLAX_PLANNING.md` | `.context/planning/archived/plugin/slider/` | Umbrella editor/parallax. Human nói đã xong |

### Root còn lại — Nên chuyển

Không có. Ngoài bảy file trên, không file nào ở root vừa đóng mốc vừa có source mà chỉ thiếu dấu PASS.

### Root còn lại — Giữ

Version phía trước hoặc chưa start: `005` (2.0), `009` (1.6.0), `010` (1.7.0), `012` (3.0), `013` (2.0–3.0), `022` (2.x), `027` (1.5.0), `037` (1.5.3), `054`, `056`, `058`, `064`, `065`, `066`, `078`, `080` («chưa start»), `085` («PLANNING — chưa lệnh code»), `087`, `091` settings, `093`, `097`, `100` («Chưa sửa»), `115` (1.4.1), `117` (1.4.5).

Đang làm hoặc roadmap: `039`, `047`, `094` (IN PROGRESS), `112`, `114` («PLANNED — chờ agent implement»), `116`, `118` (source đã bắt đầu, chưa PASS). Mọi file `WAVETUNING-*`, `INDEX-MARINE-BLOCKS-WAVE-TUNING.md`, `ipsum-child-theme-prompt-wave-tuning.md`, `wave-tuning-migration-report.md`, và chính file plan này.

`079`, `081`, `082`, `083` giữ vì header chưa khóa, dù 1.3.24 DONE. Human không đưa bốn file này vào danh sách đã xong.

- `079`: «Chưa PASS runtime, chưa lệnh code giai đoạn 2.»
- `081`: «Chưa tự coi là lệnh code.»
- `082`: «Plan này chỉ mô tả khung soạn thảo. Không code.»
- `083`: «Status: PLANNING» và «Chưa implement» cho SS-SET-07.

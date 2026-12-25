# Tensions — Active

## [2026-11-15 15:34] | theme, woocommerce
Tension:    PDP related: panel/option/presenter thuộc plugin, nhưng swap Woo related loop (`wc_get_template_part` + adapter template) thuộc theme — cập nhật plugin không hiện SKVN card; conflict identity Marine Blocks (plugin độc lập theme).
Context:    Human onsite related không đổi sau khi bật Override + Use SKVN related cards. Human chốt pitfall = không cập nhật theme. Yêu cầu lưu phân tích và tension; làm chi tiết sau đổi tên 1.4.0.
Proposal:   1.3.22 giữ theme adapter. Khi start 1.4.0: đọc ideation rồi lập execution plan chuyển hook Woo + adapter vào plugin (B) hoặc hybrid plugin-default + theme override (C). Inventory archive card 060 cùng pattern.
Constraint: Plan 047: "Plugin có styling/runtime riêng, không phụ thuộc WindPress/theme SKVN". MB-06: plugin độc lập theme. A2: Visual/layout → theme. Logic/data → plugin. Plan076 P4 đặt swap trong theme.
Severity:   low
Tags:       theme, woocommerce, blocks, planning
Milestone:  V1 / 1.4.0
Evidence:   Theme `functions.php` require `inc/pdp-related.php`; `add_filter('wc_get_template_part', 'skvn_marine_related_template_part')` chỉ theme. Plugin `pdp-related-settings.php` + `cards.php` không hook Woo related. DP-11 / Pitfall 12.
Default:    Không chuyển hook ngoài plan.
Status:     RESOLVED_ACTIVE
Resolved:   2026-12-22
Decision:   Human 2026-12-22 chốt **B** — hook Woo + adapter template chuyển vào plugin, qua memo `docs/ideations/pdp-related-and-hero-fill-decision-memo-2026-12-22.md` (so sánh A/B/C; A bị loại vì nguyên nhân sự cố là quên deploy theme; C bỏ vì không có consumer override). Execution plan [121](planning/121_VER_1_4_0_PDP_PLUGIN_HOOK_AND_HERO_FILL_3A_EXECUTION_PLAN.md). Archive card 060 inventory ghi trong plan, chưa gộp.

## [2026-11-25 09:48] | slider, blocks, planning
Tension:    Hero slide `backgroundFillMode: transparent` kể cả khi có ảnh nền → class `skvn-slide--fill-transparent` đè gradient hero → first paint trắng + text trước khi ảnh decode. Step Slide đã đúng; classic Slider hero lệch contract đa slider.
Context:    Điều tra vipafood `/home/` (H1 CONFIRMED). Interim loading; defer product fix 1.4.x; ưu tiên 3α + 4D, không 3β làm platform.
Proposal:   3α — helper chung TS/PHP: `fill-transparent` chỉ khi không có ảnh nền; align hero với step-slide; editor preview khớp. 4D — bỏ `@import` Inter khỏi bundle slider. Optional 2B LCP `fetchpriority` sau 3α. Rejected: 3β `:has([complete])` làm platform; overlay-only.
Constraint: AGENTS §Slider shared fill attributes; editor không giấu nội dung; Inter 1.3.1 tension đối chiếu khi implement.
Severity:   low
Tags:       slider, blocks, planning, milestone
Milestone:  V1 / 1.4.x
Evidence:   `docs/testing/hero-slider-white-background-investigation.md` (H1 CONFIRMED); hero PHP gắn transparent không kiểm `has_image`; step PHP đúng; rule CSS `src/slider/style.css`.
Default:    Giữ interim loading khi chưa deploy fix.
Status:     RESOLVED_ACTIVE
Resolved:   2026-12-22
Decision:   Human 2026-12-22 chốt **3α + 4D**. 4D về bản chất đã thoả: grep toàn plugin (`src/`, `build/`, `assets/css/`) 2026-12-22 không còn `@import` nào — chỉ ghi evidence. 2B chưa chốt, để mục chờ trong plan [121](planning/121_VER_1_4_0_PDP_PLUGIN_HOOK_AND_HERO_FILL_3A_EXECUTION_PLAN.md). Breaking note: slide đã lưu `transparent` + có ảnh sẽ hiện gradient dưới ảnh sau deploy — QA hero pages (vipafood `/home/`).

## [2026-11-26 15:03] | blocks, planning
Tension:    Hover Colors của `core/button` đang đổ nền hover lên cả link (fade 0,15s, `background !important`). Human muốn nền dâng từ dưới lên. Hai cách không cùng sở hữu `:hover` background.
Context:    2026-11-26. Human chốt hình theo template Slider Revolution From Soil to Harvest (shape clip `orig: b`, 0% → 100%, 600ms, power3.inOut) và lệnh gắn milestone 1.4.x; `x` chốt khi sang 1.4.
Proposal:   Khi có slot: `::before` mang `--skvn-btn-hover-bg`, clip từ mép dưới. Link giữ nền nghỉ. Không attribute mới, không control mới. Không chen 1.4.0 → 1.4.3 → Inserter. Sửa decision `core-control-core-button-hover.md` trong đợt code.
Constraint: Một owner hover (DP-18 / AP-16). Cascade marker 089/090 phải thắng trước khi đổi rule nền. Plugin CSS đi cùng zip. `prefers-reduced-motion` thì hiện đủ màu, không nhịp dâng. Không `opacity: 0` trên chữ.
Severity:   low
Tags:       blocks, planning, milestone
Milestone:  V1 / 1.4.x
Evidence:   `button-hover.php` rule `background: var(--skvn-btn-hover-bg) !important` và `transition` 0,15s. Template: layer `SR7_2196_1-7433-17`, scene_1 clip `c: 100%` / 600ms / power3.inOut. Plan [096](.context/planning/archived/plugin/button-hover/096_FUTURE_CANDIDATE_1_4_X_CORE_BUTTON_HOVER_FILL_PLANNING.md). Kho MILESTONES §1.4.x Core Button hover fill.
Default:    Không code. Giữ fade nền hiện tại. Không gán 1.4.4. Start chỉ sau khi human chốt `x` và ra lệnh.
Status:     RESOLVED_ACTIVE
Resolved:   2026-11-30
Decision:   Human 2026-11-30: làm ngay, thêm setting Animation trong Hover Colors. `''` giữ fade. `rise` dùng `::before` clip từ dưới lên 600ms, chỉ khi đã có Background. Không gán 1.4.4; stockpile 1.4.x. Source đã viết. Runtime chưa PASS.

> Chỉ chứa `Status: RESOLVED_ACTIVE` entries của milestone hiện tại.
> Agent đọc file này mỗi task, nhưng dùng tag filter để tập trung vào entries liên quan.
> Move sang `TENSIONS_HISTORY.md` chỉ khi human approve milestone transition.

---
## [2026-06-16] | theme, plugin
Tension:    Header Actions ĐÃ render (không còn orphan) — theme `inc/header-actions.php` tồn tại và hook vào `generate_after_header_content`, nhưng cả theme và plugin đều định nghĩa bộ 3 hàm data TRÙNG LẶP cho cùng option `skvn_header_actions`: default/sanitize/getter. Theme render gọi getter của THEME, không gọi getter của plugin — nên plugin getter `skvn_marine_blocks_get_header_actions()` trở thành dead code. Hai hàm sanitize có thể drift riêng lẻ từ nhau, phá vỡ A2 (Logic/data → plugin).
Context:    Verified 2026-07-14 qua source: Theme `inc/header-actions.php`:25-26 `skvn_marine_get_default_header_actions()`, :47-60 `skvn_marine_sanitize_header_actions()`, :90-107 `skvn_marine_get_header_actions()` + render hook line 13 `generate_after_header_content` priority 20. Plugin `modules/header-settings/header-settings.php`:87-98 `skvn_marine_blocks_get_default_header_actions()`, :109-132 `skvn_marine_blocks_sanitize_header_actions()`, :152-168 `skvn_marine_blocks_get_header_actions()` nhưng gọi từ đâu cũng không có. Data flow plugin→option→theme chạy nhưng theme không dùng plugin getter. Hướng thực tế: GP header shell giữ, SKVN actions inject — nhẹ hơn Cấp A gốc (full custom header shell) mà vẫn đạt mục đích.
Proposal:   De-duplication: Khi milestone 1.4.0 bắt đầu, xóa 3 hàm data trùng trong theme `inc/header-actions.php`, giữ lại render + search/CTA logic, cho theme gọi plugin getter `skvn_marine_blocks_get_header_actions()` với `function_exists()` guard + fallback graceful. KHÔNG làm trong giai đoạn demo (mức ưu tiên thấp, technique debt). KHÔNG dùng Cấp A toàn bộ custom header shell (scope không cần thiết, tiêu tốn resource QA).
Constraint: A2: "Visual/layout → theme. Logic/data → plugin." — plugin phải sở hữu default/sanitize/getter độc lập.
            AGENTS.md invariant: "KHÔNG BAO GIỜ sửa file trong themes/generatepress/"
            AGENTS.md: "Mobile: CTA (Request a Quote) luôn visible"
Severity:   low
Tags:       theme, php, planning, editor-governance
Milestone:  V1 / 1.4.1
Scheduling update 2026-11-04: Setup UI và de-dup header-settings đi cùng scope cũ được dời 1.4.0 → 1.4.1; 1.4.0 dành cho Marine Blocks migration. Các mốc 1.4.0 trong Proposal/Decision bên dưới là bản quyết định lịch sử; implementation dùng 1.4.1. Không đổi Status/Resolved hoặc nội dung quyết định de-dup.
Status:     RESOLVED_ACTIVE
Resolved:   2026-07-14
Decision:   Phương án A (de-dup). Khi 1.4.0 bắt đầu: xóa 3 hàm data trùng trong theme `inc/header-actions.php`, cho theme render gọi plugin getter `skvn_marine_blocks_get_header_actions()` với `function_exists()` guard + fallback graceful; giữ render + search/CTA logic ở theme. KHÔNG làm trong giai đoạn demo. KHÔNG dùng Cấp A full custom header shell. Human resolve 2026-07-14.

## [2026-07-12] | slider, editor-governance
Tension:    (T-DEMO-3) Đề xuất demo chỉ dùng parallax Preset (Subtle/Medium/Strong), không dùng/không show Advanced controls (depth/direction/translate/scale/inset) — đi ngược decision reversal 2026-07-01 của human (expose Advanced toggle).
Context:    Parallax còn bug chưa có root cause; Advanced controls nhân test matrix ~8× trong khi thời gian QA trước demo có hạn. Người xem demo không cần thấy Advanced.
Proposal:   Mức tối thiểu (zero code): demo pages chỉ config Preset, demo script không mở Advanced panel. Mức chắc hơn (cần approve riêng): constant tạm ẩn Advanced panel, gỡ sau demo. Không thay đổi decision Rev 1.1 cho product — chỉ giới hạn phạm vi demo. Chi tiết: docs/demo-prep/06-expanded-perspective.md §P3b.
Constraint: Human decision 2026-07-01 (memory: parallax Advanced toggle reversal): "exposed via Advanced toggle" — đề xuất này thu hẹp tạm thời điều human đã chọn.
Severity:   low
Tags:       slider, editor-governance
Milestone:  V1 / 1.3.x demo prep
Evidence:   Advanced controls = 5 biến tự do (depth/direction/translate/scale/inset) → test matrix nở ~8× so với 3 preset; bug parallax chưa có root cause (human confirm 2026-07-12). Tự kiểm chứng ≤3 phút: mở Inspector slider bật Advanced, đếm số control; đối chiếu docs/demo-prep/04 §3 test matrix.
Status:     RESOLVED_ACTIVE
Resolved:   2026-07-14
Decision:   Mức 1 (zero code). Demo pages chỉ config parallax Preset (Subtle/Medium/Strong); demo script KHÔNG mở Advanced panel. KHÔNG ẩn Advanced bằng code — quyết định sản phẩm 2026-07-01 (expose Advanced toggle) giữ nguyên, chỉ giới hạn phạm vi demo. Không dùng Mức 2 (constant ẩn panel). Human resolve 2026-07-14.

## [2026-10-05 00:00] | collection-query-ownership
Tension:    Collection theo hướng A (thin display adapter trên Query Loop/Woo native) hay B (full custom dynamic block tự own query như 1.3.3 hiện tại) — chưa chốt
Context:    Rà soát hướng đi sau khi xác định SKA-block chỉ translate Tailwind HTML thành Gutenberg, WindPress đưa Tailwind vào UI; plugin SKVN tập trung slider + product/post carousel
Proposal:   A: Core/Woo own query, SKVN chỉ làm display adapter (card style B2B, CTA/quote URL, Swiper adapter). B: giữ 1.3.3 full custom (product-collection/post-collection tự query + render PHP)
Constraint: MILESTONES.md §1.3.3: "Product collections own WooCommerce product query... Post collections own WordPress post query"; PLUGIN_SKVN_MARINE_BLOCKS.md Product And Post Collections — custom dynamic blocks, không custom SQL, không dựa Woo experimental API
Severity:   high
Tags:       blocks, woocommerce, milestone, planning
Milestone:  V1 / 1.3.3
Evidence:   MILESTONES.md §1.3.3 acceptance còn nhiều ô trống + QA đẩy sang 1.3.11/1.3.16; T-DEMO-2 trùng scope QA; `wc_get_products` là wrapper mỏng từ 3.0.0 (verify trunk 2026-10-06), khác biệt A/B nằm ở gánh maintenance query/render xung quanh chứ không phải DB schema
Status:     RESOLVED_ACTIVE
Resolved:   2026-10-06
Decision:   Phương án B (full custom). Giữ 1.3.3 custom dynamic blocks tự own query + render PHP; chấp nhận maintenance xung quanh query. Human resolve 2026-10-06.

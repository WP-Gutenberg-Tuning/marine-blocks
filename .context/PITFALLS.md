# PITFALLS.md — SKVN Marine

> Bộ sưu tập lỗi thực tế đã xảy ra trong quá trình phát triển.
> Mục đích: agent và dev đều đọc trước khi làm việc liên quan để tránh lặp lại.
> Không xóa entry — chỉ thêm `Fixed:` khi đã có giải pháp kiến trúc lâu dài.
> Entry đã digest sang CONVENTION (0.5.3 «đã có luật»): giữ stub tại đây; bản đầy đủ chuyển `.context/PITFALLS_ARCHIVE.md`. Không xóa mã DP/AP.

---

## Agent Pitfalls (lỗi quy trình của AI agent)



### AP-14 — Agent không nâng stage Hero vì plan cấm đổi tỷ lệ, và lần đụng chiều cao đã làm vỡ editor

- **Case 2026-11-13:** Human thấy stage Hero trong Slider Editor quá thấp. Ảnh preview chữ lớn sát mép trên và dưới. Không có log chat hay commit nào ghi một lượt đã sửa mỗi `356px` hoặc mỗi `480px` rồi thất bại. Agent trước dừng trước khi sửa, vì nhiệm vụ của họ là bám Concept01, không phải làm stage cao hơn.
- **Vì sao dừng:** Plan 062/063 chốt sàn stage `356px` và bắt buộc có delta của human trước khi đổi tỷ lệ khung. Câu “content được grow, không clip” khiến agent coi ô thấp là đúng mẫu, không phải lỗi. DP-05 ghi lần gắn `max-height: 480px` lên wrapper Slider đã bóp cả rail, stage và footer; lệnh sửa là giữ trần trên chính slide. Sau đó đụng chiều cao trông như mở lại lỗi đã cấm. Rule nhìn thấy nằm ở `assets/css/slider-editor.css`, còn Hero frontend `clamp(30rem, 68vh, 48rem)` bị rule editor ghi đè, nên sửa `style.css` xong editor vẫn y nguyên.
- **Rule:** Sàn Concept01 `356px` nằm ở `assets/css/slider-editor.css` (`.skvn-slider.skvn-slider--editor-focus .skvn-slide--editor`, specificity 0,3,0) và được plan 063 coi là override có chủ đích lên min-height slide. Trần `480px` nằm ở `src/slider/style.css` (`.skvn-slide--hero-max-height`, 0,1,0). DP-05 đã chuyển class này từ wrapper Slider sang `slide/edit.tsx` sau khi gắn ở cha làm hỏng cả editor. Đổi mỗi `480px`, hoặc chỉ nâng `356px` mà không gỡ trần trên selector mạnh hơn, stage vẫn kẹt. Frontend Hero `clamp(30rem, 68vh, 48rem)` không áp vào editor vì rule 356px thắng.
- **Repair:** Human chọn A. Cùng file editor, selector `.skvn-slide--editor.skvn-slide--hero-max-height`: `min-height: 36rem`, `max-height: none`. Rail giữ `356px`. Slide không phải Hero giữ sàn 356px. File editor enqueue sau `style-view` và dùng `filemtime`, không cần build webpack cho rule này.
- **Evidence:** Screenshot editor 2026-11-13, stage hẹp. Plan062 §3 ghi delta. Pitfall 9 trong `docs/debug-casebook/PITFALLS.md`. Chiều cao editor chưa được human đo lại.

### AP-15 — Agent đề xuất / implement màu block bằng hex TextControl thay vì design system WordPress

- **Case 2026-11-18:** Step Slider `progressColor`: source dùng `TextControl` + “Hex only”, agent gợi ý “đủ để code” với `ColorControl` + sanitize hex vì tension `RESOLVED_ACTIVE` 13:36. Human: không theo cách thiết kế WP — marketing không nên gõ hoặc chỉ lấy mã hex; phải bám palette `theme.json` và pattern Inspector giống core/plugin chỗ khác.
- **Lỗi của agent:** (1) Coi “picker + hex” là đủ governance trong khi SKVN/AGENTS và nhiều decision (`blog-sidebar-content-settings`, `footer-appearance-settings`, `onsite-editor-controls-0.8.0`) yêu cầu **preset slug** / `var(--wp--preset--color--*)`, không raw hex trong UI. (2) Không đối chiếu precedent trong repo: `PanelColorGradientSettings` (slide, button-hover), `theme.json` `color.custom: false`. (3) Ghi plan “Phase A = ColorControl hex” và nói đủ spec settings trong khi human chưa duyệt surface control. (4) Tension 13:36 là **ngoại lệ hẹp hai màu** — agent mở rộng thành giải pháp sản phẩm chính mà không nêu xung đột với Editor Controls / design tokens.
- **Rule:** Màu marketing-facing trên block plugin: ưu tiên **slug palette/gradient theme** + `ColorPalette` / `PanelColorGradientSettings` (solid hoặc gradient theo `wp_get_global_settings`), output `var(--wp--preset--color--{slug})` hoặc gradient preset; sanitize allowlist slug. Không `TextControl` / ô “hex only” trừ migration read hoặc human explicit one-off đã ghi decision. Nếu có tension “cho hex” và human sau đó phản hồi design system → **supersede tension**, cập nhật plan, **DỪNG** hex UI. Đọc `wp-content/themes/skvn-marine/theme.json` palette trước khi thêm attribute màu. **Ngoại lệ đã chốt 2026-11-18 muộn:** Step Slider progress (plan 083 §13) không bị câu “DỪNG hex UI” gỡ color picker. Vẫn cấm `TextControl`. Custom progress = picker + hex sanitize, cộng palette slug, và bỏ qua `color.custom` chỉ trên control đó. Fill và màu khác vẫn theo rule này.
- **Repair direction:** Plan 083 §13.1 là spec. Giữ `progressColor`, default `#7ec8e3`. Không tạo `progressColorSlug`, không migrate hex → slug, không đổi default. PHP phải nhận slug và hex. Fill giữ `PanelColorGradientSettings` và không ghi đè cờ theme. Phase A không còn blocked bởi SS-DS-01; vẫn chờ lệnh code. 081 đã có source.
- **Evidence:** `src/step-slider/edit.tsx` `sanitizeProgressHex` + TextControl; `modules/step-slider-render/step-slider-render.php` `sanitize_hex_color`; `.context/planning/archived/plugin/step-slider/083_VER_1_3_24_STEP_SLIDER_SETTINGS_PARITY_PLAN.md` §13; `TENSIONS_ACTIVE.md` 2026-11-18 13:36.
- **Tránh:** Trước task màu block: grep `PanelColorGradientSettings` | `ColorPalette` | `wp--preset--color` trong repo + đọc `AGENTS.md` SKVN Editor Controls. Decision memo / plan phải nêu **WP pattern**, không chỉ “sanitize hex”. Không kết luận “đủ để code settings” khi còn lệch design system.

### AP-16 — Hotfix editor crash đổi UI chrome đã ship (sidebar icon shift) [2026-11-25]

- **Case:** Sau `22370c2` (DP-20, vipafood React #130), tab **Marine Blocks** đóng hiện dashicon `admin-customizer` (human: “cây bút”); mở sidebar đổi sang logo SVG → **shift** trên rail. Trước `22370c2` (từ `42fecd2` plan 080) tab luôn `MarineBlocksSidebarIcon` khi có `iconUrl`.
- **Lỗi của agent:** (1) Giả thuyết “custom icon + useSelect góp #130” → gate `icon = isOpen && …` **trên surface user nhìn mặc định** (sidebar đóng). (2) Không chạy acceptance chrome (plan 080 / ISB-*). (3) Gộp workaround hợp lý (lazy panels) với thay đổi **brand** không có human approve. (4) Ghi DP-20 “Fixed” mà không ghi regression UX đối lập.
- **Cơ chế:** `PluginSidebar` prop `icon` đổi kiểu string Dashicon ↔ React component 24×24 theo `isOpen` — metrics khác → nhảy layout; không phải lỗi CSS hover/selected.
- **Phân rã đúng:** Giữ lazy `PostDesignSidebarPanels`, shell `useThemeDesign`, product `useEntityProp` guard, wrappers DP-20 — **không** gate branded `icon` bằng `isOpen`. `MarineBlocksSidebarIcon` chỉ `useSelect` tên sidebar cho class `.is-open`; không cần unmount cả component khỏi tab đóng.
- **Rule (workflow):** Hotfix crash/editor (#130, mount guard) — **không đổi** icon, label, vị trí tab/pin đã nghiệm thu trừ human approve hoặc test chrome trước-sau. Trước sửa: `git show parent:…` + plan acceptance. Map đúng surface (block ⋮ ≠ sidebar tab — bảng DP-20). Crash fix tách commit/section khỏi chrome nếu có thể.
- **Fixed (source 2026-11-25, chưa onsite PASS):** `src/design-sidebar/index.tsx` — `icon = iconUrl ? MarineBlocksSidebarIcon : 'admin-customizer'` (bỏ `isOpen &&`). Phân tích workflow: `docs/workflows/agent-hotfix-editor-chrome-regression-method.md`.
- **[CORRECTED 2026-11-30]:** Truyền **hàm** `MarineBlocksSidebarIcon` vẫn làm React #130 khi mở menu ⋮ của editor (Code editor). Giữ logo trên rail, nhưng icon phải là **element** `<MarineBlocksSidebarIcon />`. Cơ chế và file: DP-20 case Design sidebar, mục 2026-11-30.
- **Evidence:** Commit `22370c2`; parent `c6c1864` `design-sidebar/index.tsx`; plan [080](.context/planning/080_FUTURE_CANDIDATE_MARINE_BLOCKS_SIDEBAR_ICON_STATES_PLANNING.md); DP-20 § Fixed icon **[CORRECTED]**.
- **Tránh:** Coi “giảm re-render” là đủ mà không verify tab đóng. Deploy DP-20 mà không nhắc human kiểm icon rail. Dùng `admin-customizer` làm icon Marine Blocks khi bootstrap đã có `iconUrl`.

### AP-17 — Deploy artifact packaging bỏ sót runtime folder mới; ai thêm `require` phải sửa build-deploy-artifact cùng task [2026-12-02]

- **Case 2026-12-02:** Sau rename 1.4.0 (plan 112), human cài zip `marine-blocks` lên runtime local → **critical error ngay khi cài**. `marine-blocks.php:709` `require_once __DIR__ . '/compat/public-functions.php'` — folder `compat/` (thêm bởi rename: `public-functions.php`, `rename-blocks-command.php`, `rename-blocks.php`) không hề có trong zip. Agent (codex, đợt rename) sửa bootstrap thêm `require` nhưng không đụng `tools/build-deploy-artifact.mjs`; không agent sau nào audit lại packaging, lỗi chui tới lượt cài của human.
- **Vì sao không ai phát hiện:** AGENTS + deploy-artifact-workflow có rule "thêm/đổi PHP runtime `require`/`include` → update packaging + verify zip trong cùng task", nhưng (1) gói rename chỉ chạy `grep registerBlockType` style check, (2) verify zip chỉ assert `modules/` + vài file cũ, không assert những folder bootstrap require, (3) local runtime test không chạy vì human deploy bằng zip → chỉ lộ lúc cài. Đây là lỗi quy trình của agent, không phải lỗi human.
- **Rule:** Ai thêm/sửa `require`/`include` runtime trong plugin **phải** trong cùng task: (1) thêm folder/file vào `tools/build-deploy-artifact.mjs` (copy + `assertExists`), (2) verify bằng `unzip -l build/marine-blocks.zip | grep <path>` sau khi package, (3) smoke load qua `wp eval 'require_once WP_PLUGIN_DIR."/marine-blocks/marine-blocks.php";'` trước khi giao zip. Review PR chạm bootstrap phải grep `require`/`include` mới và đối chiếu packaging. Rule này nằm trong `docs/workflows/deploy-artifact-workflow.md` — đọc nó trước khi đụng bootstrap, không coi là việc của "người sau".
- **Fixed (2026-12-02):** `tools/build-deploy-artifact.mjs` — copy `compat/` + `assertExists(compat/public-functions.php)`. Runtime local đã được copy `compat/` + sync plugin, load OK. Zip chính thức chưa đóng lại sau fix (chờ human build).
- **Evidence:** Fatal WP-CLI runtime `Failed opening required .../marine-blocks/compat/public-functions.php ... marine-blocks.php:709`; `tools/build-deploy-artifact.mjs` (bản cũ chỉ copy `build/`, `modules/`, `assets/`); `wp plugin list` xác nhận không phải xung đột hai plugin. Đã chạy lại `LOAD_OK`/`INIT_OK` sau fix.
- **Tránh:** Coi "build-deploy-artifact là script chung, ai cũng biết" — không, mỗi folder runtime mới là trách nhiệm của task thêm nó. Assert list trong packaging script stale (chỉ assert những folder của task cũ) — đọc lại bootstrap mỗi lần thêm require. Gán lỗi cho human deploy khi fatal là `Failed opening required` của file nằm trong source repo.

### AP-18 — `require` trỏ file PHP ở root plugin nhưng artifact zip không copy root (chỉ whitelist) [2026-12-08]

- **Case 2026-12-08:** Marine Blocks wp-admin menu icon — `modules/footer-settings/footer-settings.php` `require_once dirname( __DIR__, 2 ) . '/marine-blocks-admin-menu-icon.php'`. Human build artifact, cài zip onsite → **critical error / plugin không load**. File helper có trong source repo (`wp-content/plugins/marine-blocks/marine-blocks-admin-menu-icon.php`) nhưng **không** nằm trong zip vì `tools/build-deploy-artifact.mjs` chỉ copy: `marine-blocks.php`, `build/`, `modules/`, `assets/`, `compat/`. Mọi `.php` mới đặt cạnh bootstrap **bị lặng lẽ bỏ sót** dù `npm run build` PASS.
- **Khác AP-17 một chút:** AP-17 là folder `compat/` thiếu sau rename bootstrap. AP-18 là **bất kỳ** runtime PHP ngoài whitelist (đặc biệt root plugin) hoặc `require` từ `modules/` nhảy lên root — không cần đổi `marine-blocks.php` vẫn vỡ zip-only deploy.
- **Rule (kiểm tra build trước khi giao zip):** (1) Sau khi thêm/sửa `require_once`/`include`, grep path **đích** và đối chiếu với danh sách copy trong `build-deploy-artifact.mjs` — nếu file không nằm dưới `modules/`, `assets/`, `compat/`, hoặc không phải `marine-blocks.php` → **phải** mở rộng script + `assertExists`, hoặc **đặt code vào `modules/`** (đã được copy recursive). (2) Trước onsite: `node tools/build-deploy-artifact.mjs` phải PASS assert mới; `unzip -l build/marine-blocks.zip | grep <path>` cho từng file runtime mới. (3) Smoke tối thiểu: load plugin từ **thư mục artifact** `build/wp-content/plugins/marine-blocks`, không chỉ symlink dev repo — dev repo có file thừa che lỗi packaging. (4) `npm run build` chứng minh webpack; **không** chứng minh zip đủ PHP runtime.
- **Fixed (2026-12-08):** Helper chuyển `modules/footer-settings/admin-menu-icon.php` + `require_once __DIR__ . '/admin-menu-icon.php'`. Assert thêm `modules/footer-settings/admin-menu-icon.php` và `assets/icons/marine-blocks-admin-menu-20.svg` trong `build-deploy-artifact.mjs`. Xóa bản root orphan.
- **Evidence:** Onsite sau zip; `tools/build-deploy-artifact.mjs` copy plugin whitelist (không `cpSync` whole plugin root); fatal pattern `Failed opening required ... marine-blocks-admin-menu-icon.php`.
- **Tránh:** Coi "file có trong git / chạy OK local symlink" là đủ. Đặt helper PHP mới ở root plugin vì tiện — ưu tiên `modules/<feature>/`. Bỏ qua bước verify zip khi task chỉ thêm vài dòng PHP.

### AP-19 — Agent build/deploy artifact từ working tree dirty chưa push; commit message ghi "verified" cho thứ chưa verify; production 500 cả site [2026-12-31]

- **Case:** Commit local `a4af495` (11:36 VN 31/12, **chưa push** — `origin/main` đứng ở `30d456a`) thêm hàm conditional dependency gọi `wp_styles()->get()` — method không tồn tại (chi tiết cơ chế: DP-28). Working tree còn delta density chưa commit (+157 dòng CSS). Agent/dev build artifact 11:57 VN và upload lên minhhaifishery.com → **từ 21:31 VN tối cùng ngày, mọi trang HTML trả 500** (`/`, `/home/`, `/shop/`, `/process/`, cả `/wp-login.php`). REST/feed/sitemap vẫn 200.
- **Lỗi của agent (3 lớp, độc lập nhau nhưng cùng gây sự cố):**
  1. **Deploy code chưa push:** `tools/build-deploy-artifact.mjs` copy working tree trực tiếp (không qua git) — artifact chứa cả fatal PHP lẫn density CSS chưa ai review. Production chạy bản **không reproducible từ `origin/main`** (chứng minh: fetch public `card-chrome.css` trên server chứa khối density chưa commit).
  2. **Không runtime smoke sau deploy:** `php -l` có chạy cũng **không bắt được** undefined method (runtime error, không phải parse error). Gate duy nhất bắt được là load 1 trang HTML sau upload — không có trong workflow.
  3. **Commit message khai "verified against core 7.2 WP_Dependencies::all_deps":** verify đúng cho hành vi drop-asset, nhưng dòng gây chết (`->get()`) **chưa từng được verify** — không smoke, không grep method tồn tại trong core. "Verified" trong commit message khiến người sau tin nhầm.
- **Rule:** (1) Artifact phục deploy lên server ngoài local phải build từ **commit đã push** — dirty tree thì commit hoặc stash trước khi build; tối thiểu artifact phải ghi BUILD-INFO (commit hash + dirty file list). (2) Sau mỗi deploy: `curl -sI <site>/` + `/wp-login.php` phải 200, tail `debug.log` 2 phút không có fatal mới — không giao "đã deploy" khi thiếu cặp check này. (3) Commit message chỉ ghi "verified" cho đúng phạm vi đã verify; khẳng định method/API WordPress tồn tại phải cite source core đúng version hoặc smoke runtime thật. (4) Không kết luận bản production từ `origin/main` khi artifact không có build metadata — xem Unknown cho tới khi so được nội dung file.
- **Fixed (source 2026-12-31, chưa deploy/verify runtime):** dòng 327 `marine-blocks.php` → `wp_styles()->query( 'skvn-marine-card-chrome' )` (human chọn phương án 2 vì site này là deploy test). Chưa có fix kiến trúc cho pipeline: clean-tree check trong `build-deploy-artifact.mjs` + BUILD-INFO + smoke-after-deploy còn là đề xuất trong `docs/testing/marine-blocks-fatal-build-semver-investigation-report-2026-12-31.md` §8, chờ human duyệt.
- **Evidence:** `git log -S "wp_styles()->get"` → `a4af495`; `git branch -r --contains a4af495` → rỗng; `git diff HEAD` 31/12 → density CSS +157 dòng; fetch public `card-chrome.css` server chứa khối density; 6 fatal entries `debug.log` 14:35–14:37 UTC trùng các lần check HTTP. Báo cáo đầy đủ: `docs/testing/marine-blocks-fatal-build-semver-investigation-report-2026-12-31.md`.
- **Tránh:** Coi "build PASS + zip đóng xong" là deploy an toàn khi chưa load thử trang. Tin commit message của chính mình làm bằng chứng API tồn tại. Deploy bản mới hơn git remote rồi debug theo source trên remote. Ghép issue phụ (debug.log public 354MB, `better-wp-security.off` vẫn execute) vào chẩn đoán fatal chính.

### AP-13 — Kiểm DOM sau compile rồi bỏ sót CSS cache của first response

- **Case2026-11-09:** header Home đẹp sau tải nhưng co/thiếu lúc đầu trên desktop. Agent trước đó chỉ xem computed DOM sau WindPress compiler:27212ký tự CSS có menu. Raw HTML thực trả cache21218ký tự, thiếu companion và utilities header; VFS `/mhf-header.css` đã mới.
- **Rule:** với lỗi first-load, so raw response/CSS cache với settled DOM; file đã Save hoặc style ID có chữ cached không chứng minh response cache đã chứa source mới. Browser compiler có thể bổ sung/ghi đè style cùng ID.
- **Repair direction:** Generate CSS Cache từ nguồn mới, purge HTML/CDN và kiểm cold paint; không đoán chung là browser cache, không thêm preloader/delay để che. `cache_dir:[]` của public metadata không tự là evidence cache thiếu.
- **Evidence:** runbook `docs/testing/mega-menu-gutenberg-tailwind-prototype.md` MM-LOAD01–03, raw/JSON ở `.local/header-first-load-2026-11-09*`; cache rebuild/first-paint runtime chưa được nghiệm thu.

### AP-12 — Giao prototype có JS nhưng không nối runtime đang dùng

- **Case2026-11-08:** agent giao Gutenberg markup/CSS/controller rời, rồi sửa CSS và nói cập nhật stylesheet. Human làm đúng nhưng Home390px vẫn cao246px, không hamburger vì controller chưa được nạp. CSS từng bọc `@layer components` cũng bị theme unlayered ghi đè; preview không có theme rules nên che lỗi.
- **Sai:** coi file tồn tại hoặc bản preview chạy là một tính năng đã dùng được trong WordPress; lặp lại yêu cầu human tự ghép assets sau khi đã chốt mobile drawer.
- **Đúng:** nối markup → stylesheet → runtime enqueue → breakpoint/interaction. Chỉ rõ source/deploy/runtime evidence riêng; kiểm script tags + toggle/dialog/ready state. Dùng shared runtime hiện có, không bị reveal/reduced-motion early return chặn menu. CSS companion phải chịu được theme cascade, preview dùng cùng source CSS.
- **Evidence/repair:** `docs/testing/mega-menu-gutenberg-tailwind-prototype.md`; shared animations.js + enqueue.php đã có source và9VM model testsPASS, PHP lint/deploy/native browser pending. Không nói onsite đã sửa chỉ vì source đã nối.

### AP-11 — Nâng toolbar đúng hàng nhưng dùng sai hệ cột

**Xảy ra:** 2026-11-07, hotfix archive heading plan059§11; human gửi screenshot result count bị đẩy vào giữa.
**Lỗi của agent:** Chỉ chuyển count/sort ngang H1 rồi dùng hai flex items co giãn độc lập; không ràng buộc heading row với sidebar/product tracks phía dưới. Requirement đúng hàng đã có nhưng implementation thiếu trục ngang của design. Đây là lỗi layout của agent, không phải cache hoặc human thiếu thông tin.
**Evidence:** Audit trang thật `https://minhhaifishery.com/product-category/grouper/`, logged-out, viewport1280×720: heading/sidebar x72.5; product/card x344.5; count x536.5, lệch +192px. Sorting/grid cùng right1192.5. Computed header `flex:1 1 224px`, toolbar `flex:1 1 448px`; body sidebar240px + gap32px. Source `wp-content/themes/skvn-marine/style.css`, selectors `.skvn-archive-heading-row` và `.skvn-archive-layout`. Plan059§12 giữ evidence/repair; §13 giữ UX mobile riêng.
**Tránh:** Với các hàng cần thẳng trục, dùng chung track sizing, gap, width owner và container breakpoint. Acceptance phải đo cả left/right delta giữa hàng heading/toolbar và body grid, không chỉ cùng hàng hoặc không overflow. Kiểm desktop, breakpoint±1px, narrow/title dài; baseline và horizontal alignment là hai điều kiện riêng. Không dùng offset/margin âm để bù một kết quả flex sai. Không coi source/model PASS là visual PASS.
**Fixed (source2026-11-07, chưa runtime PASS):** Human cho thực hiện059§12–13. Một outer grid chung sidebar240/gap32/container1120 cho header/nav/toolbar/results; bỏ flex-basis độc lập. PHP shell giữ native callbacks và một nav đúng mobile reading order; disclosure CSS-owned mode/focus/no-JS có5VM modelPASS. Chờ human lint/onsite geometry≤1CSSpx và native Woo/fallback; no-overflow cũ không làm alignment PASS.

### AP-08 — Guard chỉ tồn tại ở Copy/root, Paste và descendants đi vòng

**Xảy ra:** 2026-11-05, review Content Actions commit `0a53a2d`.
**Lỗi của coding agent:** Có helper kiểm bindings/limits và có permission check nhưng không nối vào mọi ingress/node: native clipboard Paste bỏ qua binding nguồn; buildPatches bỏ limits; descendant chỉ canEditBlock, thiếu mode/controlled ownership. Đây là lỗi thực hiện requirement đã có, không phải human thiếu spec hoặc runtime test chưa chạy.
**Evidence:** `src/core-controls/block-content/transport.ts:117–123`, `controller.ts:170–213`, `plan.ts:284–309` (plugin-relative, baseline trên). Review fixture bound paragraph vẫn trả content patch; Slide +201 paragraphs Copy=false nhưng Paste=true/201 patches. Local WP7.1 canEditBlock chỉ kiểm preview/lock.edit, không tổng hợp editing mode. Chi tiết [plan057 §19–24](planning/archived/plugin/content-actions/057_FUTURE_CANDIDATE_BLOCK_CONTENT_COPY_PASTE.md#19-review-repair-plan--2026-11-05-baseline-0a53a2d).
**Tránh:** Lập bảng mỗi invariant × ingress (Copy editor/native Copy/Paste) × root/ancestor/descendant × trước/sau await. Validate raw metadata trước projection loại bỏ nó; một owner limits áp cả planner/transport. Guard quyền phải dùng đúng semantic selectors ở từng node, kiểm lại ngay trước mutation. Test forbidden payload qua production controller/transport và assert zero writes, không chỉ gọi helper đúng input.
**Fixed:** Human start repair2026-11-05; validation raw ingress/planner và guard root/ancestor/descendant đã có source (`validation.ts`, `editor-guard.ts`); controller tests11/11 PASS phạm vi mocked WP APIs. Model rerun/onsite chưa PASS; plan057§25 giữ baseline evidence và giới hạn.

### AP-09 — Test xanh vì không đi qua đường thực thi có lỗi

**Xảy ra:** Cùng review `0a53a2d`; 16 pure tests trước đó không bao phủ transport/controller. Test limit chỉ đi Copy nên không phát hiện Paste bỏ limits; bindings/ownership không đi qua actual ingress.
**Lỗi của agent:** Dừng self-review ở các module riêng, thiếu đối chiếu end-to-end source path. Report đã trung thực chưa runtime PASS, nhưng ghi P5 source xong khi invariant ở source vẫn chưa đủ. Thiếu runtime evidence không giải thích được lỗi integration có thể phát hiện bằng source/call-path tests.
**Tránh:** Với mỗi guard, phải có test gọi entry point thật mà user dùng, bắt guard fail và assert không mutation/lookup ngoài ý muốn. Tách pure model, mocked controller, actual parser/serializer và onsite/history evidence. Không dùng số tests hoặc transpile syntax làm bằng chứng coverage. Ghi riêng tool `spawn EPERM` và không gọi đó là product test FAIL/PASS.
**Fixed:** Đã thêm `tools/tests/block-content-controller.test.mjs`,11/11 PASS trên production call path với store/clipboard/Gutenberg parser mocked, HTML parser JSDOM thật. Không thay actual parser/Undo/onsite evidence; model suite cần human chạy lại theo057§25.

### AP-10 — Đổi spec bằng cách viết test cho behavior sai; tự viết HTML sanitizer

**Xảy ra:** `fields.ts` trong `0a53a2d` reject mọi span, test cũng assert span phải reject, trong khi057§11.3 yêu cầu loại font/color presentation và giữ semantic content. HTML scanner/regex tự viết còn trái ràng buộc dùng public API đã audit.
**Hậu quả:** Nội dung Gutenberg thông thường có inline color/font không copy được; test xanh đang khóa lỗi vào implementation. Đây là sai policy của agent, không phải unsupported meaningful content được human đồng ý bỏ.
**Tránh:** Viết expected từ spec/fixture người dùng, không từ code vừa viết. Phân biệt span trình bày (unwrap, giữ text/semantic children) với construct có nghĩa không hỗ trợ (reject toàn thao tác). Audit public rich-text/HTML parser theo runtime, kiểm entity/link/escaping và actual serialize/parse; không regex strip HTML hoặc mutate registry toàn editor. Thiếu API evidence thì báo technical blocker, không âm thầm thu hẹp requirement.
**Fixed:** `inline-html.ts` thay scanner bằng public browser DOMParser + dựng cây allowlist mới; tests giữ styled span text/semantic/link và decoded URL, không source styles. Public browser API rationale/benign HTML canonicalization ghi057§25; actual Gutenberg round-trip và frontend chờ human, không coi tests mock là runtime PASS.

### AP-06 — Bỏ visual cũ trước khi chứng minh replacement được nạp

**Xảy ra:** 2026-11-05, chuyển khung Product Carousel từ body preview ra root để bao heading/intro (plan053).
**Triệu chứng:** Human thấy mất cả viền và nền đã duyệt; label/heading/card/query vẫn hiện.
**Lỗi của agent:** Tôi bỏ nền/viền body cũ khi replacement mới chỉ tồn tại trong source; không kiểm đầy đủ CSS extraction → registered handle → editor document/iframe. Tôi báo “đã triển khai khung” dựa trên syntax/VM tests mà chưa có bằng chứng giao diện. Thực tế sửa import ở commit sau, khiến replacement không atomic với việc bỏ cơ chế cũ. Đây là lỗi implementation/integration của agent, không phải human đổi ý hoặc thiếu thông tin.
**Evidence:** `b4dba14` đổi frame boundary; snapshot được lưu trong `05b9cef` có frame CSS ở `build/index.ts.css` trong khi bootstrap chỉ đăng ký `build/style-index.ts.css`. Source correction `c70c4ce`; [CASE-008](../docs/debug-casebook/gutenberg/008_EDITOR_FRAME_CSS_EXTRACTED_NOT_ENQUEUED.md).
**Tránh:** Chuyển visual owner phải nối replacement tới bundle/handle được nạp trong cùng thay đổi; kiểm output thực tế sau human build và computed style/rect trong editor. Syntax PASS/VM spacing PASS không chứng minh màu/viền xuất hiện. Nếu thiếu runtime evidence phải ghi “source có, visual chưa kiểm”, không nói khung đã hiển thị đúng hoặc coi đã nghiệm thu.
**Fixed:** Source import/extraction correction đã có; onsite visual chưa xác nhận. Không xóa entry vì đã sửa source.

### AP-07 — Đoán cache/deploy khi chưa có bằng chứng onsite

**Xảy ra:** 2026-11-05, human gửi screenshot khung preview bị mất.
**Nguy cơ đã nhận diện:** Có selector trong CSS local hoặc build local mới không chứng minh site đang nhận đúng asset, selector match DOM hay rule thắng cascade. Không quy lỗi cho cache hoặc yêu cầu human build/reload lặp lại rồi coi đó là diagnosis.
**Tránh:** Tách ba trạng thái: source defect đã chứng minh; local artifact đã kiểm; onsite delivery/computed chưa kiểm. Với UI lỗi, yêu cầu bằng chứng tối thiểu đúng layer: DOM class, stylesheet URL/version/Network và computed background/border/padding ở đúng editor document/iframe. Chỉ nói cache stale khi evidence chứng minh. Chỉ giao human bước cần thiết, kèm expected result; không đổ trách nhiệm kiểm integration cho human.
**Related:** CASE-008 và `docs/testing/editor-preview-frames-1.3.19.md`.

---

### AP-01 — Edit tool yêu cầu Read trước

**Xảy ra:** 2026-06-17, session sửa `.skvn-post-hero` trong `style.css`.
**Triệu chứng:** Agent gọi Edit tool mà chưa Read file → tool báo lỗi "file not read".
**Nguyên nhân:** Agent quên rằng Edit tool enforce điều kiện đọc trước khi viết.
**Tránh:** Với bất kỳ file nào chưa đọc trong session hiện tại, Read trước rồi mới Edit.

---

### AP-02 — Incomplete diff khi reorder JSX

**Xảy ra:** 2026-06-17, reorder `InspectorControls` và `<BlockEdit>` trong `button-hover/index.tsx`.
**Triệu chứng:** Edit đầu chỉ di chuyển opening tag của `InspectorControls` lên trước, nhưng quên di chuyển `<BlockEdit {...props} />` xuống sau → cấu trúc JSX sai, cần edit lần 2.
**Nguyên nhân:** Lên kế hoạch edit từng phần thay vì hình dung toàn bộ diff trước.
**Tránh:** Trước khi reorder code blocks, đọc lại toàn bộ hàm/component và viết mental diff hoàn chỉnh. Nếu cần 2+ edits trên cùng một block JSX, gộp lại thành 1 lần.

---

### AP-03 — Thêm property mà không kiểm tra existing display rule

**Xảy ra:** 2026-06-17, thêm `width: 100%` vào `.skvn-post-hero` trong `style.css`.
**Triệu chứng:** Agent sửa rule thành `display: block` (xóa mất `display: flex; align-items: flex-end`) khi chỉ cần thêm `width: 100%`. Phải sửa lại ngay.
**Nguyên nhân:** Khi thêm 1 property vào CSS rule, agent không giữ nguyên toàn bộ rule cũ mà vô tình overwrote.
**Tránh:** Khi thêm property vào CSS rule đã có, luôn copy toàn bộ rule cũ vào `old_string` và `new_string` — chỉ thêm dòng mới, không bao giờ xóa dòng cũ nếu không được yêu cầu.

---

### AP-04 — block.json attribute đặt ngoài khối `"attributes"` (lỗi JSON)

**Xảy ra:** 2026-10-21, session sửa `src/product-collection/block.json` và `build/product-collection/block.json` (gap CTA hover + chip màu).
**Triệu chứng:** `npm run build` thất bại:
```
Module parse failed: Cannot parse JSON: Unexpected non-whitespace character after JSON at position 4905
```
**Nguyên nhân:** Khi thêm attribute mới (`mediaLayout`, `mediaWidthPercent`, …, `mediaPaddingUnit`), các key bị đặt **ngoài** khối `"attributes"` — tức sau dấu `}` đóng `"attributes"`. JSON có hai cấp `"attributes"` cùng cấp → không hợp lệ → webpack parse thất bại.
**Cách phát hiện (trước khi build):**
```bash
node -e "JSON.parse(require('fs').readFileSync('wp-content/plugins/skvn-marine-blocks/src/product-collection/block.json','utf8')); console.log('JSON OK')"
```
Áp cả cho `build/product-collection/block.json`.
**Cách khắc phục:** Mở file `block.json`, tìm dấu `}` đóng khối `"attributes"`; đảm bảo mọi attribute mới nằm **trước** dấu đóng đó, cách nhau bởi dấu phẩy. Không để attribute nằm sau khối `"attributes"` hoặc sau `"supports"`; không trailing comma sau attribute cuối cùng.
**Check trước commit/build:** `src/*.block.json` và `build/*.block.json` phải parse JSON thành công. Nếu edit `src/block.json`, phải sync lại `build/block.json` trước khi onsite.

---

### AP-05 — PowerShell không hỗ trợ `&&`

**Xảy ra:** 2026-10-21, session commit nhiều nhóm file liên tiếp.
**Triệu chứng:** Lệnh `git add ... && git commit -m "..."` bị lỗi `The token '&&' is not a valid statement separator`.
**Tránh:** Chạy `git add` và `git commit` thành hai lệnh riêng biệt (không dùng `&&`).

---

## Dev / Code Pitfalls (lỗi kiến trúc và code)

### DP-01 — Block attribute thêm vào `block.json` + `edit.tsx` nhưng quên `save.tsx`

**File liên quan:** `src/slider/save.tsx`, `src/slider/block.json`, `src/slider/edit.tsx`
**Xảy ra:** 2026-06-17, attribute `heightPreset` tồn tại trong block.json và edit.tsx type/className, nhưng `save.tsx` có `SliderAttributes` type riêng (maintained manually) không bao gồm `heightPreset`.
**Hậu quả:**
- Frontend HTML không bao giờ nhận class `skvn-slider--height-viewport-below-header`
- CSS height rule không áp dụng
- `view.ts` đọc `heightPreset` từ `data-skvn-slider` JSON nhưng JSON cũng thiếu field này → luôn fallback về `'default'`
- `syncViewportHeight()` bị skip hoàn toàn

**Pattern gốc:** `save.tsx` dùng type riêng thay vì import từ shared types, nên diverge khỏi `edit.tsx`.

**Checklist khi thêm attribute mới vào block:**
1. `block.json` — thêm attribute definition
2. `edit.tsx` — thêm vào type + control UI
3. `save.tsx` — thêm vào type + className/markup/data-attribute (check từng output)
4. Nếu dynamic block → PHP render: thêm vào `$classes` hay attribute truyền xuống view
5. `view.ts` (nếu có) — verify attribute được đọc từ `data-*` JSON

---

### DP-02 — Block attribute maps to CSS class nhưng PHP render không thêm class

**File liên quan:** `modules/collection-render/product-collection.php`, `modules/collection-render/post-collection.php`, `src/collection/style.css`
**Xảy ra:** 2026-06-17, attribute `imageRatio` định nghĩa trong block.json (`default: "4:3"`), CSS có đầy đủ rules `.skvn-collection--ratio-4-3`, `.skvn-collection--ratio-3-2`... nhưng PHP render không bao giờ thêm `skvn-collection--ratio-{value}` vào `$classes`.
**Hậu quả:** User thay đổi ratio trong editor → không có tác dụng gì trên frontend.

**Fixed:** 2026-06-18 — Thêm `$ratio = 'skvn-collection--ratio-' . str_replace( ':', '-', $attributes['imageRatio'] )` vào cả 2 PHP render files và include trong `array_filter( $classes )`.

**Pattern gốc:** CSS rules được viết sẵn cho feature chưa được wire đầy đủ.

**Checklist cho dynamic block (PHP render):**
- Mỗi attribute ảnh hưởng đến appearance phải có đường đi rõ ràng: `$attributes[key]` → `$classes[]` hoặc inline style hoặc data attribute
- Sau khi thêm CSS class rule mới, grep PHP render để confirm class đó được emit

---

### DP-03 — CSS scope sai: component property đặt ở `body` level

**File liên quan:** `wp-content/themes/skvn-marine/style.css`
**Xảy ra:** 2026-06-17, rule `body.skvn-has-footer-page { background: var(--skvn-footer-bg); }` paint toàn bộ `<body>` bằng màu footer.
**Hậu quả:** Mọi trang có footer page đều có nền navy — content area, sidebar, header background đều bị ảnh hưởng.
**Fix:** Xóa rule này. Footer element tự có `background` riêng qua `.skvn-footer-page` và `.skvn-site-footer`.

**Rule chung:** `body.skvn-*` class chỉ nên set CSS custom properties (variables) hoặc layout properties ảnh hưởng toàn trang (overflow, scroll behavior). Không set `background`, `color`, hay visual properties thuộc về component con.

---

### DP-04 — Carousel arrows đặt ngoài `overflow: hidden` container

**File liên quan:** `src/collection/style.css`, `modules/collection-render/cards.php`
**Xảy ra:** Phát hiện 2026-06-17 trong code review.
**Triệu chứng:** `.skvn-collection__arrow--prev { left: -1.25rem; }` và `--next { right: -1.25rem; }` đặt arrows ra ngoài container, nhưng `.skvn-collection__carousel` có `overflow: hidden` (Swiper yêu cầu) → arrows bị clip, không bao giờ hiển thị.

**Fixed:** 2026-06-18 — Thêm outer wrapper `.skvn-collection__carousel-outer` (position: relative, no overflow: hidden). Arrows và `data-skvn-collection-carousel` chuyển sang outer wrapper. Swiper init (`new Swiper(swiperEl, ...)`) chỉ target inner `.skvn-collection__carousel`. Arrows được outer wrapper contain → không bị clip.

**Rule chung:** Trước khi position element ra ngoài container (negative inset, `transform: translate` ra ngoài bounds), kiểm tra `overflow` của container và mọi ancestor. Swiper wrapper luôn cần `overflow: hidden` → arrows phải nằm ngoài wrapper div, hoặc dùng padding + negative margin trick trên parent.

### DP-05 — Class CSS editor gán vào wrapper ngoài cùng thay vì element mục tiêu

**File liên quan:** `src/slider/edit.tsx`, `src/slide/edit.tsx`

**Xảy ra:** Class `skvn-slide--hero-max-height` (và tương tự các class layout/size) được thêm vào `blockProps.className` của wrapper ngoài cùng (`.skvn-slider--editor-focus`) trong `slider/edit.tsx`, thay vì gán vào element slide (`.skvn-slide--editor`) trong `slide/edit.tsx`.

**Hậu quả:** Rule CSS `max-height` + `overflow: hidden` áp lên toàn bộ container slider (bao gồm rail, stage, footer, navigation preview…), không chỉ slide. Làm hỏng layout editor và đẩy các block khác trong block list xuống dưới.

**Pattern gốc:** `blockProps` của block cha chứa toàn bộ editor chrome. Class dùng cho element con phải được gán vào `blockProps` của chính element đó, không phải wrapper block cha.

**Checklist khi thêm class layout/size cho block trong editor:**
1. Xác định chính xác element nào nhận rule CSS (wrapper hay element con).
2. Nếu class dùng cho slide/element con, gán vào `blockProps` của element đó, không phải wrapper block cha.
3. Kiểm tra trong editor DevTools xem class xuất hiện trên element đúng, không lan sang các element cha.
4. Rule `max-height`/`overflow` chỉ áp trên element slide, không áp lên container block.

### DP-06 — React Error #130 (`args[]=undefined`) khi mở Category Grid Details: tên component không tồn tại trong runtime `wp.components` [CORRECTED 2026-11-10] · ARCHIVED → CONVENTION

- **Status:** `DIGESTED_TO_CONVENTION` (Phần E, self-check 2026-11-19).
- **Luật có hiệu lực:** `.context/CONVENTION.md` **A5.11** (runtime component/API trước attribute; thứ tự chẩn đoán React #130).
- **Bản ghi đầy đủ:** `.context/PITFALLS_ARCHIVE.md` (§ DP-06) — gồm case Category Grid, ToggleGroupControl/NumberControl, và khối SUPERSEDED sai premise.
- **Không** coi checklist attribute-only ở khối SUPERSEDED là root cause DP-06; chỉ dùng phần [CORRECTED] đầu archive.




## Patterns cần chú ý (không phải lỗi, nhưng dễ bỏ sót)

### PP-01 — Re-save block sau khi sửa `save.tsx`

Khi `save.tsx` thay đổi output (thêm class, thêm attribute), block đã lưu trong DB có markup cũ. WordPress sẽ báo "block validation failed" và offer recovery.
**Workflow:** Sau khi build plugin, vào editor của mọi trang có block đó → re-save để regenerate markup. Cần làm cho tất cả blocks bị ảnh hưởng.

---

### PP-02 — `view.ts` đọc config từ `data-skvn-*` JSON — attribute phải được thêm vào JSON trong `save.tsx`

Xem DP-01. Nếu `view.ts` cần đọc 1 attribute, attribute đó phải có trong `data-skvn-slider` (hoặc equivalent) JSON được emit bởi `save.tsx`. Chỉ thêm vào `SliderAttributes` type thôi chưa đủ — phải thêm vào object trong `JSON.stringify({...})`.

### DP-03 — Block attribute `align` không được wire vào `edit.tsx` khiến editor kén `max-width: 760px`

**File liên quan:** `src/slider/block.json`, `src/slider/edit.tsx`
**Xảy ra:** Slider block không có class `alignwide`/`alignfull` và không có attribute `align`, nên rule mặc định của Gutenberg `.block-editor-block-list__layout.is-root-container > :where(...)` áp `max-width: 760px` và `margin: auto`.
**Hậu quả:** Slider trong editor hẹp 760px, không tận dụng canvas rộng, khác hành vi với Responsive Spacer (hardcode `alignwide`) và Product Category Grid (attribute `align` + `useBlockProps`).
**Pattern gốc:** Gần DP-01 — chỉ thêm CSS class vào `edit.tsx` mà không đồng bộ attribute `align` vào `block.json`/`SliderAttributes`; hoặc ngược lại, có attribute mà không gán class vào `blockProps`.
**Checklist khi thêm alignment cho block:**
1. `block.json` — khai báo `supports.align`
2. `edit.tsx` — thêm `align` vào type TS + gán class alignment vào `useBlockProps({ className })`
3. `save.tsx` — không thêm (alignment là editor-only, không lưu vào markup frontend)
4. Kiểm class alignment xuất hiện trong editor DevTools, không gây block validation failed.

### DP-07 — Bọc block plugin trong Group container: width contract cần 2 bước, container query lật layout âm thầm

- **Case2026-11-11:** human thử island = Group (background palette) chứa Product Collection Grid preset 4-2-1; grid rơi từ 4 cột desktop về 2 cột tablet.
- **Root cause:** theme clamp chỉ áp con trực tiếp — `style.css:994-1004` `.skvn-full-width-canvas .entry-content > *` → `--skvn-content-width` 760px, `> .alignwide` → 1200px. Group thường (không align) thành con trực tiếp → bị clamp 760px; block plugin bên trong (`width:100%`) theo parent. Container query (`@container (max-width: 760px)` collection, `(min-width: 880px)` category-grid) lật sang layout tablet mà không có cảnh báo. Gutenberg constrained layout chỉ truyền width contract cho con CÓ align (`> .alignwide`).
- **Sai (đã loại bỏ):** viết theme CSS "propagate" width xuống grandchildren — nhân bản layout engine constrained của Gutenberg, vi phạm contract một owner (`docs/standards/css-layout-safety-contract.md` Alignment Ownership).
- **Đúng recipe (2 bước, thiếu 1 vẫn kẹt 760px):** (1) Group → align Wide/Full trên toolbar; (2) block bên trong → Collection: `Layout → Content width: Wide/Full` (attr `contentWidth`, control `src/collection/controls.tsx:410-424`, mapper `modules/collection-render/cards.php:900-909`) hoặc Category Grid/Slider/Feature Showcase: nút align toolbar (`supports.align`).
- **Tránh:** container query breakpoint (760/880px) lật layout im lặng khi parent đổi width — test block trong container/nested parent, không chỉ top-level. Pipeline width có thể đã tồn tại: audit control/attr/renderer TRƯỚC khi đề xuất code fix mới.
- **Product hóa:** island pattern bake 2 bước — human defer 1.4.x (2026-11-11), ăn palette slug không hardcode hex (nối 064 Brand Kit).
- **Evidence:** `docs/testing/group-island-width-1.3.20.md` (recipe + T-ISLAND-01–03); human xác nhận hiện tượng 4→2 (2026-11-11); recipe runtime chưa verify onsite.

#### DP-07.1 — Grid nhô +80px **chỉ bên phải** trong Group: GeneratePress `.alignwide` math, không phải block [2026-11-12]

- **Case:** sau khi đặt đúng align Wide (Group 1200) grid vẫn 1280, mép trái khít Group, mép phải vượt 80px; card chia +20/cột (4 cột) hoặc +40/cột (2 cột).
- **Root cause (đo onsite, `getComputedStyle`):** GeneratePress phát dynamic inline CSS
  `.entry-content .alignwide, body:not(.no-sidebar) .entry-content .alignfull { margin-left:-40px; width:calc(100% + 80px); max-width:calc(100% + 80px); }`
  (specificity `(0,2,0)`). Rule này giả định GP content padding 40px; canvas SKVN đã zero padding đó (`.skvn-full-width-canvas .entry-content { padding: 0 }`).
  Margin `-40px` bị core layout đè bằng `margin-left/right: auto !important` (`.is-layout-constrained`), nên chỉ còn `width/max-width: 100% + 80px` → **tràn phải 80px, trái khít 0**.
- **Vì sao chỉ lộ trong Group:** ở page level, theme clamp `style.css:994-1013` (`.entry-content > .alignwide` 1200) thắng GP vì load sau; block **nested trong Group** không phải con trực tiếp của `.entry-content` → clamp không áp → GP thắng `max-width`, và `100%` resolve theo Group.
- **Không phải:** lỗi Category Grid/Collection, `calc(100% + 80px)` trong plugin, container query, hay Additional CSS (`wp-custom-css` = false).
- **Hệ quả:** mọi `.alignwide` nằm trong container có width (Group/Columns/block) trên canvas full-width đều +80px phải — không riêng grid.
- **Chống tái diễn:** khi một block nested bị rộng hơn parent đúng một hằng số, đọc `max-width`/`width` computed **trước**, rồi quét `document.styleSheets` tìm rule khai báo (snippet §4.3-B trong `docs/testing/group-island-windpress-class-1.3.20.md`); đừng suy từ ảnh hay từ source plugin. GP dynamic CSS không nằm trong file nào → grep repo/runtime luôn ra 0 kết quả, không có nghĩa là "không tồn tại".
- **Evidence:** `docs/testing/group-island-windpress-class-1.3.20.md` §4.2 (số đo) + §4.3 (probe: inject rule `max-width:100% !important` → 1280 ⇒ 1200, delta 80 ⇒ 0; scan B chỉ đúng `inline-sheet#27` = GP).

### DP-08 — Bật parallax là ảnh zoom ngay lúc đứng yên; focal editor lệch frontend [2026-11-13]

- **Case:** human test focal plan069. Hero contrast PASS. Bật parallax thì ảnh nền phóng to trước khi slide chuyển. Điểm neo chỉnh trong editor không còn đúng vùng nhìn trên frontend.
- **Root cause:** edge-guard 1.3.8, không phải `backgroundImageFocalPoint`. Intensity medium: PHP gắn `--skvn-parallax-inset:-35%` ngay frame đầu (`slider-render.php`). `.skvn-slide__bg { inset: var(--skvn-parallax-inset, 0%) }` thành khung 170% (35% mỗi cạnh). `img` `object-fit: cover` phủ khung đó; `.skvn-slide__media` `overflow: hidden` cắt lại. Cửa sổ nhìn còn khoảng 100/170 khung cũ.
- **Swiper scale không phải zoom lúc đứng yên.** `data-swiper-parallax-scale` medium là `1.12`. Công thức Swiper 11: `scale - (scale - 1) * (1 - abs(progress))`. Slide đang xem có `progress` 0 nên `scale(1)`. `1.12` chỉ có trên slide đang vào hoặc ra. Quyết định: `docs/decisions/slider-parallax-both-1.3.8.md`.
- **Vì sao focal lệch:** editor không chạy Swiper và không gắn inset, nên FocalPointPicker canh crop khung 100%. Frontend parallax dùng khung 170%. Cùng `%` object-position, cửa sổ khác. Plan069 nói parallax chỉ translate wrapper và focal trên `img` vẫn hợp lệ — đúng với thuộc tính, sai với vùng nhìn khi hộp cover đổi kích thước.
- **Không phải:** overlay `#073b5a` (lớp riêng, opacity 0–80, default 35), cũng không phải pixel trong file ảnh.
- **Chống tái diễn:** trước khi sửa focal hoặc bảo parallax “tự zoom”, đo rect `.skvn-slide__bg` so với `.skvn-slide__media` và đọc `--skvn-parallax-inset`. So editor (inset 0) với frontend. Đừng lấy `data-swiper-parallax-scale` làm độ zoom của slide đang xem.
- **Fixed:** source 2026-11-13 theo plan 070 (inset đứng yên = 0, scale che translate). Chưa human xác nhận ảnh đứng yên. Chưa đóng HSF-TECH-01.

### DP-09 — Slider viewport-below-header nhích size sau fade; tạm bỏ qua [2026-11-13]

- **Case:** fade load đầu / chuyển trang xong, slider đổi size và tỉ lệ nhẹ. Đo lúc đã đứng yên, đang đăng nhập: `w 1903, h 407, ratio 4.676, initialized true, offset 120px, inlineH rỗng, scrollbar 17`.
- **Chẩn đoán:** preset `viewport-below-header`. CSS fallback `--skvn-slider-viewport-offset: 5rem` (80px) nằm trong ảnh chụp View Transition. `view.ts` sau đó ghi `120px` (admin bar 32px + header ~88px). Swiper không set inline height. Scrollbar 17px làm hẹp bề ngang lúc ảnh chụp bị gỡ. Morph `::view-transition-group(root)` vẫn bật vì `inc/preloader.php` chỉ override old/new.
- **Quyết định human:** cú nhảy lớn là admin bar, khách không bị 32px đó. Lệch còn lại ở load đầu (header so với 5rem ~8px, scrollbar 17px) tạm bỏ qua, không sửa trong mốc này.
- **Chi tiết và hướng sửa sau:** `docs/debug-casebook/PITFALLS.md` Pitfall 10. Đừng trừ admin bar khỏi offset settled.

### DP-10 — `wp_localize_script` biến boolean thành `"1"`; sidebar Marine Blocks không mount [2026-11-14]

- **Case:** post editor `post.php?post=22&action=edit` trên minhhaifishery.com. Sidebar chỉ có Page / SKVN Page Display / GeneratePress. Preferences → Panels chỉ có WindPress. Human đã build và upload plugin.
- **Root cause:** `skvn_marine_blocks_design_bootstrap()` đưa `postEditor` và `woocommerceAvailable` (boolean PHP) vào `wp_localize_script()`. `WP_Scripts::localize()` ép mọi scalar bằng `(string)` trước `wp_json_encode`: `true` → `"1"`, `false` → `""`. Core ghi chú ngay trong hàm: data tùy ý phải dùng `wp_add_inline_script()`. Gate `canUseDesignSidebar()` ở `src/design-sidebar/navigation.tsx` so `postEditor === true`. `"1" === true` luôn sai → `DesignSidebar` trả `null` → `PluginSidebar` "Marine Blocks" không mount. Cùng họ: `src/collection/controls.tsx` so `woocommerceAvailable === false`, nên nhánh Woo unavailable không bao giờ bật.
- **Console production:** `skvnMarineDesign = { url, nonce, woocommerceAvailable: "1", postEditor: "1" }`. `core/edit-post` có đủ `getActiveGeneralSidebarName` và `openGeneralSidebar`. Bundle chạy tới `registerPlugin`. File production lệch khoảng 118 byte so với repo là build khác, không phải module `design-sidebar` biến mất.
- **Không phải:** thiếu deploy, cache, theme contract `related`, hay panel bị tắt trong Preferences. Preferences → Panels liệt kê document panel. WindPress nằm ở đó vì loại đăng ký khác. Marine Blocks là `PluginSidebar` (icon `admin-customizer`), hiện cạnh Page / SKVN Page Display khi gate đúng.
- **Fixed (source 2026-11-14):** bootstrap in `window.skvnMarineDesign` bằng `wp_add_inline_script` + `wp_json_encode` (`JSON_HEX_TAG | JSON_UNESCAPED_SLASHES`), position `before`, chỉ khi handle `skvn-marine-blocks-editor` đã register. Cùng mẫu `skvnCoreControls` trong `modules/core-control/core-control.php`. JS gate giữ `=== true` / `=== false`.
- **Chống tái diễn:** đừng đưa boolean, số, hay object vào `wp_localize_script` rồi so strict type ở JS. Mock test gán `window.skvnMarineDesign` bằng boolean thật không đi qua `WP_Scripts::localize`, nên test xanh không chứng minh runtime. Sau sửa: upload `modules/typography-settings/typography-settings.php` (JS không đổi, không cần `npm run build`), hard refresh, console phải thấy `postEditor === true` (boolean). Icon và mục Marine Blocks nằm ở sidebar switcher, không nằm ở Preferences → Panels.
- **Chưa nghiệm thu runtime.** Source có. Human upload file PHP đó rồi kiểm post editor.

### DP-11 — PDP related: panel editor bật SKVN cards, frontend vẫn Woo native [2026-11-15]

- **Case:** human bật *Override related products* + *Use SKVN related cards* (Floating / Both / chips) trên panel sản phẩm. Frontend related không đổi: heading RELATED PRODUCTS, placeholder “HÌNH SẮP CẬP NHẬT”, nút outline Request a Quote, 4 cột — đúng CSS theme `.woocommerce div.product .related.products` + `skvn_marine_woocommerce_placeholder` + loop quote CTA. Không có `.skvn-related-shared-card`.
- **State delta:**
  - State A (kỳ vọng): `wc_get_template_part('content','product')` trong `single-product/related.php` → `inc/templates/related-product-card.php` → presenter `related`.
  - State B (lỗi): vẫn Woo `content-product.php`. Markup native, không phải card SKVN thiếu CSS.
  - Delta: filter `wc_get_template_part` **không tồn tại trên runtime** (theme cũ) **hoặc** `skvn_marine_related_shared_card_ready()` false / path không nhận Woo default → không swap.
- **Human chốt pitfall onsite 2026-11-15:** không cập nhật theme. Panel/presenter thuộc plugin nên editor bật được; swap Woo related chỉ register trong theme `inc/pdp-related.php`. Theme runtime thiếu file đó = không `add_filter`, DOM native, không fatal. Coupling này conflict identity plugin độc lập theme — ghi tension OPEN, làm chi tiết 1.4.0; ideation `docs/ideations/pdp-related-theme-plugin-independence.md`.
- **Nguyên nhân runtime local (WP-CLI, cùng triệu chứng):** option `skvn_pdp_related` **không tồn tại**. Owner mặc định `useCustomRelatedCard: false`. Plan076: inactive = Woo native, đúng spec. Panel screenshot là `PluginDocumentSettingPanel` (meta `_skvn_pdp_related`), **không** phải Theme Design Save. Toggle trong inspector là client state; frontend chỉ đọc option/meta đã ghi sau **Update** sản phẩm. Adapter + `product-card.css` có trên runtime (`ADAPTER_OK` / `CSS_OK`). Sản phẩm Mahi 39–45 publish.
- **Lỗ hổng source cùng triệu chứng “không đổi” (sửa 2026-11-15, chưa onsite PASS):**
  1. `setOverride(true)` cũ: `{ override: true, ...defaults, ...stored }` — `stored.override: false` đè lại false. Toggle Override không persist. `setRelated` mới ghi `override: true` nên editor có thể trông bật trong khi meta override vẫn false.
  2. `skvn_marine_related_shared_card_ready()` yêu cầu `$GLOBALS['skvn_marine_related_card_assets_ready']` chỉ set lúc `wp_enqueue_scripts` khi `is_active()` ở header. Owner off lúc enqueue (đúng case option/meta chưa có) → swap không chạy. CSS enqueue fail cũng chặn swap → HTML native y hệt.
  3. So path `=== WC()->plugin_path() . '/templates/content-product.php'` — tokenize / `realpath` / `WP_PLUGIN_DIR` lệch một dấu `/` là không swap.
  4. `get_post_meta` JSON string hoặc `stdClass` → `! is_array` → bỏ override, rơi về option site (thiếu option = owner off).
- **Không phải:** thiếu file P4 trên local runtime; related.php không render; upsells (`You may also like`); chip/Floating CSS (swap chưa xảy ra nên CSS card không liên quan); DP-10 `"1"` (panel đã mount).
- **Chống tái diễn:** deploy theme **và** plugin cùng gói — `inc/pdp-related.php` + `inc/templates/related-product-card.php` phải có trên runtime, không chỉ ZIP plugin. “panel checked” ≠ evidence persist. Trước khi đổ CSS/deploy: theme file exists, `wp option get skvn_pdp_related`, `wp post meta get <id> _skvn_pdp_related`, frontend grep `skvn-related-shared-card`. Phân biệt Theme Design Save group `related` (option site) với Update sản phẩm (meta). Swap khi owner on, không gắn bắt buộc với enqueue-time CSS. Path Woo: exact **hoặc** suffix `/woocommerce/templates/content-product.php`. Meta object: cast JSON/`stdClass` trước `is_array`. Override last khi spread: `{ ...defaults, ...stored, override: true }`.
- **Fixed (source 2026-11-15):** theme `inc/pdp-related.php` (ready không gate assets_ready; path suffix/realpath; product id captured ở enqueue); plugin `pdp_related_cast_stored`; `panel.tsx` override last + `override === 1`. Mocked: hooks 16 PASS, sanitize 15 PASS. Cần `npm run build` cho panel, Update sản phẩm hoặc Save Theme Design, hard-refresh. **Chưa runtime PASS.**
- **Casebook:** `docs/debug-casebook/PITFALLS.md` Pitfall 12. Runbook `docs/testing/pdp-related-card-1.3.22.md`.

### DP-12 — `npm run build` / zip plugin ≠ theme `style.css`; GP `.alignfull` bleed còn khi reset chỉ nằm theme [2026-11-19] · ARCHIVED → CONVENTION

- **Status:** `DIGESTED_TO_CONVENTION` (2026-11-19).
- **Luật có hiệu lực:** `.context/CONVENTION.md` **A9.1–A9.3**, Recipe 15; dự án: `docs/standards/css-layout-safety-contract.md`, GLOBAL A13.
- **Bản ghi đầy đủ:** `.context/PITFALLS_ARCHIVE.md` (§ DP-12) — số đo onsite, bảng audit surface.
- **Casebook:** `docs/debug-casebook/PITFALLS.md` Pitfall 13 (giữ nguyên).



### DP-13 — Step Slider 100svh bắt đầu dưới header sticky, thanh bước rơi khỏi màn đầu [2026-11-19] [CORRECTED 2026-11-19]

Đính chính: đoạn số đo bên dưới là **một lần tải** (CSS `?ver=1795044073`, viewport 1920×1080, scroll 0). Không phải nguyên nhân đã khóa. Audit `docs/testing/test-page-2-css-audit.md` (15:09–15:50, CSS `?ver=1795074897`, file CSS không đổi giữa 15:36 và 15:50) ghi chiều cao slider **không ổn định**:

- 15:09, viewport 1920×903: mặt slide ~780px, tab dưới nếp — khớp luật `min-height: 100svh`.
- 15:47–15:50, viewport 1920×959, một slider: tab nằm **trong** viewport (y 490–610), slider chỉ cao ~522px, còn khoảng trắng ~115px giữa mặt tối và thanh tab, H2 chui lên dưới header. `data-height-mode="viewport"` không đổi.

Luật trong file build (audit §3.2) là `min-height: 100svh` trên vỏ và `min-height: calc(100svh - tab)` trên `.swiper` khi có `.is-ready`. Với viewport 959 và tab 120px, tab phải ở y 927–1047, ngoài viewport. Lần 15:47 không ra số đó. Nghi phạm trong audit, chưa xác minh: `.is-ready` không được gắn vì `try/catch` rỗng nuốt lỗi khởi tạo, hoặc cache CSS cũ (cùng `?ver=`). Chưa kiểm class `is-ready` và computed height sau hard reload thì **không** kết luận header sticky là nguyên nhân ổn định, và không sửa khoảng trắng / chữ bị che.

Việc audit đã chứng minh, lần ghi DP-13 bỏ sót:

1. Hai vạch trắng dọc = bậc nền tab active `hsla(0,0%,100%,.09)` với tab kề `transparent`. Bấm đổi tab thì vạch chạy theo. Không có border dọc.
2. Vạch trắng ngang = `border-top` 1px của `.skvn-step-slider__tabs` cộng `border-top` 2px của `.skvn-step-slider__tab`.
3. Vệt trắng hai đầu = `mask-image` mờ 0.75rem khi 4 tab không tràn.
4. Nền lệch: ảnh 3840×2160 `object-fit: cover` cắt khác mỗi viewport; slide 1 và 4 là gradient tâm sáng ở hai góc đối nhau; focal đang 50%/50%.

Cấm 6 vẫn cấm trừ header cho đến khi human chọn phương án A hoặc B trong audit §3.4. Bước 1 của audit là chẩn đoán `.is-ready`, trước mọi sửa chiều cao.

- **Case:** `https://minhhaifishery.com/test-page-2/`, viewport 1920×1080, scroll 0. Ảnh và chữ thấy được. Số bước và nhãn (`01 SOURCING` …) không có trên màn đầu. Artifact (`step-slider-prototype.html`) không có header site, thanh bước dính đáy đúng khung nhìn.
- **Số đo (scroll 0):** `.site-header.has-inline-mobile-toggle` `position: sticky`, cao 88px, vẫn chiếm flow. `.skvn-step-slider` top 88, cao 1080, đáy 1168 (dưới nếp 88px). `.skvn-step-slider__tabs` `position: absolute; bottom: 0`, top 1047, cao 121. Số bước top 1094, nhãn top 1109 — cả hai dưới 1080. Phần thanh còn trong màn ≈ 33px. Inline trên root: `--skvn-step-slider-tab-height:120px; --skvn-step-slider-progress-color:#7ec8e3`. CSS live `style-frontend.ts.css?ver=1795044073`.
- **Sau khi cuộn đúng 88px:** thanh nằm sát đáy viewport (top 959, bottom 1080), nhãn đọc được. Lệch là màn đầu, không phải thanh không tồn tại.
- **Lệch plan 081 §9:** viewport phải là `min-height: 100svh` trên **vỏ** `.skvn-step-slider`, tab **in-flow**, stage = `100svh − tab height`. Live: `min-height` của vỏ là `0px`, vỏ không phải flex, tab absolute đè lên `.swiper` cao 1080. DOM swiper có class `swiper-autoheight`. Source `frontend.ts` đang ghi `autoHeight: false` — bundle trên site không phải file source đó.
- **Vì sao “đúng câu plan” vẫn không ra ảnh artifact:** Cấm 6 cấm trừ header. Header sticky vẫn chiếm 88px flow, nên hộp `100svh` luôn kết thúc thấp hơn màn đầu đúng bằng header. Tab 54px (default plan) sẽ khuất hết (54 < 88). Tab 120px (attribute đang lưu) chỉ ló ~33px, không đủ tới dòng số và nhãn. Agent các lượt 081/085 đối chiếu checklist source với câu plan, không đo scroll 0 trên trang có header.
- **Không phải:** progress `#7ec8e3` thay `#3ddc84`, nút Play ẩn, không có counter `01/04`. Plan 081 Cấm 3 và Cấm 4 khóa những chỗ đó. Không phải DP-12 (lần đo này slider rộng 1905, left 0).
- **Chưa sửa.** Source working tree đã chuyển tab sang `position: relative` trong cột flex và `min-height` swiper `calc(100svh - tab)`. Cách đó gần §9 hơn bundle đang live, và vẫn không kéo thanh lên màn đầu chừng nào vỏ còn `100svh` dưới header. Chưa runtime PASS.
- **Casebook:** `docs/debug-casebook/PITFALLS.md` Pitfall 14.

### DP-14 — Dashicon string không vẽ glyph trong canvas iframe [2026-11-20]

- **Case:** Slider editor, nút Add slide. `Button` `icon="plus-alt2"` (`src/slider/editor/canvas.tsx`) không hiện dấu cộng. Chữ "Add slide" vẫn hiện.
- **Nhãn nguyên nhân: suy luận từ source, chưa đo iframe.** Chưa mở DevTools trong canvas để xác nhận document iframe không có `<link>` `dashicons` và `font-family` của span không phải `dashicons`. Cơ chế dưới đây đọc từ WordPress 7.1.4 local (`D:\Github\minhhaifish`), không phải từ một lần computed style.
- **State delta:**

```text
State A (glyph hiện): dashicon string trên chrome admin / PluginSidebar — document cha đã enqueue dashicons.css
State B (không glyph): cùng prop trên block edit, vẽ trong canvas iframe
Delta:                ::before content + font-family dashicons chỉ có trong dashicons.css, không được iframe kéo vào
```

- **Cơ chế (source WP 7.1.4):** `wp.components.Button` nhận `icon` string rồi `Icon` gọi `Dashicon`, ra `<span class="dashicon dashicons dashicons-plus-alt2">` (`wp-includes/js/dist/components.js`, `Dashicon` ~26742, nhánh string ~26778, chỗ render icon ~26969). Size mặc định 20 không gắn inline width/height. Glyph là `.dashicons-plus-alt2:before { content: "\f543" }` trong `wp-includes/css/dashicons.css` ~1066, kèm `font-family: dashicons`. Handle `dashicons` đăng ký cho wp-admin (`wp-includes/script-loader.php` ~1652). `wp-includes/js/dist/block-editor.js` không chứa chuỗi `dashicons`. `wp-includes/css/dist/components/style.css` ~498 chỉ đặt flex/padding cho `.components-button.has-icon .dashicon`, không có `content` hay font.
- **Không phải:** CSS `.skvn-slider-editor__add` giấu icon (rule chỉ màu, cỡ chữ, padding). Không phải slug sai — `plus-alt2` có trong `dashicons.css`.
- **Repair (source 2026-11-20, chưa build, chưa runtime PASS):** `canvas.tsx` đổi sang `icon={ plus }` `iconSize={ 20 }` từ `@wordpress/icons` (SVG dấu cộng). `build/index.ts.asset.php` không phụ thuộc `wp-icons`; WP 7.1 không có `wp-includes/js/dist/icons.js` — package được bundle, SVG dùng `fill: currentColor` của `.components-button svg` (components CSS có trong iframe).
- **Chống tái diễn:** UI trong `edit` của block (canvas iframe) không truyền dashicon slug (`icon="plus-alt2"`) cho `Button` / `Icon`. Dùng SVG `@wordpress/icons`. Slug dashicon vẫn dùng được ở `PluginSidebar` / `PluginMoreMenuItem` vì chúng nằm document cha. Chỗ đang nằm cha: `design-sidebar/index.tsx` (`admin-customizer`), `block-clipboard/index.tsx` (`clipboard`, `editor-paste-text`).
- **Casebook:** `docs/debug-casebook/PITFALLS.md` Pitfall 15.

### DP-15 — Step Slider editor bị 100svh kéo đáy card; block sau không có margin [2026-11-20]

- **Case:** Editor, Test page 2, card Step Slider. Thu hẹp bề ngang editor thì vùng trống dưới nút Add step dài ra, viền card chạy xuống sát block kế. Block kế (nền tối) dính đáy card.
- **Nhãn nguyên nhân: quan sát selector, suy luận cascade.** Chưa đo `getComputedStyle` trong iframe. Screenshot 2026-11-20 cho thấy hộp card cao hơn header + stage 16:9 + footer. Source khớp cơ chế đó.
- **State delta:**

```text
State A (canvas rộng): stage 16:9 đã chiếm gần hết chiều cao card
State B (canvas hẹp): stage thấp theo bề ngang, đáy card vẫn dài
Delta:             min-height frontend bám chiều cao canvas, không bám stage
```

- **Cơ chế:** `style.css` đặt `min-height: 100svh` trên `.skvn-step-slider:not(.skvn-step-slider--height-content)`. Edit gắn `skvn-step-slider--height-viewport`, nên `:not(--height-content)` vẫn khớp. Class `--editor` trước đây không nằm trong selector này. Reset `min-height: 0` ở `editor.css` là (0,3,0), cùng rule với nền card. `block-editor.js` local (WP trong `D:\Github\minhhaifish`) bọc style canvas không-iframe bằng `:where(.editor-styles-wrapper)` (specificity 0). Nhánh iframe (`ExperimentalBlockCanvas`, `shouldIframe` mặc định) không bọc. Vì vậy (0,3,0) lẽ ra thắng (0,2,0) khi cả hai sheet cùng document. Reset đã có trong `build/index.ts.css` mà card vẫn dài, nên người sửa không được coi reset là đủ. Loại `--editor` khỏi rule viewport thì `100svh` không còn phần tử để khớp.
- **Margin:** `useEditorPreviewFrame` (`src/shared/editor-preview-frame.ts`) chỉ cộng `margin-block-start` khi sibling phía trên cũng có `skvn-editor-preview-frame`, và chỉ khi hai hộp chồng ngang. Block phía dưới không phải frame thì adjustment về 0. Hook không đặt margin dưới.
- **Không phải:** đổi tỉ lệ stage. 16:9 thấp đi khi hẹp là đúng; phần kéo dài là vỏ card. Không phải `frontend.ts` ghi inline `minHeight` — hàm đó return khi không có `.swiper`, editor không render `.swiper`.
- **Fixed (source 2026-11-20, chưa build, chưa runtime PASS):** `style.css` thêm `:not(.skvn-step-slider--editor)` vào rule `min-height: 100svh` và vào rule `.skvn-step-slide { height/min-height: 100% }`. `--editor` chỉ có trên `useBlockProps` trong `edit.tsx`, không có trong PHP render. `editor.css` thêm `margin-block-end: 10px` trên card, cùng 10px mà hook đang nhắm giữa hai frame. Frontend đã lưu không đổi.
- **Chống tái diễn:** Rule viewport (`svh`/`vh`) của block không được khớp root editor. Loại bằng class chỉ editor đặt trên `useBlockProps`, không đè bằng reset `min-height: 0` rồi coi là xong. Khoảng cách với block thường phía dưới là margin của chính card editor. Hook đo frame chỉ lo khoảng giữa hai frame.

### DP-16 — Step slide: FocalPointPicker import sai package làm React #130; getMedia deprecated 6.9 [2026-11-20]

- **Case:** Editor trên `https://minhhaifishery.com/`, console cùng lúc hai dòng. Preview block có thể trắng với `BlockCrashWarning`.
- **Console:**

```text
'getMedia' is deprecated since version 6.9. Please use the 'postType', 'attachment' entity via the 'getEntityRecord' function instead.
Error: Minified React error #130; args[]=undefined&args[]=
```

- **Nhãn:** #130 = element type không phải string/function. Decoder React 18: `args[]=undefined` là type của element bị `undefined`. Stack minify không nêu tên component. Import sai là quan sát trên source và trên file dist local. Việc chính dòng #130 này đến từ picker là suy luận cho đến khi build mới hết lỗi.
- **Cơ chế picker:** `src/step-slide/edit.tsx` import `FocalPointPicker` từ `@wordpress/block-editor`. Dist local `wp-includes/js/dist/block-editor.js` không có export `FocalPointPicker`. `wp-includes/js/dist/components.js` có (`FocalPointPicker: () => focal_point_picker_default`). Named import từ package external không có export thì binding là `undefined`, build không báo. Picker chỉ mount khi step đã có ảnh (`hasImage`). Cùng file Hero `src/slide/edit.tsx` import picker từ `@wordpress/components`. Khác DP-06: ở đây component có thật, nhưng nằm package kia.
- **Cơ chế getMedia:** Cảnh báo là shorthand `select('core').getMedia` bị deprecated từ 6.9. Thay bằng `getEntityRecord( 'postType', 'attachment', id )`. Record attachment vẫn có `source_url` và `alt_text`. Gọi khi không có id thì bỏ qua, không query `0`.
- **Không phải:** `getMedia` không phải nguyên nhân #130. Deprecation không unmount được block. Các chỗ còn `getMedia` nên cảnh báo có thể còn sau khi step slide đã đổi: `src/slide/edit.tsx`, `src/slider/editor/canvas.tsx`, `src/feature-showcase/edit.tsx`, `src/product-category-grid/details.tsx`.
- **Fixed (source 2026-11-20, chưa build, chưa runtime PASS):** `step-slide/edit.tsx` import `FocalPointPicker` từ `@wordpress/components`. `useSelect` đọc ảnh bằng `getEntityRecord( 'postType', 'attachment', imageId )`.
- **Chống tái diễn:** Trước khi import một component Gutenberg, grep tên export trong `wp-includes/js/dist/<package>.js` của runtime đang chạy (`FocalPointPicker:` phải có trong file đó). Hero đã dùng package nào thì step slide dùng đúng package đó. Không gọi `getMedia` trong code mới.

### DP-17 — Đổi default `align` để co thẻ editor làm Step Slider trang chính còn 1200px [2026-11-21]

- **Case:** https://minhhaifishery.com/test-page-2/, viewport 1920×1080. Step Slider từng full hàng. Sau lượt chrome editor, slider rộng 1200px, dính mép trái, khoảng trắng bên phải. Hero Slider ngay dưới vẫn `alignfull`, rộng 1905px.
- **Số đo:** `.skvn-step-slider` class `alignwide`, `getBoundingClientRect` width 1200, x 0. Hàng `.entry-content` rộng 1905. `--skvn-wide-width` là `1200px`. Body có `skvn-full-width-canvas` và `full-width-content`.
- **Nhãn nguyên nhân: quan sát source và DOM.** Commit `b80df40` đặt `align.default` là `"full"`. Working tree và `build/step-slider/block.json` trên site (2026-11-21) là `"default": "wide"`. Đổi đó chưa commit. `git blame` dòng default là Not Committed Yet. Phiên editor ghi vào plan 086 như thể human 2026-11-20 chọn wide; human không chốt hướng đó. Human 2026-11-21 chọn hướng 2: trả default `full`.
- **Cơ chế:** `get_block_wrapper_attributes()` in class từ attribute `align`. Block không lưu khóa `align` lấy default trong `block.json` lúc render. Default `wide` ra `alignwide`. Theme `.skvn-full-width-canvas .entry-content > .alignwide` chặn `max-width: var(--skvn-wide-width)`. Reset full-bleed của plugin chỉ khớp `.alignfull`, nên không còn áp. GeneratePress `.full-width-content .entry-content .alignwide { margin-left: 0 }` thắng `margin: auto` của `.entry-content > *`, nên 1200px dính trái. Phần 1200px là token wide của theme SKVN. GeneratePress chỉ bỏ căn giữa.
- **Vì sao agent đụng trang chính:** Lượt chrome editor thấy thẻ Full sát hai mép canvas, Hero Slider thì wide. Agent sửa default của block đã phát hành để hai thẻ editor cùng bề ngang. `align` là hợp đồng width của trang chính, không phải kích thước thẻ editor. Thẻ editor rộng bằng canvas cộng padding của `.skvn-step-slider--editor`.
- **Cơ chế editor `alignwide alignfull` (quan sát DOM 2026-11-22):** Attribute `align: full` + `supports.align` → `useBlockProps()` **merge** class `alignfull` vào `className` của root, kể cả khi `edit.tsx` tự thêm `alignwide`. Root Step Slider: `… alignwide alignfull …`; Hero wide chỉ `alignwide`. Editor Gutenberg áp layout full lên token `alignfull`; `alignwide` thêm vào không thu hẹp thẻ. Chỉ đổi string `className` lúc gọi `useBlockProps` **không đủ** — core vẫn gắn `alignfull` sau merge.
- **Không phải:** sheet `editor.css` bị nạp ra frontend. Trang test không có `index.ts.css`. Class trên DOM không có `skvn-step-slider--editor`. DP-15 chỉ thêm `:not(--editor)` vào rule chiều cao. Không phải rule 1200px của GeneratePress: rule 1200px là theme SKVN. Bỏ GeneratePress sau này, wide vẫn 1200px.
- **Fixed (source 2026-11-21, chưa build, chưa runtime PASS):** `src/step-slider/block.json` trả `"default": "full"`. Plan [088](.context/planning/archived/plugin/step-slider/088_VER_1_3_24_STEP_SLIDER_ALIGN_DEFAULT_REPAIR_PLAN.md). Plan 086 bỏ câu default wide. `save` không đổi, không thêm `deprecated`. Block đã lưu `"align":"wide"` hoặc `"align":"full"` giữ giá trị đó. Block không có khóa `align` về full sau bản build mới. Bài đã Update lúc default là wide (test-page-2 nếu toolbar đang Wide) cần chọn Full width rồi Update.
- **Fixed editor width (source 2026-11-21, chưa build, chưa runtime PASS):** `src/step-slider/edit.tsx` — sau `useBlockProps`, `classNameWithoutAlignment()` bỏ `alignfull`/`alignwide` do core merge từ attribute; rồi `editorAlignmentClass()` chỉ thêm `alignwide` trên `--editor` khi `align` là `full` hoặc `wide`. DOM editor không được còn `alignwide alignfull` cùng lúc. Trang chính: `useBlockProps.save()` + `.entry-content .wp-block-skvn-marine-step-slider.skvn-step-slider.alignfull` trong `src/step-slider/style.css`.
- **Chống tái diễn:** Không đổi `align.default`, và không `setAttributes({ align })`, để chỉnh bề ngang thẻ editor. Muốn thẻ editor hẹp hơn canvas: sau `useBlockProps`, gỡ mọi `align*` khỏi `className` đã merge (dùng cùng filter như `classNameWithoutAlignment`), rồi gắn class căn lề **editor-only** (ví dụ một `alignwide`); render `className={…}` override, không chỉ nhét `alignwide` vào option `className` của hook. Không dựa vào `editor.css` `max-width` pixel để “chữa” khi DOM còn `alignfull`. Không đụng `save`/`style.css` frontend cho full. Block full màn giữ default `full`. Wide và Full phải vẫn khác nhau trên trang chính. Kiểm editor: root không được `alignwide` và `alignfull` cùng lúc.

### DP-18 — Preset CTA `:hover` trong block surface đè SKVN Hover Colors của `core/button` [2026-11-23]

- **Case:** Step Slide template thêm `core/button` class `skvn-cta` (outline trắng, hover demo `#4cd964`). Human đổi **Styles → Hover Colors** (Text / Background) trên nút; editor và frontend vẫn xanh cố định, không đổi theo Inspector.
- **Cơ chế:** Extension `button-hover` (`src/core-controls/button-hover/`, `modules/core-control/features/button-hover.php`) gắn marker `has-skvn-btn-hover-bg` / `has-skvn-btn-hover-text` + CSS vars. **Frontend:** marker trên `.wp-block-button`. **Editor:** `editor.BlockListBlock` gắn marker lên **wrapper list block** (ancestor), không trên `.wp-block-button` — xem comment `src/core-controls/button-hover/style.css`. Rule CTA chỉ `:not(.has-skvn-btn-hover-bg)` **trên chính** `.wp-block-button.skvn-cta` → trong editor nút không bao giờ “có marker” → preset `#4cd964` luôn thắng dù panel đã set attribute + vars trên ancestor. **Thêm (2026-11-23):** `PanelColorGradientSettings` `onColorChange`/`onGradientChange` gọi với `undefined` khi chuyển tab solid ↔ gradient → handler cũ luôn `setAttributes({ …Gradient: '' })` / `…Color: ''` → xóa giá trị vừa chọn, UI không giữ state khi đổi loại.
- **Precedent đúng:** Hero Slider `src/slider/style.css` — pill mặc định chỉ khi `:not(.has-background)`; hover custom qua marker trên wrapper (khoảng dòng 688–702). Step CTA phải bám pattern marker-gated, không chỉ copy snippet Tailwind/artifact.
- **Không phải:** `button_hover` feature tắt; attribute `skvnHoverBgColor` / `skvnHoverTextColor` không save; người dùng chỉ đổi màu nền/chữ **trạng thái bình thường** (không phải Hover Colors panel).
- **Fixed (source 2026-11-23, chưa build, chưa runtime PASS):** `src/step-slider/style.css` + `editor.css` — rule custom dùng **cả** `.has-skvn-btn-hover-* .wp-block-button.skvn-cta` (editor ancestor) và `.wp-block-button.skvn-cta.has-skvn-btn-hover-*` (frontend PHP); preset đặt trước, custom specificity cao hơn đè. `src/core-controls/button-hover/index.tsx` — no-op khi handler nhận `undefined`; chỉ clear attribute kênh đối lập khi nhận giá trị truthy mới.
- **Phân tích (2026-11-23, chưa code):** [089](.context/planning/archived/plugin/hover-marker/089_VER_1_3_25_HOVER_MARKER_PRESET_CASCADE_REPAIR_PLAN.md). Inventory finding: `docs/testing/archives/audits/hover-marker-gradient-panel-pattern-inventory.md`. HMGP-009/010/011 vẫn OPEN; hướng sửa khuyến nghị là A trong plan 089. *(Đính chính 2026-11-23: “vẫn OPEN” superseded — source đã sửa theo bullet Fixed cascade bên dưới, chưa runtime PASS.)*
- **Fixed cascade preset theme (source 2026-11-23, chưa build, chưa runtime PASS):** HMGP-009/010/011 — `src/core-controls/button-hover/style.css` và `modules/core-control/features/button-hover.php` nâng selector marker lên `(0,6,0)` (thêm `.wp-block` editor / `.has-skvn-button-hover` cả hai surface), `!important` chỉ trên `color`/`background`; `transition` giữ không `!important`. Contract Quy tắc 1–2 sửa cùng lượt + Quy tắc 7 (năm luật AP-16). Plan [089](.context/planning/archived/plugin/hover-marker/089_VER_1_3_25_HOVER_MARKER_PRESET_CASCADE_REPAIR_PLAN.md) + [090](.context/planning/archived/plugin/hover-marker/090_VER_1_3_25_WP6_HOVER_MARKER_CASCADE_EXECUTION_PLAN.md). Nút chưa marker giữ preset; `border-color` Step CTA vẫn của rule Step.
- **Chống tái diễn (agent bắt buộc khi được yêu cầu thêm preset nút / CTA trong block hoặc InnerBlocks):**
  1. Đọc `docs/standards/gutenberg-block-extension-css-contract.md` + grep `has-skvn-btn-hover` / `skvnHover` trong repo trước khi viết `:hover` cố định.
  2. So **specificity** rule preset với rule marker global và theme; preset scoped thường cao hơn → phải **gate** default hover bằng `:not(.has-skvn-btn-hover-bg)` / `:not(.has-skvn-btn-hover-text)` (tách kênh bg và text để chỉ đổi một bên vẫn giữ default bên kia). **Đính chính 2026-11-23:** gate chỉ trên `.wp-block-button` không thấy marker editor (marker nằm ở ancestor). Mục này đứng một mình vẫn tái hiện lỗi. Làm cùng luật 2 của AP-16.
  3. Thêm rule song song `.has-skvn-btn-hover-bg` / `.has-skvn-btn-hover-text` → `var(--skvn-btn-hover-*)` trên **cả frontend và editor** surface (stage focused / iframe).
  4. Default artifact (hex) chỉ là fallback khi chưa có marker; không `!important` trừ khi có evidence GP/Gutenberg đè và đã thử marker trước.
  5. Acceptance: chọn nút → Hover Colors đổi bg/text → preview editor + trang đã Update phải khớp; xóa hover custom → quay preset demo.
  6. **Audit định kỳ / handoff agent:** inventory `docs/testing/archives/audits/hover-marker-gradient-panel-pattern-inventory.md` + plan [089](.context/planning/archived/plugin/hover-marker/089_VER_1_3_25_HOVER_MARKER_PRESET_CASCADE_REPAIR_PLAN.md) + prompt rà WP6 `docs/workflows/prompts/agent-handoff-1.3.25-wp6-hover-marker-reaudit.md` + prompt pattern `docs/workflows/prompts/agent-audit-hover-marker-gradient-panel.md` — mọi finding ghi row HMGP-*; “tương tự” = cùng pattern, không cần y chang file.

### AP-16 — Thêm CSS preset CTA/nút trong block mà không tích hợp SKVN `core/button` Hover Colors

- **Xảy ra:** 2026-11-23, Step Slide `skvn-cta` theo artifact HTML; agent ship rule `:hover` cứng, human báo không đổi được Hover Colors.
- **Lỗi của agent:** (1) Chỉ port visual demo (outline + `#4cd964`) mà không đối chiếu Hero precedent và `button-hover` markers. (2) Không kiểm specificity scoped block vs extension. (3) Giả định Inspector Hover Colors “tự hoạt động” vì feature đã bật globally.
- **Vì sao (2026-11-23, viết lại để làm convention):** Hai owner cùng style một `:hover` của `core/button`. Agent giao hover cho preset của block. Extension Hover Colors bị coi là đã chạy vì panel hiện ra.

  Quan sát, thấy trong source:

  1. Template gắn `className: 'skvn-cta'` lên `core/button` (`src/step-slide/edit.tsx`). CSS block ghi hover `#4cd964`. Cùng lúc extension `button-hover` style mọi `core/button` có marker.
  2. Gate `:not(.has-skvn-btn-hover-bg)` đặt trên `.wp-block-button`. PHP gắn marker trên chính nút đó (`modules/core-control/features/button-hover.php`). Editor gắn marker lên wrapper `editor.BlockListBlock`, không lên nút (comment `src/core-controls/button-hover/style.css`; contract Quy tắc 2). Trong iframe, nút không bao giờ có class marker, nên preset luôn khớp.
  3. Contract Quy tắc 2 nói CSS editor không cần specificity cao vì iframe không có rule theme, và ghi selector editor `(0,2,1)`. Câu đó sai. `inc/setup.php` gọi `add_editor_style( 'style.css' )`. Rule editor thực tế là `(0,4,0)`. Preset Step CTA scoped khoảng `(0,6,0)`, cao hơn marker global.
  4. Hero đã gate hover bằng marker trên wrapper trước khi có Step CTA: `src/slider/style.css` khoảng dòng 676–713.
  5. Skill `html-2-gutenberg`: màu artifact chỉ là gợi ý, không giữ hex prototype trong output. `#4cd964` vẫn thành rule của block.
  6. `button_hover` gắn Inspector lên mọi `core/button`. Panel hiện và attribute lưu được không chứng minh rule hover của extension đã thắng.
  7. `PanelColorGradientSettings` gọi handler kênh không dùng với `undefined` khi đổi tab solid/gradient. Diagnosis 2026-06-23 nằm ở `docs/ideations/promoted/button-hover/button-hover-diagnosis.md`. Handler dạng `value || ''` ghi rỗng và xóa attribute kia. `undefined` không phải user xóa. File ideation không thuộc context bắt buộc khi code block mới, nên handler sau copy lại kiểu xóa cả hai kênh.

  Suy luận, chưa có transcript lượt code: acceptance của task là khớp ảnh artifact, không có bước hover sau khi đổi Hover Colors, nên xanh `#4cd964` bị tính là đúng. Agent không mở `src/slider/style.css` và `button-hover/style.css` vì file task nằm trong Step Slider. Câu contract ở mục 3 khiến iframe trông an toàn.

- **Luật rút được (gán 1.3.25 / WP6, plan 089; digest vào contract CSS extension khi có lệnh code, chưa ghi `CONVENTION.md`):**
  1. `core/button` trong block plugin có hai owner hover: preset của block và extension `button-hover`. Hex trên artifact chỉ là fallback khi chưa có marker.
  2. Marker editor và frontend không cùng element. Cấm gate chỉ bằng `:not(.has-skvn-btn-hover-*)` trên `.wp-block-button`. Rule custom phải có selector ancestor (editor) và selector self (frontend). Specificity của rule custom phải cao hơn preset và cao hơn rule theme đang vào iframe.
  3. Panel Hover Colors hiện ra không phải nghiệm thu. Đổi màu, hover trong editor và trên trang đã Update, rồi xóa custom để preset hiện lại.
  4. `onColorChange` / `onGradientChange`: `value === undefined` thì return. Chỉ xóa attribute kênh kia khi value mới là truthy.
  5. Không dùng câu contract “iframe editor không có theme rule, specificity `(0,2,1)` là đủ”. So specificity với `style.css` của theme trước khi chốt selector.
- **Rule:** Mọi task thêm/thiết kế **preset style cho `core/button` bên trong block plugin** (template InnerBlocks, class marketing như `skvn-cta`, slide content, collection card CTA) → làm theo năm luật ở trên và checklist DP-18 trước khi ship `:hover`, không chỉ sửa sau khi human phàn nàn.
- **Evidence:** `src/step-slide/edit.tsx` (`skvn-cta`); `src/step-slider/style.css` / `editor.css` (trước fix, `#4cd964`); `src/slider/style.css` Hero marker-gated hover; `modules/core-control/features/button-hover.php`; `src/core-controls/button-hover/style.css`; `inc/setup.php` `add_editor_style`; `docs/standards/gutenberg-block-extension-css-contract.md` Quy tắc 2; `docs/ideations/promoted/button-hover/button-hover-diagnosis.md`. Plan sửa phần theme còn OPEN: [089](.context/planning/archived/plugin/hover-marker/089_VER_1_3_25_HOVER_MARKER_PRESET_CASCADE_REPAIR_PLAN.md).
- **Tránh:** Không đóng task “đã có nút mặc định” nếu chưa verify Hover Colors trên cùng nút. Ghi tension chỉ khi product **cố ý** khóa hover (cần human decision), không im lặng đè extension. Năm luật thuộc 1.3.25 WP6: khi code thì ghi vào `docs/standards/gutenberg-block-extension-css-contract.md`. Không digest cả pitfall sang `CONVENTION.md` trong lượt gán scope.

### DP-19 — `PluginDocumentSettingPanel` import `@wordpress/components` → React #130; panel đã chuyển sang `wp.editor` (WP 6.6+) [2026-11-23]

- **Case:** Onsite vipafood — mở block editor (đặc biệt **sản phẩm Woo**), console `Minified React error #130; args[]=undefined`. Human không chỉnh sửa được; có lúc critical error admin (gỡ Elementor/Jetpack/Pojo là việc riêng — PHP/plugin khác).
- **Cơ chế (cùng họ DP-06):** React #130 = render component `undefined`. `dependency-extraction-webpack-plugin` map `import { PluginDocumentSettingPanel } from '@wordpress/components'` → `wp.components.PluginDocumentSettingPanel`. Trên runtime onsite: `typeof wp.components.PluginDocumentSettingPanel === 'undefined'`. `__experimentalPanelColorGradientSettings` vẫn là `function` — **không** phải nguyên nhân lần này.
- **Vì sao sai package:** WordPress **6.6+** gom extensibility (`PluginDocumentSettingPanel`, `PluginSidebar`, …) sang `@wordpress/editor` → global `wp.editor.PluginDocumentSettingPanel`. WP **6.4–6.5** vẫn có trên `wp.editPost`. **Không** có trên `wp.components` (plan084 PCA-10 đã cảnh báo; trước đó code PDP/Product design copy import cũ).
- **Chỗ gãy trong repo:** `src/pdp-related/panel.tsx`, `src/product-design/panel.tsx` — `registerPlugin` luôn load trong bundle editor; khi `postType === 'product'` render `<PluginDocumentSettingPanel>` → crash (surface API sai package — DP-19). **[CORRECTED 2026-11-24]** `return null` khi `postType !== 'product'` **không** đủ nếu `useEntityProp( 'postType', 'product', … )` đã chạy **trước** guard — tái hiện #130 trên **page/post** khi mở block **Options (⋮)**; xem DP-20 case `useEntityProp`.
- **Precedent đúng trong repo:** `wp-content/themes/skvn-marine/assets/js/page-display-controls.js` dùng `wp.editPost.PluginDocumentSettingPanel` và **chỉ** `registerPlugin` khi panel tồn tại.
- **Fixed (source 2026-11-23):** `src/shared/plugin-document-setting-panel.tsx` — resolve runtime `wp.editor?.PluginDocumentSettingPanel ?? wp.editPost?.PluginDocumentSettingPanel ?? wp.components?.PluginDocumentSettingPanel`; nếu không có thì `return null` (không crash). Hai panel import wrapper thay vì `@wordpress/components`. Milestone 1.3.25 WP4. **Onsite:** chỉ hết #130 từ hai panel PDP/Product design khi đủ deploy + deps — nếu vẫn #130 xem **DP-20** (asset/deploy + slot khác).
- **Evidence:** Console vipafood 2026-11-23: `wp.components.PluginDocumentSettingPanel === undefined`; `__experimentalPanelColorGradientSettings` vẫn `function`. [WP 6.6 unified APIs](https://make.wordpress.org/core/2024/06/18/editor-unified-extensibility-apis-in-6-6/). Plan [084](planning/archived/plugin/convention/084_VER_1_3_25_PLUGIN_CONVENTION_GAP_AUDIT.md) PCA-10 / WP4.
- **Tránh:** Trước khi dùng `PluginDocumentSettingPanel` (hoặc slot fill document): trên WP runtime đích chạy `typeof wp.editor?.PluginDocumentSettingPanel`, `wp.editPost?.PluginDocumentSettingPanel` — không tin typings/npm. Một wrapper dùng chung; không import từ `@wordpress/components`. Sau sửa phải `npm run build` rồi deploy **cả** `build/index.ts.js` **và** `build/index.ts.asset.php` (DP-20). Critical error admin do plugin khác → tách chẩn đoán khỏi React #130 Marine Blocks.

### DP-20 — React #130 vipafood sau build DP-19: thiếu `index.ts.asset.php` (deps rỗng) + webpack external lúc init + `onToggle` panel [2026-11-24]

- **Case:** https://vipafood.com — sau `npm run build` và upload `index.ts.js`, editor vẫn `Minified React error #130; args[]=undefined`. Stack: `onToggle` / `onClick` → `components.min.js`, có nhánh `createRoot` → `edit-post.min.js`. Lúc trước có critical admin (Elementor/Jetpack/Pojo) — tách riêng; lần này là editor React.
- **Kỳ vọng sai dễ mắc:** Console sau khi editor đã load: `typeof wp.editor.PluginDocumentSettingPanel === 'function'` → **không** chứng minh bundle Marine Blocks đã có deps đúng hoặc không còn component `undefined` khác. DP-19 có trong JS (`editor?.PluginDocumentSettingPanel` trong dist) **vẫn có thể** #130 vì nguyên nhân khác.

#### Kết quả debug onsite (human + console, 2026-11-24)

**A — API WordPress (đủ cho Document panel sau DP-19):**

```js
{
  editor: typeof wp?.editor?.PluginDocumentSettingPanel,   // "function"
  editPost: typeof wp?.editPost?.PluginDocumentSettingPanel, // "function"
  components: typeof wp?.components?.PluginDocumentSettingPanel, // "undefined" (đúng WP 6.6+)
}
```

**B — Fingerprint bundle (fetch, cache-bust):**

```js
// index.ts.js
{ dp19_resolver: true }  // chuỗi editor?.PluginDocumentSettingPanel có trong dist onsite
```

**C — Asset PHP (deploy gap — bằng chứng chính):**

```text
GET .../build/index.ts.asset.php?nocache=... → HTTP/1.1 404 Not Found
{
  http_ok: false,
  version: undefined,
  deps_count: 0,
  has_wp_editor: true,      // false positive: chuỗi lẫn trong HTML trang 404
  has_wp_edit_post: false   // xác nhận không phải nội dung asset thật
}
```

**D — API khác lúc console (sau load, không chứng minh thứ tự lúc bundle chạy):**

```js
PluginSidebar_editPost/editor → function
panelGradient_exp → function
LinkControl_exp → function
FocalPointPicker → function
```

**E — Stack trace (lần crash sau build):** `#130` + `onToggle` / `onClick` → `components.min.js`. **Không** đọc được tên component từ minify — #130 = **một** JSX type `undefined`. Human onsite 2026-11-24 chốt UI: nút **Options (⋮)** trên **toolbar block** (dropdown `components-dropdown-menu`, `aria-label="Options"`). Giả thuyết đầu: fill `BlockSettingsMenuControls` — **bác** onsite khi `block_clipboard: false` → `skvn-marine-block-content-actions` không đăng ký. **Bisect lượt 1:** document panels product (`useEntityProp`) — **Bisect lượt 2 (sau deploy shell `ver=cc124d93…`):** `skvn-marine-design` — case **Design sidebar** (section dưới); product panels shell đã fix nhưng không còn là nguồn duy nhất.

**F — Thứ tự script onsite (regex `/dist/…`, 2026-11-24):** `components` 34 → `block-editor` 43 → `editor` 94 → `edit-post` 96 → **marine** 116 → `depsOk: true`. **Đã loại** race deps làm nguyên nhân duy nhất; còn lại import external lúc **evaluate module** hoặc API sai surface.

**G — Fingerprint bundle DP-20 onsite (đủ resolver):**

```js
{ dp19: true, dp20_sidebar: true, dp20_gradient: true }
// Sau fix menu block — thêm khi deploy:
// js.includes('blockEditor?.BlockSettingsMenuControls')
```

#### Bản đồ surface editor (convention — digest `CONVENTION.md` / PCA-10 khi human lệnh; đọc pitfall này khi thêm slot Fill)

Marine Blocks chạm **bốn loại “menu/panel” khác nhau**. Nhầm surface → import sai package → #130 hoặc menu trống.

| Surface | UI (human thấy) | API / global đúng | Package npm (không phải source runtime) | Wrapper repo |
|--------|------------------|-------------------|----------------------------------------|--------------|
| **Document** (post/product meta) | Sidebar phải editor: “Related products”, “Product page”, “SKVN Page Display” | `wp.editor.PluginDocumentSettingPanel` → fallback `wp.editPost` | Trước 6.6 hay import nhầm `components` | `src/shared/plugin-document-setting-panel.tsx` |
| **Plugin sidebar** | Sidebar trái: tab “Marine Blocks” / customizer icon | `wp.editor.PluginSidebar` → fallback `wp.editPost` | `@wordpress/edit-post` (external) | `src/shared/plugin-sidebar.tsx` |
| **Editor chrome** | Menu ⋮ **trên cùng** editor (More tools / Save, v.v.) | `wp.editor.PluginMoreMenuItem` | `@wordpress/editor` | `src/shared/plugin-more-menu-item.tsx` |
| **Block ⋮ Options** | Nút **Options** trên **toolbar block** đã chọn (HTML: `components-dropdown-menu__toggle`, label Options) — menu Copy/Paste block, Convert, Lock… | `wp.blockEditor.BlockSettingsMenuControls` | `@wordpress/block-editor` (Fill slot, **không** `edit-post`) | `src/shared/block-settings-menu-controls.tsx` |

**Block ⋮ vs Editor ⋮:** `PluginMoreMenuItem` / block-clipboard **whole block** ≠ `BlockSettingsMenuControls` / block-content **Copy content–Paste content only** (plan057). Cùng có chữ “clipboard” trong `skvn_core_controls` nhưng **hai menu khác nhau**.

**Inspector experimental:** `__experimentalPanelColorGradientSettings` (hover `core/button`, slide background) → `src/shared/panel-color-gradient-settings.tsx`. Chưa bọc: `__experimentalLinkControl` (Feature Showcase) — nếu #130 khi mở panel link, làm cùng pattern.

#### Case menu ⋮ từng block — `BlockSettingsMenuControls` (onsite vipafood, 2026-11-24)

- **Feature:** Core Control `block_clipboard` (option `skvn_core_controls`; UI “content actions” plan057). Entry: `src/core-controls/block-content/index.tsx`.
- **Hành vi mong đợi:** Chọn một block root được support (collection, slider, …) → bấm **Options** trên block → thấy nhóm **Marine Blocks** với **Copy content** / **Paste content only**.
- **Sai (trước fix):** Mở Options → console `#130` ngay; stack `onClick` / dropdown `components`; toàn editor có thể blank phần menu.
- **Cơ chế:** `import { BlockSettingsMenuControls } from '@wordpress/block-editor'` → webpack external `window.wp.blockEditor.BlockSettingsMenuControls` gán **lúc module evaluate**. Pattern giống DP-19/20: closure giữ reference `undefined` nếu race hoặc build/deps lệch; hoặc Fill vẫn mount với type `undefined` khi dropdown mở — **lần đầu render menu block** (không cần PanelBody `initialOpen`).
- **Không phải:** Panel Document (product) đã DP-19; Marine sidebar DP-20; `#130` khi **depsOk true** + fingerprint DP-20 full vẫn có thể do slot này.
- **Fixed:** `src/shared/block-settings-menu-controls.tsx` — `resolve()` lúc render; `registerPlugin( 'skvn-marine-block-content-actions' )` **chỉ** khi `hasBlockSettingsMenuControls()` (không đăng ký fill “chết” trên runtime thiếu API).
- **Tái hiện / verify onsite:**
  1. `typeof wp?.blockEditor?.BlockSettingsMenuControls` → `"function"`.
  2. Bật `block_clipboard` trong plugin settings (nếu default off thì bật để thấy menu).
  3. Chọn block → Options → không #130; thấy Marine Blocks group.
  4. Dist: `index.ts.js` chứa `blockEditor?.BlockSettingsMenuControls` (sau build có fix).
- **Evidence:** Human DOM Options button; deps matrix F; plan [057](planning/archived/plugin/content-actions/057_FUTURE_CANDIDATE_BLOCK_CONTENT_COPY_PASTE.md) P3; runbook `docs/testing/block-content-actions.md`.

#### Case Document panels product — `useEntityProp` trước guard `postType` → Options (⋮) #130 (vipafood, bisect 2026-11-24)

- **Case:** https://vipafood.com — editor **page/post** (không phải product). Bấm **Options (⋮)** trên toolbar block → `#130` + `onToggle` / `onClick` → `components.min.js`. Bundle DP-19/20 đã deploy (`dp20_minified: true`, `ver` index.ts.js khớp). `block_clipboard: false` → không phải `BlockSettingsMenuControls`. Rank Math tắt → vẫn lỗi.
- **Hành vi mong đợi:** Panel “Product page” / “Related products” chỉ entity `product`; **page/post** editor không gọi meta product; block Options native không crash.
- **Sai (trước fix):** `ProductDesignPanel` / `PdpRelatedPanel` gọi `useEntityProp( 'postType', 'product', 'meta' )` (và hook PDP khác) **trước** `if ( postType !== 'product' ) return null`. `registerPlugin` vẫn mount mỗi lần editor re-render (kể cả khi chưa mở Document sidebar). Re-render do mở dropdown block ⋮ → state/editor lệch → React #130 (không nhất thiết render `PluginDocumentSettingPanel` trên page).
- **Bisect onsite lượt 1 (trước shell fix):** `unregisterPlugin('skvn-marine-design')` → OK. `skvn-marine-product-design` / `skvn-marine-pdp-related` → lỗi. **Lượt 2 (sau deploy shell, `hasFixOnSite: true`):** unregister product + pdp (`getPlugin` → `undefined`) → **vẫn** #130; **A** chỉ `skvn-marine-design` → OK; **B** chỉ `skvn-page-display-controls` → lỗi (design còn chạy); **C/D** gỡ design → OK — xem case Design sidebar.
- **Không phải:** Rank Math `lodash` (đã tắt, vẫn #130). Fill menu block `block-content-actions` (chưa đăng ký). `PluginDocumentSettingPanel` wrapper undefined (runtime `wp.editor` OK). Stack `onToggle` **không** chứng minh đúng surface — Document plugin vẫn có thể gây crash khi toggle UI **khác** (dropdown block) vì cùng cây React editor.
- **Fixed (source 2026-11-24):** Tách shell + fields: outer chỉ `useSelect( postType )`; `return null` khi không `product`; inner (`ProductDesignPanelFields` / `PdpRelatedPanelFields`) mới `useEntityProp` + `PluginDocumentSettingPanel`. Files: `src/product-design/panel.tsx`, `src/pdp-related/panel.tsx`. **Onsite:** shell đúng (`ver` khớp) nhưng #130 còn do **Design sidebar** — không dừng ở case này.
- **Quy ước (bắt buộc khi `registerPlugin` + product meta):**
  1. **Không** `useEntityProp` / `useEntityRecord` / `useEntityId` cho CPT khác **trước** khi chắc `getCurrentPostType()` khớp — Rules of Hooks: guard bằng **component con** mount có điều kiện, không chỉ `return null` sau hook sai entity.
  2. Pattern: `function PluginShell() { const postType = useSelect(...); if ( postType !== 'product' ) return null; return <PluginFields />; }` — `PluginFields` chứa mọi hook entity/product.
  3. Chẩn đoán nhanh: reload editor → `wp.plugins.unregisterPlugin( 'skvn-marine-product-design' )` và/hoặc `skvn-marine-pdp-related` → thử Options ⋮ (chỉ session; reload đăng ký lại).
- **Evidence:** Console bisect vipafood 2026-11-24; `skvnCoreControls.block_clipboard: false`; `contentActions: false`; `design: true` sau khi bundle load đủ. Liên quan DP-19 (cùng hai file panel), không thay wrapper `plugin-document-setting-panel.tsx`.

#### Case Design sidebar — `registerPlugin( skvn-marine-design )` → Options (⋮) #130 (vipafood, bisect 2026-11-24 lượt 2)

- **Case:** https://vipafood.com — editor **page/post**, block thông thường, **chưa** mở Marine sidebar. Bundle product shell + DP-19/20 OK (`ver=cc124d93c36a84093539`, `hasFixOnSite: true`). `unregisterPlugin` product + pdp đã verify `undefined` → vẫn #130.
- **Bisect (human):** `wp.plugins.unregisterPlugin('skvn-marine-design')` → **không** #130 (A). Chỉ `skvn-page-display-controls` → **vẫn** #130 (B). Gỡ design (+ product khi cần) → OK (C/D). **`skvn-page-display-controls` không phải nguồn** khi design còn đăng ký.
- **Cơ chế (suy luận có bisect):** `registerPlugin` **luôn** render `DesignSidebar` → `PluginSidebar` với `icon={ MarineBlocksSidebarIcon }` (custom component + `useSelect` plan 080). Mỗi re-render editor (kể cả `onToggle` dropdown block ⋮) chạy lại nhánh icon/panel; stack vẫn `components.min.js`, **không** chứng minh component JSX cụ thể từ minify — bisect chỉ Marine design.
- **Không phải (lượt 2):** Product `useEntityProp` sau shell fix; `block-content-actions` (`contentActions: false`); Rank Math; page-display theme khi gỡ design đã OK.
- **Fixed (source 2026-11-24):** `src/design-sidebar/index.tsx` — (1) **`icon`:** chỉ truyền `MarineBlocksSidebarIcon` khi `getActiveGeneralSidebarName() === 'skvn-marine-design/design'`; khi đóng dùng Dashicon `admin-customizer`. (2) **Mount panel:** children sidebar (`PostDesignSidebarPanels`) chỉ khi `isOpen`; `useThemeDesign` giữ trên shell luôn mount để không discard draft Theme Design. **Onsite:** chờ build/deploy + verify 1–3 (page ⋮; mở/đóng sidebar icon; draft tab Plugin).
- **[CORRECTED 2026-11-25 — icon, AP-16]:** Mục (1) gây regression chrome (tab đóng = cây bút, mở = shift). **Không** giữ: branded icon phải luôn khi `iconUrl` (plan 080). Giữ mục (2) + wrappers/asset. Chi tiết `docs/workflows/agent-hotfix-editor-chrome-regression-method.md`.
- **[CORRECTED 2026-11-30 — icon là element, vipafood]:** Bisect lại cùng plugin. `block_clipboard: false` (không có `skvn-marine-block-clipboard`). `wp.editor.PluginMoreMenuItem` và `wp.editPost.PluginMoreMenuItem` đều `"function"`. Human: `unregisterPlugin('skvn-marine-design')` thì menu ⋮ chạy bình thường; hai panel product không phải nguồn. Editor đã load; #130 chỉ khi bấm ⋮ (stack `onToggle` / `onClick` trong `components.min.js`).
- **Cơ chế (quan sát source WordPress, không còn là suy luận “useSelect”):** `PluginSidebar` đưa `icon` vào `ComplementaryArea`, và area đó render `ComplementaryAreaMoreMenuItem` **bên trong menu ⋮** (`wp-includes/js/dist/editor.js`, `ComplementaryArea`). `MenuItem` (`wp-includes/js/dist/components.js`, `UnforwardedMenuItem`) với icon không phải string gọi `cloneElement(icon)`. Hàm `MarineBlocksSidebarIcon` không có `.type`. `cloneElement` tạo element type `undefined` → React #130 đúng lúc menu mở. Nút pin trên rail đi qua `Icon`, nhánh `typeof icon === "function"` gọi `createElement(icon)`, nên tab đóng vẫn hiện logo và không tự crash. `useSelect` trong icon không phải câu lệnh gây #130.
- **Fixed (source 2026-11-30, chưa deploy vipafood):** `src/design-sidebar/index.tsx` — `icon = iconUrl ? <MarineBlocksSidebarIcon /> : 'admin-customizer'`. `src/shared/plugin-sidebar.tsx` nhận `ReactElement`. `cloneElement` giữ `type` là component. Logo rail, hover, class `.is-open` giữ nguyên. Lazy `PostDesignSidebarPanels` giữ nguyên.
- **Chẩn đoán nhanh:** Lệnh luôn `wp.plugins.unregisterPlugin( '…' )` — không gọi `unregisterPlugin` trần. Reload editor trước mỗi vòng bisect. Liệt kê plugin: `Object.values( wp.plugins.getPlugins() ).map( ( p ) => p.name )` — không tin `Object.keys` khi runtime trả dạng lạ.
- **Quy ước:** `PluginSidebar` `icon` branded là **element** `<MarineBlocksSidebarIcon />` khi có `iconUrl`. Không truyền hàm component. Không đổi sang dashicon `admin-customizer` lúc tab đóng (AP-16).

#### Quy ước code — resolver Fill/slot (Marine Blocks; PCA-10 gap)

Áp dụng **mọi** import TSX dùng làm **type JSX** (component/Fill), không phải hook/store/function thuần (`useSelect`, `dispatch`, `parse`):

1. **Không** `import { Plugin* / Block*Fill / __experimental* } from '@wordpress/components|edit-post|editor|block-editor'` trực tiếp trong file consumer nếu export là slot Fill hoặc đã/đang chuyển package (6.6+).
2. **Thêm hoặc tái dùng** wrapper trong `src/shared/<name>.tsx`: đọc `window.wp.<package>?.<Export>` **trong function component** (hoặc helper gọi lúc render); `if ( ! Resolved ) return null`.
3. **`registerPlugin`:** Chỉ gọi khi runtime có API (`has*()` hoặc check trước register). Precedent: `page-display-controls.js` (theme), `block-content/index.tsx`.
4. **Build + deploy:** `index.ts.js` + `index.ts.asset.php` + `skvn-marine-blocks.php` (fallback deps). Fingerprint string trong dist khi debug onsite.
5. **Chẩn đoán surface:** Human mô tả **nút/panel** (Options block vs sidebar vs document) → tra bảng surface trước khi đoán `PluginDocumentSettingPanel`.
6. **`registerPlugin` + meta CPT khác:** `useEntityProp` / `useEntityRecord` chỉ trong child component sau guard `postType` (DP-20 case `useEntityProp`) — `return null` sau hook product trên page/post **không** an toàn.

**Inventory wrapper hiện tại (mở rộng khi thêm slot):** `plugin-document-setting-panel`, `plugin-sidebar`, `plugin-more-menu-item`, `panel-color-gradient-settings`, `block-settings-menu-controls`. **Pattern entity guard:** shell + fields trong `product-design/panel.tsx`, `pdp-related/panel.tsx`.

#### Cơ chế (tách ba lớp; có thể cùng lúc)

1. **Deploy thiếu `build/index.ts.asset.php`:** `skvn_marine_blocks_register_blocks()` chỉ đọc deps khi file tồn tại; thiếu file → `$editor_deps = []`. `wp_register_script( 'skvn-marine-blocks-editor', …, array() )` → WordPress có thể chạy `index.ts.js` **trước** `wp-block-editor` / `wp-edit-post` / `wp-editor`. Bundle mở đầu: `const a = window.wp.blockEditor, l = window.wp.editor, m = window.wp.components` — gán **một lần**; nếu sớm quá, `a.__experimentalPanelColorGradientSettings` hoặc `wp.editPost.PluginSidebar` (webpack external) = `undefined` **vĩnh viễn trong closure** dù vài giây sau `typeof wp.editPost.PluginSidebar === 'function'`.
2. **Webpack external ≠ DP-19:** DP-19 sửa `PluginDocumentSettingPanel` import `@wordpress/components`. Còn slot/sidebar/experimental — kể cả `BlockSettingsMenuControls` (menu **block** ⋮) — map property lúc **evaluate module**, không resolve lúc **render** (xem bảng surface).
3. **Lazy mount UI:** PanelBody `initialOpen={false}`, **hoặc** dropdown Options chỉ render Fill khi mở → #130 **trễ**, stack `components.min.js` `onToggle`/`onClick`; không suy ngay “lỗi Document panel”.

#### Không phải (lần trace này)

- Tinymce `MouseEvent.mozPressure` / WindPress source-map wasm / `getMedia` deprecated — noise.
- DP-19 nguyên nhân đầu tiên (components panel) — đã có resolver trong dist; runtime `wp.editor` OK.
- Chẩn đoán “chỉ cần build lại JS” khi asset PHP vẫn 404.

#### Fixed (source 2026-11-24, chưa onsite PASS sau lượt này)

**PHP (`skvn-marine-blocks.php`):**

- `skvn_marine_blocks_editor_script_fallback_dependencies()` — mirror deps `index.ts.asset.php` khi thiếu file asset trên host.
- `enqueue_block_editor_assets` priority 1: `skvn_marine_blocks_enqueue_editor_script()` — `wp_enqueue_script( 'skvn-marine-blocks-editor' )` để áp deps đã register.

**JS — resolve lúc render (pattern mở rộng DP-19):**

| File | Thay import trực tiếp |
|------|------------------------|
| `src/shared/plugin-sidebar.tsx` | `wp.editor.PluginSidebar ?? wp.editPost.PluginSidebar` |
| `src/shared/panel-color-gradient-settings.tsx` | `blockEditor.__experimentalPanelColorGradientSettings ?? blockEditor.PanelColorGradientSettings` |
| `src/shared/plugin-more-menu-item.tsx` | `wp.editor.PluginMoreMenuItem` |
| `src/design-sidebar/index.tsx` | → `plugin-sidebar` |
| `src/core-controls/button-hover/index.tsx` | → `panel-color-gradient-settings` |
| `src/core-controls/block-clipboard/index.tsx` | → `plugin-more-menu-item` |
| `src/slide/edit.tsx`, `step-slide/edit.tsx`, `step-slider/edit.tsx` | → `panel-color-gradient-settings` |
| `src/shared/block-settings-menu-controls.tsx` | `wp.blockEditor.BlockSettingsMenuControls` (menu ⋮ block — onsite 2026-11-24) |
| `src/core-controls/block-content/index.tsx` | → `block-settings-menu-controls`; `registerPlugin` chỉ khi `hasBlockSettingsMenuControls()` |
| `src/product-design/panel.tsx`, `src/pdp-related/panel.tsx` | Shell `postType` → inner fields; `useEntityProp` chỉ khi `product` (Options ⋮ #130 vipafood 2026-11-24 lượt 1) |
| `src/design-sidebar/index.tsx` | Lazy mount `PostDesignSidebarPanels`; `useThemeDesign` trên shell. **[CORRECTED 2026-11-30]** icon là `<MarineBlocksSidebarIcon />`, không phải hàm và không gate `isOpen` (AP-16 + MenuItem `cloneElement`) |

(Giữ `src/shared/plugin-document-setting-panel.tsx` — DP-19.)

#### Deploy onsite bắt buộc (một lượt)

1. `npm run build` trong `wp-content/plugins/skvn-marine-blocks/`.
2. Upload: `build/index.ts.js`, **`build/index.ts.asset.php`**, `skvn-marine-blocks.php` (fallback + enqueue).
3. Verify: `fetch('.../index.ts.asset.php')` → **200**, không 404; HTML view-source: script Marine Blocks **sau** `wp-edit-post` / `wp-editor`.
4. Hard refresh editor. Nếu còn #130: ghi **một** thao tác toggle + tắt thử WindPress để tách plugin ngoài.

#### Chẩn đoán nhanh (copy onsite)

```js
Promise.all([
  fetch('/wp-content/plugins/skvn-marine-blocks/build/index.ts.js?nocache=' + Date.now()).then((r) => r.text()),
  fetch('/wp-content/plugins/skvn-marine-blocks/build/index.ts.asset.php?nocache=' + Date.now()).then((r) => ({ status: r.status, text: r.text() })),
]).then(([js, asset]) =>
  console.log({
    dp19_resolver: js.includes('editor?.PluginDocumentSettingPanel'),
    dp20_block_menu: js.includes('blockEditor?.BlockSettingsMenuControls'),
    dp20_sidebar: js.includes('editor?.PluginSidebar'),
    asset_status: asset.status,
    asset_ok: asset.status === 200 && !asset.text.trim().startsWith('<'),
    asset_version: (asset.text.match(/'version'\s*=>\s*'([^']+)'/) || [])[1],
  })
);
```

**Script order (regex đúng — không dùng `wp-block-editor` trong URL):**

```js
(() => {
  const scripts = [...document.querySelectorAll('script[src]')].map((n) => n.getAttribute('src'));
  const idx = (re) => scripts.findIndex((s) => s && re.test(s));
  const marine = idx(/skvn-marine-blocks\/build\/index\.ts\.js/);
  const blockEditor = idx(/\/dist\/block-editor(\.min)?\.js/);
  const editPost = idx(/\/dist\/edit-post(\.min)?\.js/);
  const editor = idx(/\/dist\/editor(\.min)?\.js/);
  const components = idx(/\/dist\/components(\.min)?\.js/);
  return {
    marine,
    blockEditor,
    editPost,
    editor,
    components,
    depsOk:
      marine > -1 &&
      blockEditor > -1 &&
      editPost > -1 &&
      editor > -1 &&
      components > -1 &&
      marine > blockEditor &&
      marine > editPost &&
      marine > editor &&
      marine > components,
  };
})();
```

**Tránh:** Deploy chỉ `index.ts.js`; bỏ qua `.asset.php` vì “chỉ là metadata”. Dùng `php.includes('wp-editor')` trên body **404** để kết luận deploy OK. Coi API `function` trong console = đã hết race. Tiếp tục import slot fill / experimental từ `@wordpress/*` trong TSX mà không wrapper resolve-at-render cho mọi component đã/chuẩn bị chuyển package (PCA-10). **Nhầm menu block ⋮ với Editor More menu hoặc Document panel** khi human chỉ “nút Options”. **Coi `return null` sau `useEntityProp( product )` là đủ** trên page/post. **Chỉ bisect `BlockSettingsMenuControls`** khi `block_clipboard` bật / `getPlugin('skvn-marine-block-content-actions')` truthy. Đo script `depsOk` với regex `wp-block-editor` (false positive). Fingerprint dist: chuỗi minify có thể là `wp?.blockEditor` + `BlockSettingsMenuControls`, không phải literal `blockEditor?.BlockSettingsMenuControls`. Liên quan DP-19, DP-06, plan [084](planning/archived/plugin/convention/084_VER_1_3_25_PLUGIN_CONVENTION_GAP_AUDIT.md) PCA-10, plan [057](planning/archived/plugin/content-actions/057_FUTURE_CANDIDATE_BLOCK_CONTENT_COPY_PASTE.md).

**Bisect plugin Marine (session editor, sau reload đăng ký lại):**

```js
[
  'skvn-marine-design',
  'skvn-marine-product-design',
  'skvn-marine-pdp-related',
  'skvn-marine-block-clipboard',
  'skvn-marine-block-content-actions',
].forEach((id) => {
  try {
    wp.plugins.unregisterPlugin(id);
  } catch (e) {}
});
// Chọn block → Options (⋮). Clipboard/content-actions: "not registered" là bình thường khi block_clipboard off.
```

### DP-21 — Sửa scope font theme xong hero slider vẫn sans: plugin Hero đè specificity, nửa deploy [2026-11-25]

- **Case:** https://vipafood.com/home/ — Customizer **Instrument Serif**, scope **H1–H3**. H1 core (“Why Choose Us”) serif; **hai H1 trong `.skvn-slider--hero`** sans (Inter / system-ui). Human: “sửa vẫn bị” sau lượt theme (gỡ `font-family` global h1–h6, Customizer out-of-scope `h4→body`). Browser audit: `docs/testing/typography-vipafood-home-font-scope-investigation.md`.
- **Triệu chứng dễ nhầm:** Tưởng scope Customizer hỏng hoặc commit theme làm hỏng slider; thực tế **một nửa đúng** (H4 onsite PASS sau theme 1.3.25), **một nửa là plugin chưa align** plan 044 (theme own typography tokens; Hero plugin chỉ own **color**).
- **Cơ chế (cascade):**

| Rule | Selector (live) | Specificity (ước lượng) |
|------|------------------|---------------------------|
| Plugin Hero | `.skvn-slider--hero :where(h1,…,h6).wp-block-heading { font-family: Inter,… }` | **(0,2,1)** — `:where()` không tăng |
| Customizer tag | `body:not(.wp-admin) h1 { font-family: var(--skvn-font-heading) }` | (0,1,2) — **thua** |
| Theme tĩnh cũ (trước 1.3.25) | `body:not(.wp-admin) h1…h6, .wp-block-heading { font-family: var(--skvn-font-heading) }` | Mọi heading serif → **H4 trông sai scope**; đôi khi chem thua Inter trên hero tùy thứ tự |

Plan 044 §4: không patch `font-family` trong slider contrast repair — Inter trong `src/slider/style.css` + `@import` là **nợ / lệch contract**, không phải product vĩnh viễn (plan [094](.context/planning/094_HEADING_FONT_SCOPE_SLIDER_INHERIT_COMPREHENSIVE_REPAIR_PLAN.md)).

- **H4 serif (lịch sử vs hiện tại):** Trên live **2026-11-25 ~11:57**, H4 duy nhất **sans** — Customizer đã có `h4,h5,h6{font-family:var(--skvn-font-body)}`; không class `has-skvn-heading-font-family`. Nếu human thấy H4 serif **trước** deploy theme sáng cùng ngày → LIKELY rule tĩnh h1–h6 (delta ~41 byte `font-family` trong `style.css`), không phải scope PHP sai.
- **Deploy gap (hai chiều — đừng zip mù):**
  - **Theme-only deploy** của fix scope → hero vẫn sans → “fail” dù Customizer + H4 đúng.
  - **Live plugin có thể mới hơn repo local** (fill-transparent, parallaxAdvanced, …) — zip plugin từ dev **có thể downgrade** prod; gỡ Inter nên là patch trên **base đã sync**, hoặc deploy **theme shim** trước.
  - Đừng kết luận deploy từ commit hash remote nếu commit chỉ local (audit: SHA không có trên GitHub).

- **Rule:**
  1. Typography lớp B (`skvn_font_preset` + `skvn_font_heading_scope`) là **owner tag** `body` / `.editor-styles-wrapper` — **không** tự áp được vào rule component plugin có specificity cao hơn `body hN`.
  2. Task “heading scope” / 091: checklist bắt buộc **SL-FONT-01** — so `font-family` H1 **trong** `.skvn-slider--hero` vs H1 core (`docs/testing/typography-scope-isolation-1.3.6.md`).
  3. Sửa product đúng: **gỡ `font-family` Inter** khỏi `.skvn-slider` / `.skvn-slider--hero … .wp-block-heading` trong plugin (`plan 094` P1); tùy chọn gỡ `@import` Inter khi không còn reference.
  4. **Mitigation prod** (khi chưa rebuild plugin an toàn): theme inline `skvn-font-preset` thêm  
     `body:not(.wp-admin) .skvn-slider--hero h{N}.wp-block-heading` (in/out scope mirror Customizer) — specificity **>** plugin hero rule (`inc/customizer.php`, helper `skvn_marine_scoped_slider_hero_*`).
  5. Gỡ rule `font-family` global trên mọi `.wp-block-heading` trong theme **chỉ an toàn** khi Customizer enqueue ổn định **và** đã xử lý slider (plugin hoặc shim).

- **Không phải:**
  - Block H4 lưu `skvn-heading` preset (live: không có class font trên H4).
  - Chỉ cần đổi scope Customizer sang `all` để “sửa” hero — hero thua Inter, không phải thiếu scope.
  - Coi tension “slider-only Inter tạm” là lý do giữ Inter vĩnh viễn trên marketing site khi human đã chọn preset serif.

- **Fixed (source 2026-11-25, onsite hero chưa PASS cho đến khi deploy theme shim và/hoặc plugin build):**
  - Plugin: `src/slider/style.css` — bỏ `@import` Inter, bỏ `font-family` trên `.skvn-slider` và hero headings (giữ size/weight/color inherit 044).
  - Theme: `skvn_marine_scoped_slider_hero_heading_selector()` + out-of-scope twin trong `skvn_marine_build_font_preset_css()`.
  - Preset `instrument-be-vietnam` — orthogonal (body Be Vietnam Pro).

- **Verify onsite (copy):** View source có inline `skvn-font-preset` với rule `body .skvn-slider--hero h1.wp-block-heading`; fetch `build/style-view.ts.css` — không còn `font-family: Inter` trên `.skvn-slider--hero` sau plugin deploy; DevTools winning rule trên hero H1 = Instrument stack, khớp “Why Choose Us”.

- **Evidence:** Plan [091](.context/planning/archived/theme/typography/091_HEADING_FONT_SCOPE_H1_H3_REPAIR_PLAN.md), [094](.context/planning/094_HEADING_FONT_SCOPE_SLIDER_INHERIT_COMPREHENSIVE_REPAIR_PLAN.md); `inc/customizer.php`; `wp-content/plugins/skvn-marine-blocks/src/slider/style.css`; `docs/decisions/typography-scope-and-font-loading.md` §6; onsite investigation 2026-11-25.

- **Tránh:** Nghiệm thu theme scope chỉ bằng H1 ngoài slider. Deploy theme fix scope mà không kiểm hero. Push zip plugin từ repo local khi live plugin drift. Dùng `!important` trên tag để “thắng” block typography editor. Quên rebuild plugin sau sửa `src/slider/style.css` (enqueue `build/style-view.ts.css`, không file src).

### DP-22 — `step-slide` validation fail: `save` đổi overlay DOM nhưng post body vẫn `is-overlay-*` [2026-11-25]

- **Case:** Editor onsite (minhhaifishery) — `Block validation failed for skvn-marine/step-slide`. Content từ DB: `<span class="skvn-step-slide__overlay is-overlay-medium"></span>`. `save` hiện tại sinh: `<span class="skvn-step-slide__overlay" style="opacity:1"></span>`. Gutenberg so chuỗi HTML đã lưu với output `save()` — khác class + khác có/không inline `opacity`.
- **Nguyên nhân gốc:**
  1. **Hai thế hệ serialize cùng block:** Plan 079 / giai đoạn 1 Step Slider — `overlayPreset` → class `is-overlay-light|medium|strong` trên overlay, không inline opacity khi 100%. Entry `saveOverlayPresetClass` trong `src/step-slide/deprecated.tsx` (commit `42fecd2`, plan 080 sidebar cùng lượt) **vẫn là sự thật của post body đã publish**.
  2. **Pivot visual 081 không đồng bộ save:** Plan 081 chuyển gradient overlay sang CSS `.skvn-step-slide__overlay` trong `src/step-slider/style.css`, dùng `overlayOpacity` inline; `overlayPreset` không còn paint UI nhưng attribute vẫn trong `block.json`. Agent/dev đổi `src/step-slide/save.tsx` chỉ còn `style={{ opacity }}` **mà không** giữ class `is-overlay-*` → mọi slide lưu trước đó validation fail dù frontend PHP `render_callback` vẫn chạy.
  3. **`deprecated` ≠ thay `save` hiện tại:** Mảng `deprecated` chỉ giúp **parse** markup cũ; validation so **current** `save` với HTML trong comment. Không tự migrate khi chỉ thêm deprecated row.
  4. **PHP lệch TS (phụ):** `modules/step-slider-render/step-slider-render.php` cũng chỉ in `style="opacity:…"` — không gây validation (editor so save vs DB) nhưng lệch contract nếu so sánh dynamic render với static save.
- **Không phải:** Attribute `overlayPreset` “chết” trong DB (vẫn default `medium`). Lỗi InnerBlocks whitespace (`</div> `). Class `is-overlay-medium` không có rule riêng trong CSS mới — gradient nằm ở `.skvn-step-slide__overlay`; class preset là **legacy serialize + tương thích**, không phải ba mức rgba cũ của B.
- **Rule:**
  1. Đổi markup `save` của block đã có content → **so byte** với deprecated save hoặc sample post thật trước deploy; hoặc migration + bump `deprecated`, hoặc khôi phục serialize tương thích.
  2. Step slide overlay contract (sau fix 2026-11-25): class `skvn-step-slide__overlay is-overlay-{light|medium|strong}`; inline `opacity` **chỉ** khi `overlayOpacity !== 100` (khớp DB không có `style` ở 100%). Helper: `src/step-slide/overlay-preset.ts` dùng chung `save.tsx` + `edit.tsx`.
  3. `render_callback` PHP phải cùng contract với `save` để audit/zip không lệch tưởng tượng.
- **Fixed (source 2026-11-25, commit `470bc97`, chưa human reopen editor PASS):** `overlay-preset.ts`; `save.tsx` / `edit.tsx` / `step-slider-render.php` align `saveOverlayPresetClass` khi opacity 100%.
- **Evidence:** Console `blocks.min.js` validation diff (user report 2026-11-25); `src/step-slide/deprecated.tsx` `saveOverlayPresetClass`; plan [079](.context/planning/archived/plugin/step-slider/079_VER_1_3_24_FULLSCREEN_STEP_SLIDER_EXECUTION_PLAN.md) §save, [081](.context/planning/archived/plugin/step-slider/081_VER_1_3_24_STEP_SLIDER_FRONTEND_VISUAL_PLAN.md) overlay; plan [086](.context/planning/archived/plugin/step-slider/086_VER_1_3_24_STEP_SLIDER_EDITOR_STAGE_EXECUTION_PLAN.md) (deprecated giữ class, không đổi save cũ).
- **Tránh:** Coi plan 081 “bỏ preset paint” = được xóa class trong save. Chỉ sửa `edit.tsx` preview mà không sửa `save.tsx`. Deploy build mới không mở lại page có step-slider trong editor. Thêm `style="opacity:1"` khi DB không có style (default 100). Sửa hàm trong `deprecated.tsx` để “match current save” — comment file cấm; sửa `save` hiện tại hoặc migration riêng.
- **Regression ledger (debug, 2026-11-25):** Human minhhaifishery page `877` — validation overlay + background editor lệch + autosave 500; “vài commit trước còn OK”. Bisect serialize: `22910f4`/`457adb3` bỏ `is-overlay-*` trên current save, DB phase 1 giữ `is-overlay-medium`. Artifact + checklist: `docs/testing/step-slide-validation-regression-ledger.md`.
- **Prevention (2026-11-26, source guard, onsite still OPEN):** Pre-merge `tools/tests/step-slide-save-contract.test.mjs` must stay green for overlayPreset medium and overlayOpacity 100 (class `is-overlay-medium`, no `style="opacity:1"`; fixture is the published span / `saveOverlayPresetClass`, not the older gradient save). Post-build, `build/index.ts.js` must contain `is-overlay-` before zip (`quick-verify-1.3.25.mjs`). Release follows ledger `## Deploy vs code fix`. A later save-markup change extends this fixture or adds a new deprecated row. Do not edit a deprecated save to match a broken current save.

### DP-23 — `color-mix` `0%` bị build gọt thành số trần, cả `background` overlay Step Slide rơi [2026-11-27]

- **Case:** `https://minhhaifishery.com/process/` (page 877). Bốn span `.skvn-step-slide__overlay` đã in, ví dụ `style="--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:85;--skvn-step-overlay-far:0"`. Không có `opacity`. Dải không hiện.
- **Đã đo, không phải nguyên nhân:** Span có mặt (4/4). Hộp khoảng 1905×887 px. `opacity` computed `1`. `position: absolute`, `z-index: 1`. Theme không có rule class này. Số phía chữ/phía ảnh là số trần và rule đã viết `calc(var(--skvn-step-overlay-text) * 1%)` — dạng đó còn trên stylesheet live. Nhánh “không in span” chỉ khi cả hai mức bằng 0 (`overlay-preset.ts`, `skvn_marine_blocks_resolve_step_overlay()`).
- **Nguyên nhân gốc (đã kiểm chứng):** Source viết đầu trong suốt của lớp đáy là `color-mix(in srgb, var(--skvn-step-overlay-color, #040c14) 0%, transparent)`. `npm run build` (`@wordpress/scripts` 30.6) gọt `0%` thành số trần `0`. `60%` và `*1%` được giữ. Vị trí stop `0%` thành `0` là độ dài, hợp lệ. Số trần `0` trong `color-mix` không phải `<percentage>`. Cùng khai báo `background` có `var()`, nên sau khi thay biến giá trị không khớp grammar: invalid at computed-value time. `background` không kế thừa → initial `background-image: none`, `background-color: transparent`. Rule rgba của span không có biến không được dùng lại ([CSS Variables §3.1](https://www.w3.org/TR/css-variables-1/#invalid-variables)). Cùng kiểu gọt: [cssnano#1612](https://github.com/cssnano/cssnano/issues/1612), [clean-css#1292](https://github.com/clean-css/clean-css/issues/1292).
- **Evidence:** Stylesheet live `style-frontend.ts.css?ver=1795750625` (16065 byte, trùng `build/style-frontend.ts.css` lúc đo) chứa `color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 0,transparent)`. Computed 2026-11-27 trên bốn span: `background-image: none`. `build/index.ts.css` cùng chuỗi hai lần (editor không có rule rgba dự phòng). Plan [102](planning/archived/plugin/step-slider/102_STEP_SLIDE_OVERLAY_VISIBLE_IMPLEMENTATION_PLANNING.md).
- **Rule:** Trong `color-mix`, phần trăm `0%` không được để literal nếu bản build gọt thành `0`. Giữ số 0–100 của phía chữ/phía ảnh dạng `calc(var(...) * 1%)`. Một `opacity` cả span (kiểu Cover / Kadence) không thay hai mức. Đừng gỡ attribute selector để “lộ” rule rgba: dải sẽ cứng màu, bỏ ba biến.
- **Fixed (source 2026-11-27, chưa build, chưa onsite PASS):** Bốn chỗ lớp đáy trong `src/step-slider/style.css` và `src/step-slider/editor.css`: `0%` trong `color-mix` → `0.01%`. Comment cạnh công thức. Không đổi PHP, không đổi `* 1%`, không đổi ba control.
- **Cổng sau build:** `build/style-frontend.ts.css` và `build/index.ts.css` không còn `color-mix(in srgb,var(--skvn-step-overlay-color,#040c14) 0,transparent)`, vẫn còn `calc(var(--skvn-step-overlay-text, 84)*1%)`. Nếu cổng đỏ, đổi token `0.01%` thành `calc(var(--skvn-step-overlay-text, 84) * 1% - var(--skvn-step-overlay-text, 84) * 1%)` rồi build lại. Không nâng `@wordpress/scripts` chỉ để hết gọt `0%`.
- **Tránh:** Viết lại `0%` trong `color-mix` cho “sạch”. Coi `background-image: none` là span không có hoặc CSS chưa deploy khi file live đã chứa rule. Sửa bằng một `opacity` cả lớp.

### DP-24 — Gán chiều rộng nền Group cho plugin khi chưa đọc canvas của theme [2026-12-03]

- **Case:** Spec Canvas Color, plan 111 và decision `core-control-group-canvas-color` coi “Background core dính chiều rộng layout, Full width kéo nội dung theo” là giới hạn của core/plugin. Từ đó dựng panel plugin và `box-shadow: 0 0 0 100vmax`. Human 2026-12-03: đây là lỗi của người dùng. Hành vi theme không được điều tra. Hành vi đó bị mặc định là việc của plugin.
- **Đã có trong theme, không phải việc plugin:** Trên `body.skvn-full-width-canvas`, `.entry-content` đã `width: 100%`. Con trực tiếp None = 760px, Wide = 1200px (`style.css` khoảng 993–1002). `.alignfull` được thả thành `width: 100%`, `max-width: none`, `margin: 0` (khoảng 1013–1018). Background core tô hộp Group. Selector 993 dùng `>`, không thu block bên trong. Layout constrained của core giữ con ở `contentSize` / `wideSize`. GeneratePress làm `.alignfull` tràn viewport bằng margin âm; rule theme gỡ việc đó trên canvas. Đó là lỗi tràn ngang, không phải “nền dính nội dung”.
- **Chỗ theme thật sự chưa làm:** Class `skvn-full-width-canvas` chỉ vào `body_class` frontend (`inc/page-display-controls.php`). `add_editor_style( 'style.css' )` prefix `.editor-styles-wrapper`, selector `.entry-content` không trúng iframe. Editor vẫn thấy hộp 760/1200. `theme.json` tắt `color.custom` và `color.customGradient` — giới hạn picker, không đổi chiều rộng hộp.
- **Rule:** Trước khi để plugin vẽ chiều rộng hoặc nền của block core, đọc rule theme đang đặt hộp đó (`style.css` đoạn canvas, `theme.json` layout và cờ màu) và đo một block trên trang có class canvas. Theme đã tách hộp và block con thì owner ở lại theme. Không mở feature plugin để vẽ lại việc đó.
- **Repair:** Human 2026-12-03 gỡ source plugin. Tài liệu và plan giữ nguyên, tiêu đề ghi đã loại bỏ. Không mở lại Canvas Color. Chưa có `Fixed:` cho lỗ editor: class canvas vẫn chỉ ở frontend.
- **Evidence:** `wp-content/themes/skvn-marine/style.css` 958–967, 993–1018; `inc/page-display-controls.php` `skvn_marine_page_display_body_classes`; `inc/setup.php` `add_editor_style`; `theme.json` `color.custom` / `color.customGradient`; decision mục 1–3 trước ngày sửa.
- **Tránh:** Viết spec “Full width kéo nội dung” khi chưa đọc selector `>`. Coi `box-shadow` `100vmax` là cách tách nền và nội dung trong khi `.alignfull` trên canvas đã là hộp full. Đưa gradient vào panel plugin vì box-shadow không vẽ gradient, trước khi kiểm Background core trên Group Full width.

### DP-25 — Category Grid alignwide kẹt 1200px vì rule plugin đọc wide size toàn site, còn bản sao biến chỉ chép `wideSize` [2026-12-08]

- **Case:** Plan 115 P1 (2026-12-03) chép `layout.wideSize` của Group vào `--wp--style--global--wide-size` để Category Grid `alignwide` theo số user đặt. Human 2026-12-08: grid vẫn 1200px. Markup có `alignwide`. Trang https://vipafood.com/home/, viewport 1920.
- **Nguyên nhân đã đo:** Rule plugin `.entry-content .wp-block-marine-blocks-product-category-grid.skvn-category-grid.alignwide` (0,4,0) đặt `max-width: var(--wp--style--global--wide-size, …)`. Biến đó trên `:root` là 1200px. Core in literal của Group ở `.wp-container-core-group-is-layout-78cc654d > .alignwide { max-width: 1280px }` (0,2,0), thua rule plugin. Cùng Group, heading và spacer rộng 1280px (x=315); grid rộng 1200px (x=355). Wrapper Group không có `style` ghi biến. Inline style khác trên chính grid (`--skvn-category-grid-cta-gap`) còn nguyên, nên không phải bị gọt style.
- **Vì sao P1 không đổi gì (suy luận, khớp số đo, chưa đọc JSON block):** `wp_get_layout_style()` trong `wp-includes/block-supports/layout.php` cho `.alignwide` dùng `wideSize`, còn trống thì dùng `contentSize`. Cả hai selector của container này đều là 1280px — đúng output khi Content width = 1280px và Wide để trống. Hàm cũ chỉ sanitize `wideSize`, gặp trống thì return, không ghi biến. File JS của cùng feature có trên server; chưa chứng minh riêng filter PHP có chạy.
- **Rule:** Plugin đặt `max-width` bằng `--wp--style--global--wide-size` ở specificity cao hơn rule layout của Group thì giá trị ghi lên Group phải cùng công thức alignwide của core: `wideSize` nếu có, không thì `contentSize`. Chỉ chép `wideSize` là no-op khi user điền Content width. Không gỡ `max-width` của plugin để “nhường core”: GeneratePress `.full-width-content .entry-content .alignwide { max-width: unset }` (0,3,0) vẫn thắng literal của core (0,2,0), grid giãn theo nền Full.
- **Fixed (source 2026-12-08, chưa đo lại trên trang):** `inc/group-wide-size.php` và `assets/js/group-wide-size-editor.js` — Wide có thì dùng Wide; Wide trống thì dùng Content width. Group `is-layout-constrained` không có số riêng ghi wide size toàn site, để Group lồng không kế thừa số của Group cha. Chưa deploy. Pass chỉ khi Group có `--wp--style--global--wide-size:1280px` và grid cùng mép trái với heading.
- **Evidence:** Đo `getBoundingClientRect` + `getComputedStyle` trên https://vipafood.com/home/ 2026-12-08. CSS inline của container `78cc654d`. `src/product-category-grid/style.css` rule alignwide. Plan 115. `layout.php` khoảng dòng 575–604 (runtime local).
- **Tránh:** Coi “đã chép biến wide” là xong khi HTML Group không có biến đó. So grid với một anh em không bị rule plugin (heading) trong cùng Group. Không kết luận cache khi sibling đã là số mới còn grid vẫn là số global.

### DP-26 — WindPress `size-full` utility đè class `size-full` của `core/image` trong editor [2026-12-08]

- **Case:** Pattern Why Choose (`sizeSlug: full`) — class `size-full` trên `<figure class="wp-block-image size-full">`. WindPress/Tailwind compile `@layer utilities { .size-full { width: 100%; height: 100%; } }`. Trong Gutenberg canvas, figure/icon mark bị kéo cao (column/card editor), layout lưới lệch; human xác nhận **frontend không bị** (cùng markup, WindPress/editor cascade khác hoặc editor load utility đầy đủ hơn).
- **Nguyên nhân:** Hai nghĩa một class: WP = kích thước ảnh slug “full”; Tailwind = fill box parent. `height: 100%` trên figure trong card `height: 100%` (equal-height grid) kéo icon thành cột cao.
- **Rule:** Không sửa/xóa utility Tailwind global trong WindPress để “fix” ảnh WP. **Override scoped editor:** `.editor-styles-wrapper figure.wp-block-image.size-full { height: auto; width: auto; max-width: 100%; }` — không đụng `div.size-full` Tailwind khác. Icon mark: thêm `.skvn-why-card__mark` + `width`/`max-width` cố định. **Pattern:** ưu tiên `sizeSlug: large` (hoặc không sinh `size-full`) cho icon nhỏ; giữ `full` cho ảnh hero có theme rule `img { width:100%; height:auto }`.
- **Fixed (2026-12-08):** `wp-content/themes/skvn-marine/style.css` — editor-only. Selector **không chỉ** `figure.wp-block-image`: trong canvas, block Image là wrapper `figure.block-editor-block-list__block.wp-block-image.skvn-why-card__mark.size-full` (class mark + `size-full` cùng node). Rule mark: `align-self: start`, `width/height: auto`, cố định 46px trên `img`.
- **Evidence:** DevTools editor — rule Tailwind `.size-full`; DOM editor vipafood 2026-12-08 (`block-95ccbc23…`); pattern `patterns/why-choose-us.php`.
- **Tránh:** Gộp fix vào `.entry-content` khi bug chỉ editor. Global `unset` mọi `.size-full` trong theme. Dùng `TextControl`/hex song song — ngoài scope; dùng `sizeSlug: full` cho SVG icon 46px mà không override hoặc không đổi slug.

### DP-27 — Margin mặc định của `figure.wp-block-image` và `.wp-block-columns` cộng trùng gap grid của container footer [2026-12-23]

- **Case:** Footer onsite minhhaifishery.com — `.skvn-footer-brand` đã dùng `display: grid; gap: 1rem` để tạo khoảng cách, nhưng hàng logo/tên công ty cao ~91px thay vì ~62px. Cột logo là flex item chứa `figure.wp-block-image` (ảnh logo 110px, aspect-ratio 1.7806 → hộp ảnh ~61.78px) còn giữ margin-bottom nhịp `1.5em × 17px = 25.5px`; inner `.wp-block-columns` còn margin-bottom ~25.5px (DevTools làm tròn 26px). Hai margin này được **chứa trong** grid item (không collapse qua grid gap), nên cộng trùng với `gap: 1rem` của container — khoảng cách logo→mô tả bị dày gấp đôi nhịp thiết kế.
- **Nguyên nhân:** Block markup trong footer content (columns + image) mang margin nhịp mặc định của Gutenberg/theme; container đã có gap riêng từ theme CSS. Lỗi **khoảng trống cộng trùng giữa hai owner spacing**: container gap vs. margin bên trong block mặc định.
- **Rule:** Khi container theme đã dùng `display: grid`/`flex` + `gap` để kiểm khoảng cách giữa các block con (footer brand, card chrome…), **zero-out margin block mặc định trong scope container đó**: `figure.wp-block-image { margin: 0; }` + `img { display: block; }` (tránh baseline gap ~4px dưới ảnh inline) + `margin-bottom: 0` cho `.wp-block-columns`. Specificity scope (0,2,0)/(0,2,1) thắng Gutenberg default (0,1,0)/(0,1,1) — không cần `!important`.
- **Fixed (2026-12-23):** `wp-content/themes/skvn-marine/style.css` dòng 792–802, 3 rule sau `.skvn-footer-brand`:
  ```css
  .skvn-footer-brand .wp-block-columns { margin-bottom: 0; }
  .skvn-footer-brand figure.wp-block-image { margin: 0; }
  .skvn-footer-brand figure.wp-block-image img { display: block; }
  ```
  Target: hàng logo/tên ~61.78px (trước ~91px); khoảng cách tới đoạn mô tả chỉ còn `gap: 1rem`. Onsite verify (Home + 1 trang loài, tablet/mobile) **chưa PASS** — human test.
- **Evidence:** DevTools onsite 2026-12-23 — figure margin-bottom 25.5px, inner `.wp-block-columns` margin-bottom ~26px, container `display:grid; gap:1rem` tại `style.css:787–790`. Diff thuần bổ sung; khôi phục = xóa 3 rule (không `git checkout` vì file có thay đổi chưa commit khác).
- **Tránh:** Sửa bằng cách thêm margin-top âm hoặc padding cho đoạn mô tả để "bù" — làm hai owner spacing đè nhau. Đổi flex-basis/kích thước logo khi lỗi chỉ là margin. Ghi fix vào Custom HTML từng page thay vì stylesheet theme. Quên `display: block` cho img sau khi zero margin (baseline gap sót lại).

### DP-27a — Footer brand lockup: margin không phải nguyên nhân height lớn; cột chữ trong flex column xuống dòng thành phần cao nhất [2026-12-23] [CORRECTED]

- **Đính chính DP-27:** Human xác nhận live đã có rule `margin-bottom:0` cho `.skvn-footer-brand .wp-block-columns`, `margin:0` cho figure và `display:block` cho img — height 104px **không phải** do margin cộng trùng. Suy luận DP-27 "margin cộng trùng" chưa được verify trước khi ghi Fixed. Giữ DP-27 vì zero-out margin là đúng pattern, nhưng nguyên nhân thật là bên dưới.
- **Nguyên nhân thật (giả thuyết chờ verify DevTools):** hàng lockup là `.wp-block-columns` flex hai cột; cột chữ (tên công ty) không có `min-width:0`/flex owner rõ → cột co bất thường, chữ xuống dòng → cột chữ cao nhất, kéo hàng lên 104px dù logo chỉ ~62px.
- **Rule:** Với lockup 2 cột (logo + text) trong flex container: **cố định cột ảnh theo kích thước ảnh** (`flex: 0 0 <img-width>`) và **cho cột chữ nhận phần còn lại** (`flex: 1 1 auto; min-width: 0`) + `align-items: center`. Không chẩn đoán height cột sai trước khi đo computed width/height/flex-basis/số dòng text của TỪNG cột ở đúng viewport lỗi — margin là giả thuyết mặc định dễ sai khi đã có rule zero.
- **Fixed (2026-12-23):** `style.css:804–816` — `.skvn-footer-brand .wp-block-columns { align-items: center }`, cột first `flex: 0 0 110px`, cột last `flex: 1 1 auto; min-width: 0`. Mobile stacking không vỡ: core WP `flex-basis: 100% !important` trong `@media (max-width: 781px)` thắng. Không thêm class riêng cho cột được vì footer là nội dung trang (cấm sửa page content); nth-child scoped `.skvn-footer-brand` là chấp nhận được, đổi sang class riêng khi có dịp rebuild footer.
- **Evidence:** DevTools onsite height 104px ở viewport human báo; `style.css:787–816`. Mục tiêu PASS: row height **bao đúng nội dung bên trong** = max(logo box ~61.78px, cột chữ), computed margin = 0 cả hai cột — KHÔNG phải số px cố định; 62px chỉ là kỳ vọng phụ khi logo là phần tử cao nhất. Computed trước/sau **chưa được human verify** — chờ console snippet gửi lại.
- **Tránh:** Suy luận nguyên nhân height sai từ một số đo duy nhất (91px→104px thay đổi nghĩa là viewport/context khác). Thêm rule margin khi live đã có rule margin. Dùng `flex: 0 0 110px` cứng khi logo đổi size — neo số vào token/đo lại. 

### DP-28 — `wp_styles()->get()` là method không tồn tại: conditional dependency card-chrome fatal 500 mọi render HTML [2026-12-31]

- **Case:** Trên minhhaifishery.com, mọi đường render HTML (frontend pages + `/wp-login.php`) trả 500 "There has been a critical error"; REST `/wp-json/`, `/feed/`, `/wp-sitemap.xml`, `/wp-cron.php`, `admin-ajax.php` vẫn 200. `debug.log`: `PHP Fatal error: Uncaught Error: Call to undefined method WP_Styles::get() in .../marine-blocks/marine-blocks.php:327` lặp mỗi lần request HTML.
- **Nguyên nhân (quan sát, kiểm chứng bằng git):** `marine_blocks_card_chrome_theme_dependency()` (commit local `a4af495`), hook `wp_enqueue_scripts` priority 20, gọi `wp_styles()->get( 'skvn-marine-card-chrome' )` để đọc object dependency. `WP_Styles`/`WP_Dependencies` **không có method `get()`**. Hai guard `wp_style_is(..., 'registered')` phía trên đều pass trên frontend có SKVN theme active (theme register `skvn-marine-style` ở priority 10) → chạy thẳng tới dòng fatal. `wp_enqueue_scripts` chạy trên mọi render HTML kể cả login screen, nhưng **không** chạy trong REST/feed/sitemap/cron/admin-ajax → pattern "chết HTML, sống API" là dấu hiệu phân loại.
- **API đúng:** Cần object handle: `wp_styles()->query( $handle )` (trả `_WP_Dependency` hoặc `null`). Chỉ cần biết tồn tại: `wp_style_is( $handle, 'registered' )` / `wp_style_is( $handle, 'enqueued' )`. Scripts tương ứng: `wp_scripts()->query()`.
- **Rule:** (1) Không tự phỏng method của class WP — grep method trong `wp-includes/` của runtime đích (hoặc cite developer.wordpress.org đúng version) trước khi dùng; undefined method là **fatal runtime, `php -l` không bắt được**. (2) Hook chạy trên mọi render HTML (`wp_enqueue_scripts`, `wp_head`, `template_redirect`) phải coi một fatal trong đó = hạ toàn site kể cả login — smoke sau deploy bắt buộc gồm 1 trang + `/wp-login.php`. (3) Pattern "guard xong rồi móc object" phải tự hỏi: guard đã trả về **chính object** chưa — hai `wp_style_is` không thay được `query()` và vice versa.
- **Fixed (source 2026-12-31, chưa deploy, chưa runtime PASS):** dòng 327 → `wp_styles()->query( 'skvn-marine-card-chrome' )`. Guard `$card_chrome && ! in_array(...)` bên dưới hoạt động đúng với cả object lẫn null. Hook priority 20 sau theme priority 10 giữ nguyên — không rủi ro timing khi chỉ đổi API. Chờ human upload + verify (frontend 200, card chrome còn cascade sau theme style, editor card-chrome load standalone).
- **Bối cảnh design (không phải nguyên nhân):** Fix này sửa bug thật — audit `marine-blocks-card-grid-1-4-1-theme-dependency-audit-2026-12-31.md` mục 1: dep tĩnh `skvn-marine-style` làm WP 6.9.1+ **drop** card-chrome khi theme inactive/editor (dependency unregistered). Hướng conditional dependency đúng; sai mỗi chỗ API. Fix gốc (audit mục 2, chờ human): bỏ duplicate card rules khỏi theme, card-chrome đăng ký không deps.
- **Evidence:** 6 fatal `debug.log` 14:35–14:37 UTC 31/12/2026; `git log -S "wp_styles()->get"` → `a4af495`; `git show a4af495 -- wp-content/plugins/marine-blocks/marine-blocks.php` (diff 3 delta: hook dòng 141, hàm 318–332, register bỏ deps ~597); `inc/enqueue.php:10,24` theme register `skvn-marine-style` priority 10. Tiến trình điều tra + timeline: `docs/testing/marine-blocks-fatal-build-semver-investigation-report-2026-12-31.md`.
- **Tránh:** Dùng `->get()`/`->add()` kiểu collection-map cho `WP_Styles`/`WP_Scripts` vì quen API của framework khác. Đổi guard API mà quên hỏi guard có trả object cần thiết không. Coi hai check `wp_style_is` phía trước là "đã an toàn" — chúng không phủ dòng sau. Quy lỗi debug.log deprecated (`better-wp-security.off`) cho 500 — đó là noise, không phải fatal.

### DP-29 — Port CSS "parity" giữa hai stylesheet mà không tính rule nào đang thắng (specificity + thứ tự load); đổi file chứa rule làm lật tie với file thứ ba [2027-01-01]

- **Case (one-owner theme dedup, plan 131 / commit `2824ca9`):** Plan ghi block pricing card "đang ăn padding 2rem của theme" và snippet parity port `padding: var(--skvn-card-padding, 2rem)`. Khi code, đối chiếu specificity: theme `.skvn-card--pricing` (0,1,0) hòa plugin `.skvn-card` (0,1,0); card-chrome load **sau** theme (dependency cũ) nên padding frontend thật là **của plugin** (1.25rem / surface / density) — theme chỉ thắng các property plugin không khai báo (flex, position, transition, hover shadow, buttons). Port theo plan sẽ đổi padding. Lỗi thứ hai do chính đợt sửa: parity transition pricing (0,2,0) chuyển từ theme (load trước `motion.css`) sang card-chrome (load **sau** `motion.css`) → hòa `[data-skvn-motion].skvn-motion-ready` (0,2,0) và đè transition entrance 450ms của card pricing có `fade-up` (review F4, commit `c6363fd` không có lỗi này vì rule còn ở theme).
- **Nguyên nhân (quan sát qua specificity + thứ tự load; hiệu ứng runtime chưa kiểm chứng):** Parity được suy ra từ "theme khai báo gì" thay vì "computed cuối cùng là gì" = f(selector specificity, thứ tự load giữa các file, property nào bị khai báo trùng). Xóa dependency và chuyển rule giữa các file làm thay đổi **thứ tự load tương đối với mọi file khác**, không chỉ với file vừa dedup. Bài liên quan: control "absent-safe" ở data nhưng không có đường gỡ trong UI (Density không có option default, review F1).
- **Rule:** (1) Trước khi port/xóa rule trùng giữa hai nguồn, lập bảng property → rule thắng hiện tại (specificity + thứ tự load **trong từng ngữ cảnh**: frontend theme active, editor, theme inactive) và port **đúng property thắng**, không port nguyên bản khai báo. (2) Rule chuyển file phải rà lại tie với **mọi** stylesheet cùng target, đặc biệt rule transition/animation của runtime (`motion.css`): cùng specificity → file sau thắng; muốn compose thì viết rule compose (ví dụ `.skvn-card--pricing.skvn-motion-ready` gồm cả entrance lẫn hover), không chỉ thêm `:not()` nếu cần cả hai. (3) Attribute "absent-safe" phải có đường về absent trong Inspector (option Default value `""`), không chỉ default ở `block.json`. (4) Khi lật premise của plan (như 4.3), đánh dấu **SUPERSEDED ngay tại snippet** — đính chính ở đầu mục không đủ, agent sau vẫn copy snippet.
- **Fixed (source 2027-01-01, chưa build/kiểm chứng runtime):** `card-chrome.css` block "Card pricing variant (block)" không khai báo padding/background/border; 4 rule pricing theme-side thu hẹp `:not(.skvn-card-grid .skvn-card--pricing)`; thêm rule compose transition cho `.skvn-card--pricing.skvn-motion-ready`; `edit.tsx` Density thêm `Default (legacy spacing)`. Kiểm: HOV-11, DEDUP-03, runbook stage-2 A9 mục 13.
- **Evidence:** plan 131 §4.3 (đính chính + SUPERSEDED) và §9; `docs/testing/marine-blocks-card-grid-5-commit-review-2027-01-01.md` F1/F4 + mục "Claim đã xác nhận đúng" (xác nhận padding plugin thắng trước dedup ở cả 3 ngữ cảnh); `card-chrome.css` block pricing (đặt trước "Grid hover owner"); `src/motion.css:63-67`.
- **Tránh:** Coi "theme có rule X" là "X đang có hiệu lực". Port declaration thay vì port kết quả. Bỏ/xóa dependency stylesheet mà không rà lại tie của các rule chuyển file với stylesheet runtime khác. Để lại snippet sai trong plan sau khi đã đính chính ở chỗ khác.

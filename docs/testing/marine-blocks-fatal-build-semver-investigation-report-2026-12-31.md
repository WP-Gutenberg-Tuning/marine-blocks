# Báo cáo điều tra Marine Blocks fatal + build/push semver — 31/12/2026

> Điều tra theo prompt `docs/testing/marine-blocks-fatal-build-semver-investigation-prompt-2026-12-31.md`.
> Không sửa source trong lượt này. Mọi nhận định gắn nhãn OBSERVED / INFERRED / UNKNOWN.
>
> Đã đọc theo protocol: `GLOBAL.md`, `TENSIONS_OPEN.md`, `CONVENTION.md` L0 (Chỉ mục đọc + 0.1–0.5), `MILESTONES` current pointer trong `AGENTS.md`. Task là điều tra/báo cáo, không giao code.

## 1. Verdict

**[OBSERVED]** Nguyên nhân gốc của HTTP 500 toàn frontend/login trên `minhhaifishery.com`: hàm `marine_blocks_card_chrome_theme_dependency()` — được thêm ở commit **local chưa push `a4af495`** (11:36 VN 31/12) — gọi API không tồn tại `WP_Styles::get()` tại `marine-blocks.php:327`. Trên frontend có SKVN theme active, cả hai check `wp_style_is(..., 'registered')` đều pass nên hàm chạy tới dòng fatal trên **mọi lần render HTML** (kể cả `wp-login.php`). REST/feed/sitemap/cron/admin-ajax vẫn 200 vì không chạy hook `wp_enqueue_scripts` — khớp đúng pattern quan sát được.

**[OBSERVED]** Bản đang chạy trên production **không đến từ `origin/main`** (origin HEAD `30d456a` không chứa hàm này). Nó là **working tree dirty tại ~11:57 VN**: commit `a4af495` (fatal PHP) **cộng thêm delta chưa commit** (density CSS +157 dòng thuộc plan 130, card-grid src/build) — chứng minh bằng `card-chrome.css` trên server (fetch public) chứa nguyên khối density chưa commit.

**[INFERRED]** Lỗi pipeline không phải semver sai mà là: (1) build artifact copy từ working tree không kiểm tra clean tree, không build metadata; (2) không có runtime smoke test sau deploy — `php -l` cũng không thể bắt lỗi này vì undefined method là lỗi runtime, không phải parse error.

## 2. Timeline (giờ Việt Nam / UTC)

| Thời gian VN (UTC) | Sự kiện | Bằng chứng |
|---|---|---|
| 31/12 11:36:13 (04:36 UTC) | Commit local `a4af495` — thêm `marine_blocks_card_chrome_theme_dependency()` với `wp_styles()->get()` dòng 327 | `git show a4af495`; `git log -S "wp_styles()->get"` |
| 31/12 11:36:13 (04:36 UTC) | `a4af495` KHÔNG push; `origin/main` đứng ở `30d456a` | `git branch -r --contains a4af495` → rỗng |
| 31/12 11:46 (04:46 UTC) | Delta density (chưa commit) được sửa vào `card-chrome.css`, `src/card-grid/*` | file mtime local; `git diff HEAD` (+157 dòng CSS density) |
| 31/12 ~11:49–11:57 | Plugin `npm run build` + `build-deploy-artifact.mjs` + zip | mtime `build/index.ts.js` 11:49, `build/.../marine-blocks.php` 11:57:16, `build/marine-blocks.zip` 11:57:30 |
| 31/12 ~11:59 (04:59 UTC) | Upload/extract lên server — mtime file trên server 04:59:04 GMT (theme style.css), 04:59:58 GMT (card-chrome.css) | HTTP `Last-Modified` từ prompt §Bối cảnh |
| 31/12 ≥11:59 (INFERRed) | Site bắt đầu fatal trên mọi HTML render | suy từ mechanism; lần fatal đầu trong log 354MB không đọc được (chỉ tail) |
| 31/12 21:35–21:37 (14:35–14:37 UTC) | 6 fatal entries trong `debug.log` trùng các lần check HTTP của human/investigator | tail log trong prompt |

**[UNKNOWN]** Khoảng 11:59→21:31 VN site vẫn "sống" bề ngoài theo quan sát của human — có thể do page cache phục HTML tĩnh, hoặc human chỉ kiểm tra buổi tối. Không kết luận được thời điểm upload chính xác: `Last-Modified` trên server là mtime extract (≈ thời điểm upload), khác mtime trong zip 2 phút.

## 3. Source trace

- `wp_styles()->get(` tồn tại đúng **1 chỗ** trong source: `wp-content/plugins/marine-blocks/marine-blocks.php:327`, do `a4af495` thêm (git log -S). Không có trong `origin/main`, không có trong stash (0 stash), không có trong branch khác.
- Hàm được hook `add_action( 'wp_enqueue_scripts', 'marine_blocks_card_chrome_theme_dependency', 20 )` (dòng 141), card-chrome được đăng ký **không deps** tại `init` (dòng ~597–612).
- **Timing hook đúng, API sai**: theme enqueue `skvn-marine-style` tại `wp_enqueue_scripts` priority 10 (`inc/enqueue.php:10,24–25`), plugin chạy priority 20 — cả hai `wp_style_is(...,'registered')` pass trên frontend theme-active → tới dòng `->get()` → fatal. Trong block editor `wp_enqueue_scripts` không chạy nên editor không fatal — `editor_style_handles` vẫn tham chiếu card-chrome.
- `WP_Styles` / `WP_Dependencies` không có method `get()` để lấy handle object; API đúng là `wp_styles()->query( $handle )` (trả `_WP_Dependency` hoặc null) hoặc `wp_style_is()`. **[OBSERVED]** fatal thực tế trên server xác nhận.
- Audit doc dẫn tới fix này: `docs/testing/marine-blocks-card-grid-1-4-1-theme-dependency-audit-2026-12-31.md` mục 1 (interim fix: conditional dependency). Audit đề xuất đúng hướng; sai ở chỗ implementation chọn API không tồn tại. Commit message của `a4af495` ghi "verified against core 7.2 WP_Dependencies::all_deps" — verify cho **drop-asset behavior**, không verify **method `get()` tồn tại**.
- Trước `a4af495`: card-chrome đăng ký với dep tĩnh `array('skvn-marine-style')` (bản `30d456a`) — site chạy ổn với SKVN theme active vì handle được registered ở frontend.

## 4. Build trace

Các entrypoint build (đã rà toàn bộ):

| Script | Input | Output | php -l | Test/smoke | Build metadata |
|---|---|---|---|---|---|
| plugin `npm run build` (wp-scripts) | `src/*` | `build/` | Không | Không | asset hash version |
| `tools/build-deploy-artifact.mjs` | **working tree** (`cpSync` trực tiếp, không qua git) | `build/wp-content/{themes,plugins}/` | Không | Không | Không (không commit hash, không dirty flag) |
| `tools/package-plugin-zip.sh` | artifact `build/` | `build/marine-blocks.zip` | Không | Không | Không |
| `tools/package-theme-zip.sh` | artifact/theme source | theme zips | Không | Không | Không |
| `tools/bump-project-version.mjs` | version string | sửa style.css, plugin header, package.json, package-lock, block.json src+build | Không | Không | Không; không commit, không tag |
| `tools/release-artifact.sh` | wrapper | bump → build → zip; **mode không semver còn rsync `--delete` thẳng vào WP runtime local** | Không | Không | Không |

**Điểm lọt code chưa review vào artifact — [OBSERVED, đã xảy ra thật]:** `build-deploy-artifact.mjs` copy working tree; working tree đang dirty → artifact 11:57 VN chứa (a) fatal PHP của `a4af495` và (b) density CSS **chưa commit**. Cả hai đang chạy trên production (density CSS xác nhận bằng fetch public server).

**[OBSERVED]** `php -l` vắng mặt trong pipeline — nhưng cần nói thẳng: `php -l` **không thể** bắt lỗi này (undefined method = runtime). Chỉ runtime smoke test (load 1 page HTML với plugin active) mới bắt được.

Commit `30d456a` ("rebuild plugin assets") chỉ chạm build assets theo audit doc; không phải nguồn fatal.

**Deploy path:** upload thủ công folder/zip từ `build/wp-content/` lên hosting (workflow doc mục Upload). Không có deploy log, không có backup bản trước trên server đã biết, không có rollback một lệnh — **[UNKNOWN]** backup có tồn tại thật không trên hosting.

**Doc drift:** `docs/workflows/deploy-artifact-workflow.md` vẫn ghi đường dẫn `skvn-marine-blocks` (pre-migration) trong Artifact Contents/Upload/Runtime File Audit — cần update theo identity `marine-blocks` khi sửa docs.

## 5. Semver trace

Nguồn version hiện tại (đã kiểm tất cả):

| Nguồn | Giá trị |
|---|---|
| Plugin header docblock (`marine-blocks.php` dòng 5) | 1.4.1 |
| Theme `style.css` `Version:` | 1.4.1 |
| Plugin `package.json` | 1.4.1 |
| `src/*/block.json` + `build/*/block.json` (do bump script đồng bộ) | 1.4.1 |
| Git tag | chỉ có `v1.3.2`, `v1.4.0` — **không có tag 1.4.1** |

- Không có mismatch giữa các nguồn version nội repo.
- **[OBSERVED] Mismatch nghiêm trọng là production ≠ git remote**: production chạy `a4af495` + dirty delta, tức **deploy không reproducible từ `origin/main`**. Artifact không chứa commit hash nên từ zip không truy được nguồn.
- Milestone nội bộ 1.4.1 và plugin semver 1.4.1 hiện trùng số nhưng khác contract: AGENTS.md định nghĩa metadata bump là "milestone development build, chưa phải release approved". Không có gate nào ngăn development build dirty được deploy production.
- Asset cache-busting dùng `filemtime` (theme) / asset-hash (plugin build) — không dính tới sự cố.

## 6. Production identity

**[OBSERVED — chứng minh được tới mức nội dung file]**
- `marine-blocks.php` trên server: dòng 327 fatal + số dòng khớp **chính xác** bản `a4af495` (working tree hiện tại == HEAD `ca23188` cho file này, không dirty).
- `card-chrome.css` trên server: chứa khối Density Stage 2 (compact/comfortable/spacious, rhythm tokens) — == working tree dirty (HEAD + 157 dòng chưa commit), ≠ `a4af495` version của file, ≠ `origin/main`.

Kết luận: production = working tree 31/12 ~11:57 VN = `a4af495` + uncommitted density delta. **Không thể** bắt nguồn từ `origin/main`; reproducible duy nhất từ máy dev này. Không có hash kiểm chứng bản `marine-blocks.php` full trên server (PHP không fetch được qua HTTP) — mức độ khẳng định: dòng 327 khớp từng ký tự với log fatal.

## 7. Fix đề xuất

**Khôi phục site (khẩn cấp, chọn 1):**
1. *Nhanh nhất, ít rủi ro:* SFTP upload đè `marine-blocks.php` bằng bản `30d456a` (origin/main) — quay về trạng thái pre-fatal (dep tĩnh `skvn-marine-style`, site đã chạy ổn trước đó với theme active).
2. *Giữ intent a4af495:* sửa 1 dòng trong source — `$card_chrome = wp_styles()->get(...)` → `$card_chrome = wp_styles()->query( 'skvn-marine-card-chrome' )` (API có thật, trả object), rồi rebuild + deploy. Timing priority 20 sau theme priority 10 giữ nguyên — **không có rủi ro timing** khi chỉ đổi API.

Lưu ý rollback bản 1: editor context không register `skvn-marine-style`; trên WP 6.9.1+ dep không registered có thể làm card-chrome không load trong editor iframe — đây là đúng vấn đề audit đã nêu, không phải fatal, chấp nhận được như trạng thái tạm.

**Gốc rễ (chờ human quyết, audit item 1 + 2):** bỏ duplicate card rules khỏi theme `style.css` (79 chỗ nhắc `skvn-card`), plugin đăng ký card-chrome **không dependency** — một owner, đúng A13/MB-06. Đây là scope quyết định human (audit đã ghi "no halfway"), không làm trong lượt này.

Per AGENTS Decision Memo: đây là decision chặn (production down) → hướng rollback phương án 1 là conservative default để human quyết nhanh.

## 8. Release gate đề xuất (tối thiểu)

```text
Trước build:
[ ] Working tree clean, HOẶC artifact ghi BUILD-INFO (git rev-parse HEAD, dirty file list, timestamp)
[ ] Commit đã push trước khi build artifact phục deploy production

Artifact:
[ ] php -l mọi PHP trong artifact (bắt parse; nhớ: KHÔNG bắt runtime)
[ ] npm run build thành công, asset hash mới

Deploy:
[ ] Backup bản đang chạy trên server trước upload (ví dụ marine-blocks.bak-<date>)
[ ] Rollback = một lệnh (copy folder backup đè)

Sau deploy (bắt buộc — đây là gate duy nhất bắt được lỗi kiểu WP_Styles::get):
[ ] curl -sI <site>/ và /wp-login.php → 200
[ ] tail debug.log 2 phút sau deploy: không có "PHP Fatal error" mới
[ ] Editor mở được 1 trang có Card Grid
```

Cần thêm 1 thay đổi nhỏ trong `tools/build-deploy-artifact.mjs` (scope sau, không làm lượt này): ghi `BUILD-INFO` (commit + dirty state) vào artifact.

## 9. Security follow-up (issue riêng, không trộn fatal)

1. **`wp-content/debug.log` public qua web, ~354MB** — lộ đường dẫn server và lỗi hệ thống. Đề xuất: chặn web access (.htaccess/nginx rule), sau đó rotate/truncate khi đã giữ bằng chứng; rà nội dung cũ theo quy trình an toàn trước khi xử lý. Agent không tự tải toàn bộ log public.
2. **`better-wp-security.off` vẫn execute** dù thư mục có hậu tố `.off` — deprecated từ plugin này lặp trong log nhưng không phải nguyên nhân 500. Cần truy load path (mu-plugin, drop-in, `wp-config.php`, `auto_prepend_file`, symlink). Không xóa vội trước khi biết cơ chế load và rollback.
3. Deploy manual không log/backup là lỗ hổng vận hành đã được exploitation thực tế trong sự cố này.

## 10. Unknowns

| Unknown | Test/quyền cần để kết luận |
|---|---|
| Thời điểm upload thật (11:59 VN suy từ Last-Modified; có thể cache che tới tối) | Hosting file manager / access log của server |
| Lần fatal đầu tiên trong debug.log 354MB | Bản sao nội bộ log từ server (không tải qua web), grep đầu chuỗi `WP_Styles::get` |
| Có backup bản plugin trước deploy trên hosting không | SFTP/hosting panel |
| WordPress version chính xác trên production (commit message nhắc "core 7.2" / "WP 6.9.1+" — chưa xác minh trực tiếp) | `/wp-json/` hoặc readme trên server |
| Card-chrome có load được trong editor iframe sau khi rollback (dep không registered trên WP mới) | Editor smoke test sau deploy |
| Ai/công cụ nào upload (human qua panel) — không có deploy log | Hỏi human |

**Không tuyên bố "đã sửa"** — chưa verify runtime; mọi fix phải qua runtime verification Section D của prompt sau khi human chọn phương án.

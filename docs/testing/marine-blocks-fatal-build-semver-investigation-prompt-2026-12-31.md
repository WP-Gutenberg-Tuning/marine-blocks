# Prompt điều tra Marine Blocks fatal + build/push semver

Bạn là agent điều tra code và build pipeline cho repo `skvn-marine`, tập trung plugin `marine-blocks` và sự cố production tối 31/12/2026 trên `minhhaifishery.com`.

Nhiệm vụ của bạn là **điều tra nguyên nhân gốc**, không sửa code vội. Chỉ sửa khi đã chứng minh được chuỗi nguyên nhân bằng source, git history, build script, artifact đã deploy và log. Nếu chưa đủ bằng chứng, ghi rõ unknown và discriminating test cần chạy.

## Bối cảnh đã xác minh

Tối 31/12/2026 khoảng 21:31–21:37 giờ Việt Nam, frontend `https://minhhaifishery.com/home/` trả HTTP 500 và chỉ hiện:

```text
There has been a critical error on this website.
```

Kiểm tra công khai read-only cho thấy không phải riêng `/home/`:

| URL | Kết quả |
|---|---|
| `/home/` | 500 critical error |
| `/` | 500 critical error |
| `/process/` | 500 critical error |
| `/shop/` | 500 critical error |
| `/grouper/` | 500 critical error |
| `/wp-login.php` | 500 critical error |
| `/wp-admin/` | 302 sang `/wp-login.php?...` |
| `/wp-json/` | 200 |
| `/wp-json/wp/v2/pages/22` | 200, Home ID 22 Published, slug `home`, modified `2026-12-31T13:42:25` giờ site |
| `/wp-sitemap.xml` | 200 |
| `/feed/` | 200 |
| `/wp-admin/admin-ajax.php` | 400 `0` khi không có action, tức endpoint còn chạy |
| `/wp-cron.php` | 200 rỗng |
| `/wp-content/themes/skvn-marine/style.css` | 200, Last-Modified `Thu, 31 Dec 2026 04:59:04 GMT` |
| `/wp-content/plugins/marine-blocks/assets/css/card-chrome.css` | 200, Last-Modified `Thu, 31 Dec 2026 04:59:58 GMT` |

Kết luận tạm thời từ pattern trên: database/nội dung không mất; REST/feed/sitemap/cron/admin-ajax còn chạy; lỗi nằm trên đường render HTML frontend/login, khả năng cao hook/theme/plugin code chạy khi WordPress dựng trang HTML hoặc login.

## Fatal đã tìm thấy

User ban đầu gửi log chỉ thấy `PHP Deprecated` từ `better-wp-security.off`. Các deprecated đó **không phải nguyên nhân 500**.

Đọc tail `wp-content/debug.log` bằng HTTP Range cho thấy fatal lặp lại đúng thời điểm kiểm tra:

```text
[31-Dec-2026 14:35:38 UTC] PHP Fatal error:  Uncaught Error: Call to undefined method WP_Styles::get() in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
[31-Dec-2026 14:35:58 UTC] PHP Fatal error:  Uncaught Error: Call to undefined method WP_Styles::get() in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
[31-Dec-2026 14:36:42 UTC] PHP Fatal error:  Uncaught Error: Call to undefined method WP_Styles::get() in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
[31-Dec-2026 14:36:47 UTC] PHP Fatal error:  Uncaught Error: Call to undefined method WP_Styles::get() in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
[31-Dec-2026 14:37:26 UTC] PHP Fatal error:  Uncaught Error: Call to undefined method WP_Styles::get() in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
[31-Dec-2026 14:37:33 UTC] PHP Fatal error:  Uncaught Error: Call to undefined method WP_Styles::get() in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
```

14:35 UTC = 21:35 giờ Việt Nam.

Chẩn đoán hiện tại:

- Bản deploy trên server tại `wp-content/plugins/marine-blocks/marine-blocks.php:327` gọi `WP_Styles::get()`.
- WordPress không có method `WP_Styles::get()` cho mục đích kiểm tra style handle đã registered hay chưa.
- API đúng để kiểm tra handle đã registered là `wp_style_is( $handle, 'registered' )`.
- Đoạn code lỗi rất giống nỗ lực sửa conditional dependency cho `skvn-marine-card-chrome`: chỉ thêm dependency `skvn-marine-style` nếu theme style handle tồn tại, nhưng dùng sai API.
- Source `origin/main` đã fetch trong workspace điều tra không chứa `WP_Styles`/`wp_styles()->get` trong `marine-blocks.php`; dòng 327 trên `origin/main` là đoạn merge editor script dependencies, không phải đoạn fatal. Vì vậy cần điều tra chênh lệch giữa **source đã push**, **build artifact**, **zip/package**, và **file đã deploy trên server**.

## Bối cảnh Card Grid 1.4.1 liên quan

Trước sự cố, audit theme dependency kết luận:

- `skvn-marine-card-chrome` từng khai báo dependency `skvn-marine-style`.
- Comment/ giả định “theme inactive thì dependency bị bỏ qua và style vẫn load” là sai: nếu dependency handle không registered, WordPress có thể drop dependent style.
- Hướng sửa đã bàn:
  1. Tốt nhất: bỏ duplicate card rules trong theme, plugin đăng ký card-chrome không dependency.
  2. Tạm thời: conditional dependency chỉ khi `skvn-marine-style` đã registered, nhưng phải đúng hook/timing sau khi theme đăng ký style.
- Fatal `WP_Styles::get()` có thể là hệ quả của phương án tạm thời bị implement sai API hoặc build/deploy lấy nhầm bản chưa review.

Các commit đã biết trên `origin/main` ngày 31/12/2026:

```text
30d456a feature: rebuild plugin assets for 1.4.1 working build
fbc27db docs: card grid stage 2 plans, runbooks, usage guide
c6363fd feature: card grid stage 2 group A, hover owner unification, index presets
66dc2a1 docs: transition milestone to 1.4.1
60f950f feature: card grid align contract and editor canvas truth
```

Cần xác minh bản deploy production tương ứng commit/build nào. Không giả định `origin/main` là bản đang chạy.

## Vấn đề phụ cần điều tra, không trộn với fatal chính

1. `better-wp-security.off` vẫn execute dù thư mục có hậu tố `.off`.
   - Log deprecated lặp lại từ `wp-content/plugins/better-wp-security.off/...`.
   - Deprecated không gây 500 hiện tại.
   - Cần truy đường load: mu-plugin, drop-in, `wp-config.php`, `auto_prepend_file`, custom autoload, symlink, plugin loader còn sót, hoặc hosting security layer.
   - Không xoá vội nếu chưa biết cơ chế load và rollback.

2. `wp-content/debug.log` public qua web và khoảng 354 MB.
   - Đây là rủi ro bảo mật/riêng tư: lộ đường dẫn server, lỗi hệ thống, có thể lộ dữ liệu nhạy cảm trong log cũ.
   - Cần đề xuất chặn web access, rotate/truncate sau khi lưu bằng chứng cần thiết, và kiểm tra log có chứa secret/token/email/IP hay không theo quy trình an toàn.
   - Không tải toàn bộ log public nếu không cần; nếu cần phân tích, dùng bản sao nội bộ từ server/hosting.

## Câu hỏi điều tra bắt buộc

### A. Source code và fatal line 327

1. Tìm mọi nơi trong repo, branch, stash, patch, build output, zip artifact có chuỗi:
   - `WP_Styles::get`
   - `wp_styles()->get`
   - `->get(` liên quan style handle
   - `skvn-marine-style`
   - `skvn-marine-card-chrome`
2. Xác định file production `marine-blocks.php:327` thuộc commit nào, build nào, zip nào, hay sửa tay trên server.
3. So sánh hash/diff giữa:
   - source trong repo,
   - build artifact local,
   - package/zip dùng deploy,
   - file trên server nếu có quyền truy cập hợp lệ.
4. Nếu code lỗi không có trong git, kết luận rõ: deploy không reproducible từ git, hay build script sinh code, hay có patch ngoài repo.
5. Kiểm tra hook/timing đăng ký card-chrome:
   - Đăng ký ở `init`, `wp_enqueue_scripts`, `enqueue_block_assets`, `enqueue_block_editor_assets`, hay hook khác?
   - Tại thời điểm đó theme đã đăng ký `skvn-marine-style` chưa?
   - Editor và frontend có cùng timing không?
6. Đề xuất fix tối thiểu và fix gốc:
   - Fix tối thiểu: thay API sai bằng `wp_style_is( 'skvn-marine-style', 'registered' )` nếu giữ conditional dependency.
   - Fix gốc: bỏ duplicate theme card rules, plugin đăng ký card-chrome không dependency; hoặc đăng ký đúng hook sau theme nếu vẫn cần cascade order.
   - Nêu rõ rủi ro timing nếu chỉ thay API mà không sửa hook.

### B. Build script

Điều tra toàn bộ đường build của plugin/theme, đặc biệt script build dùng để tạo bản deploy/push.

1. Liệt kê mọi build entrypoint:
   - `package.json` scripts,
   - shell/PowerShell/batch scripts,
   - Makefile/Taskfile,
   - GitHub Actions hoặc CI khác,
   - script đóng zip plugin/theme,
   - script sync/deploy lên hosting,
   - script bump version/semver.
2. Với mỗi script, ghi:
   - input source,
   - output artifact,
   - có chạy test/lint/typecheck/PHP syntax check không,
   - có kiểm tra `php -l` cho file PHP đã build/đóng gói không,
   - có kiểm tra method/API WordPress không tồn tại bằng static analysis hay smoke test không,
   - có ghi build metadata: commit hash, version, timestamp, dirty state không.
3. Tìm điểm build có thể đưa code chưa commit/chưa review vào artifact:
   - copy từ working tree dirty,
   - copy từ thư mục build cũ,
   - không clean output trước build,
   - zip cả file sửa tay,
   - dùng cache asset cũ,
   - version bump nhưng source không tương ứng.
4. Kiểm tra asset rebuild commit `30d456a`:
   - Chỉ rebuild assets hay có lẫn PHP/source thay đổi?
   - Build output có deterministic không?
   - Có file nào trong artifact không truy được về source commit không?
5. Kiểm tra deploy path:
   - Ai/cái gì đưa file lên `public_html/wp-content/plugins/marine-blocks/`?
   - Có ghi log deploy không?
   - Có backup bản trước deploy không?
   - Có rollback một lệnh không?

### C. Semver và push/release

Điều tra kỹ phần build push semver, vì sự cố có thể nằm ở versioning/release discipline chứ không chỉ một dòng PHP.

1. Version hiện tại của plugin/theme lấy từ đâu:
   - plugin header `Version:`,
   - `block.json` version,
   - `package.json`,
   - hằng số PHP,
   - changelog/readme,
   - git tag.
2. Các nguồn version có đồng bộ không? Liệt kê mọi mismatch.
3. Script bump semver hoạt động thế nào:
   - patch/minor/major được chọn thủ công hay tự động,
   - có yêu cầu clean working tree không,
   - có chạy test trước bump không,
   - có commit version bump riêng không,
   - có tạo git tag không,
   - có push tag/branch theo thứ tự nào,
   - nếu build fail sau bump thì version có bị tiêu hao không,
   - nếu push fail thì artifact local có thể bị deploy nhầm không.
4. Phân biệt rõ:
   - milestone nội bộ 1.4.1,
   - plugin semver,
   - theme version,
   - block metadata version,
   - asset version/cache-busting.
   Không trộn milestone với semver nếu chúng không cùng contract.
5. Kiểm tra lịch sử version quanh 1.4.0/1.4.1:
   - commit nào bump,
   - tag nào tồn tại,
   - artifact nào mang version nào,
   - production đang chạy version nào theo header/filemtime/hash.
6. Đề xuất release gate tối thiểu:
   - clean tree hoặc ghi dirty state vào artifact,
   - `php -l` mọi PHP trong artifact,
   - JS/CSS build thành công,
   - smoke test WordPress frontend + login + editor với theme active/inactive,
   - kiểm tra fatal log sau deploy,
   - artifact chứa commit hash/version,
   - rollback artifact trước.

### D. Runtime verification

Sau khi xác định fix, đề xuất hoặc thực hiện verification theo quyền được cấp:

1. Frontend `/home/`, `/`, `/process/`, `/shop/`, `/grouper/` trả 200 và render header/footer/content.
2. `/wp-login.php` trả 200.
3. Editor mở được Home, Card Grid canvas không vỡ.
4. Card-chrome CSS load ở frontend và editor.
5. Theme active: card hover/border/shadow đúng.
6. Theme inactive hoặc đổi theme test: plugin không fatal, card-chrome vẫn load nếu contract là plugin độc lập.
7. Log không còn fatal `WP_Styles::get()` sau thời điểm fix.
8. Deprecated từ `better-wp-security.off` được tách thành issue riêng, không dùng để kết luận fix fatal.

## Deliverable yêu cầu

Trả báo cáo Markdown gồm:

1. **Verdict**: nguyên nhân gốc một đoạn, mức bằng chứng observed/inferred/unknown.
2. **Timeline**: commit/build/deploy/fatal theo giờ Việt Nam và UTC.
3. **Source trace**: file/dòng/commit/artifact liên quan `WP_Styles::get()`.
4. **Build trace**: script build, input/output, điểm có thể lọt code chưa review.
5. **Semver trace**: version sources, bump/push/tag flow, mismatch.
6. **Production identity**: bản đang chạy tương ứng commit/build nào; nếu không chứng minh được, nói rõ không reproducible.
7. **Fix đề xuất**: tối thiểu để khôi phục site và gốc rễ để không tái diễn.
8. **Release gate**: checklist build/push/deploy/rollback.
9. **Security follow-up**: `debug.log` public và `better-wp-security.off` vẫn execute.
10. **Unknowns**: điều chưa biết và test/quyền truy cập cần để kết luận.

Không kết luận “đã sửa” nếu chưa verify runtime. Không nói log deprecated là nguyên nhân 500. Không giả định source git bằng production nếu hash/artifact chưa khớp.

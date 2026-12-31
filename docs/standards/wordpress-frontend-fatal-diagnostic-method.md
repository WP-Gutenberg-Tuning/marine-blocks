# Phương pháp chẩn đoán WordPress frontend fatal

Date: 2026-12-31
Case: `minhhaifishery.com/home/` HTTP 500 critical error, tối 31/12/2026.
Purpose: lưu lại phương pháp chẩn đoán đã dùng để lần sau áp dụng nhanh, tránh đọc log sai lớp và kết luận vội.

## Nguyên tắc

1. **Tách triệu chứng, lớp lỗi, nguyên nhân gốc.**
   - Triệu chứng: `/home/` hiện critical error.
   - Lớp lỗi: toàn site HTML/login 500 hay chỉ một trang/template/block?
   - Nguyên nhân gốc: dòng fatal cụ thể trong log/code.

2. **Không lấy log ồn nhất làm nguyên nhân.**
   - `Deprecated` thường là cảnh báo tương thích, không phải fatal.
   - Chỉ `Fatal error`, `Parse error`, `Uncaught Error/Exception` mới trực tiếp làm request chết.
   - Log user gửi có thể bị cắt, lọc, hoặc chỉ là đoạn họ đang nhìn; phải hỏi/đọc thêm quanh cùng timestamp.

3. **Dùng pattern endpoint để khoanh vùng trước khi đọc code.**
   - Kiểm tra nhiều đường vào khác nhau của WordPress để biết lỗi nằm ở content, template, plugin hook, REST, cron, hay server.

4. **Label evidence.**
   - Observed: đo trực tiếp bằng HTTP/log/source.
   - Inferred: suy luận từ pattern.
   - Unknown: chưa có bằng chứng, cần test phân biệt.

## Bước 1 — Xác nhận triệu chứng thật

Mở URL user báo bằng browser thật và/hoặc HTTP client read-only.

Ghi lại:

- URL cuối cùng sau redirect.
- HTTP status.
- Title trang.
- Nội dung lỗi hiển thị.
- Có header/footer/content không.
- Thời gian kiểm tra theo giờ Việt Nam và UTC.

Case này:

```text
https://minhhaifishery.com/home/
HTTP 500
Title: Home – Minh Hai Fishery
Body: There has been a critical error on this website.
Không có header/nav/footer/content.
```

Ý nghĩa: WordPress đã boot đủ để biết page title, nhưng chết trước khi render template hoàn chỉnh.

## Bước 2 — Kiểm tra phạm vi lỗi bằng endpoint matrix

Không chỉ kiểm tra `/home/`. Kiểm tra các lớp đường vào:

| Nhóm | URL mẫu | Mục đích |
|---|---|---|
| Frontend page | `/`, `/home/`, `/process/`, `/shop/`, `/grouper/` | Lỗi một trang hay toàn frontend |
| Login/admin | `/wp-login.php`, `/wp-admin/` | Lỗi có chạm admin/login không |
| REST | `/wp-json/`, `/wp-json/wp/v2/pages/22` | Database/content/block render qua REST còn sống không |
| Feed/sitemap | `/feed/`, `/wp-sitemap.xml` | Đường XML không qua theme template |
| AJAX/cron | `/wp-admin/admin-ajax.php`, `/wp-cron.php` | WordPress bootstrap cơ bản còn chạy không |
| Static asset | theme `style.css`, plugin CSS | File tĩnh/hosting còn phục vụ không, filemtime/deploy time |

Case này:

| URL | Kết quả | Suy luận |
|---|---|---|
| `/home/`, `/`, `/process/`, `/shop/`, `/grouper/` | 500 | Không phải riêng Home content |
| `/wp-login.php` | 500 | Lỗi chạm cả login, không chỉ frontend template |
| `/wp-json/` | 200 | REST bootstrap sống |
| `/wp-json/wp/v2/pages/22` | 200 | Home content/database còn, page Published |
| `/feed/`, `/wp-sitemap.xml` | 200 | XML path sống |
| `/wp-admin/admin-ajax.php` | 400 `0` | Endpoint chạy, thiếu action nên trả 0 |
| `/wp-cron.php` | 200 rỗng | Cron path không fatal |
| Static CSS | 200 | Hosting/static file không chết |

Kết luận khoanh vùng: lỗi nằm ở code chạy trên đường HTML frontend/login, thường là plugin/theme hook liên quan enqueue/render/login, không phải mất database hay hỏng riêng nội dung Home.

## Bước 3 — Đọc log đúng loại lỗi

User gửi log toàn `PHP Deprecated` từ `better-wp-security.off`. Cách xử lý:

1. Nhận diện loại lỗi:
   - `Deprecated`: cảnh báo API/cú pháp sắp bị loại bỏ; request vẫn tiếp tục.
   - `Warning`: có thể làm hỏng output nhưng thường không dừng request.
   - `Fatal error` / `Parse error` / `Uncaught`: dừng request, gây 500/critical error.
2. Không kết luận deprecated là nguyên nhân nếu không có fatal nối tiếp.
3. Tìm fatal quanh cùng timestamp với request kiểm tra.
4. Nếu log user gửi không có fatal, kiểm tra log khác:
   - `wp-content/debug.log`,
   - hosting PHP error log,
   - WooCommerce logs nếu liên quan,
   - recovery mode email,
   - log theo domain/subdomain nếu hosting tách.

Case này tail `debug.log` cho fatal:

```text
PHP Fatal error: Uncaught Error: Call to undefined method WP_Styles::get()
in /home1/minhhaifish/public_html/wp-content/plugins/marine-blocks/marine-blocks.php:327
```

Timestamp fatal khớp thời điểm kiểm tra 21:35 giờ Việt Nam / 14:35 UTC.

## Bước 4 — Đối chiếu log với source và bản deploy

Sau khi có file/dòng fatal:

1. Đọc source tương ứng trong repo.
2. Kiểm tra dòng đó trên branch/commit hiện tại có giống production không.
3. Tìm chuỗi lỗi trong toàn repo/build artifact.
4. So sánh version/filemtime/hash nếu có.
5. Nếu source repo không có code lỗi, không kết luận repo sạch rồi dừng; phải điều tra chênh lệch source/build/artifact/production.

Case này:

- Production fatal ở `marine-blocks.php:327` gọi `WP_Styles::get()`.
- Source `origin/main` trong workspace không chứa `WP_Styles`/`wp_styles()->get` trong `marine-blocks.php`.
- Dòng 327 trên `origin/main` là đoạn merge editor script dependencies, không phải đoạn fatal.
- Suy luận: bản deploy production không khớp đơn giản với `origin/main` đã fetch; có thể là build artifact khác, patch ngoài git, sửa tay trên server, zip cũ/mới lẫn, hoặc branch chưa push.
- Unknown: commit/build nào sinh file production.

Bài học: **git source không tự động bằng production**. Muốn kết luận phải trace artifact/hash/deploy log.

## Bước 5 — Kiểm tra API đúng bằng tài liệu gốc

Khi fatal là undefined method/function:

1. Xác định ý định code: kiểm tra style handle đã registered, enqueue style, lấy dependency, hay đọc queue.
2. Tra WordPress reference cho API đúng.
3. Không đoán method theo cảm tính framework khác.

Case này ý định khả nghi là conditional dependency cho card-chrome:

```php
// Sai: WP_Styles không có get() cho việc này.
wp_styles()->get( 'skvn-marine-style' );

// Đúng API kiểm tra registered:
wp_style_is( 'skvn-marine-style', 'registered' );
```

Nhưng thay API chưa đủ nếu hook timing sai: nếu plugin kiểm tra trước khi theme đăng ký `skvn-marine-style`, kết quả false và dependency bị bỏ. Phải kiểm tra hook đăng ký style của plugin và theme.

## Bước 6 — Tách issue phụ khỏi fatal chính

Trong quá trình chẩn đoán thường lộ issue phụ. Ghi riêng, không trộn nguyên nhân.

Case này có hai issue phụ:

1. `better-wp-security.off` vẫn execute.
   - Bằng chứng: deprecated log từ thư mục `.off`.
   - Không phải nguyên nhân 500.
   - Cần truy đường load: mu-plugin, drop-in, wp-config, auto_prepend, symlink, loader còn sót.
   - Bài học: đổi tên thư mục `.off` không chứng minh code đã tắt.

2. `wp-content/debug.log` public khoảng 354 MB.
   - Bằng chứng: HTTP HEAD/Range đọc được.
   - Rủi ro: lộ đường dẫn, lỗi hệ thống, có thể lộ dữ liệu nhạy cảm.
   - Cần chặn web access, rotate/truncate sau khi lưu bằng chứng.
   - Khi điều tra, chỉ đọc tail cần thiết; không tải/phát tán log nhạy cảm.

## Bước 7 — Đề xuất fix theo hai lớp

Luôn tách:

### Fix khôi phục tối thiểu

Mục tiêu: site sống lại nhanh, thay đổi nhỏ, rollback dễ.

Case này:

- Sửa dòng fatal dùng sai API thành `wp_style_is( 'skvn-marine-style', 'registered' )` nếu giữ conditional dependency.
- Hoặc tạm rollback plugin/artifact về bản trước deploy lỗi nếu chưa chắc code production.

### Fix gốc

Mục tiêu: không tái diễn.

Case này:

- Bỏ duplicate card rules trong theme, plugin đăng ký card-chrome không dependency; hoặc đăng ký đúng hook sau theme nếu vẫn cần cascade order.
- Build/release gate: clean tree, artifact chứa commit/version, `php -l`, smoke test frontend/login/editor, theme active/inactive, kiểm tra fatal log sau deploy.
- Trace semver/build/push để production artifact reproducible từ git.

## Bước 8 — Verification sau fix

Không nói “đã sửa” chỉ vì code đã đổi. Kiểm tra lại đúng matrix ban đầu:

1. `/home/`, `/`, `/process/`, `/shop/`, `/grouper/` trả 200 và render header/footer/content.
2. `/wp-login.php` trả 200.
3. Editor mở Home, block canvas không vỡ.
4. CSS/JS liên quan load đúng frontend/editor.
5. Log không còn fatal mới sau timestamp fix.
6. Issue phụ được ghi ticket riêng, không dùng để che fatal chính.

## Checklist rút gọn cho lần sau

```text
1. Xác nhận URL lỗi: status, title, body, thời gian.
2. Endpoint matrix: frontend pages, login, REST, feed/sitemap, ajax/cron, static assets.
3. Khoanh vùng: content / template / plugin hook / REST / server.
4. Đọc log tìm Fatal/Parse/Uncaught quanh timestamp; bỏ qua Deprecated như nguyên nhân trực tiếp.
5. Đối chiếu file/dòng fatal với source repo.
6. Nếu source không khớp production, trace build artifact/zip/deploy/hash/semver.
7. Tra API gốc nếu undefined method/function.
8. Kiểm tra hook timing, không chỉ sửa cú pháp.
9. Tách issue phụ: code .off vẫn load, debug.log public, deprecated spam.
10. Fix tối thiểu + fix gốc + verification matrix.
```

## Câu kết luận mẫu

```text
Observed: /home/ và toàn bộ frontend/login trả 500; REST/feed/sitemap/cron còn 200.
Observed: debug.log có fatal WP_Styles::get() tại marine-blocks.php:327 đúng timestamp kiểm tra.
Inferred: lỗi nằm ở code Marine Blocks bản deploy trên đường HTML/login, liên quan conditional style dependency dùng sai API.
Unknown: artifact/commit nào sinh file production, vì origin/main không chứa đoạn code lỗi.
Next test: trace build/zip/deploy hash và kiểm tra hook timing đăng ký card-chrome.
```

## Addendum 2026-12-31 — Unknown đã giải quyết bằng điều tra

Các Unknown của case đã được điều tra đóng (báo cáo đầy đủ: `docs/testing/marine-blocks-fatal-build-semver-investigation-report-2026-12-31.md`):

1. **Bản production = commit local `a4af495` (chưa push) + delta working tree chưa commit.** `origin/main` không chứa code lỗi vì artifact được build từ working tree (`tools/build-deploy-artifact.mjs` copy trực tiếp, không qua git). Chứng minh: fetch public `card-chrome.css` trên server chứa khối density CSS chưa commit. Đây chính là bài học bước 4 "git source không tự bằng production" — và điều tra bằng HTTP read-only các file static (CSS public) là discriminating test đã chốt.
2. **Fix thực tế dùng `wp_styles()->query()`, không phải `wp_style_is`** như ví dụ bước 5: code cần **object dependency** để append vào `->deps`, không chỉ biết handle registered. `wp_style_is` đủ khi chỉ cần boolean; cần object thì `query()` là API đúng. Bài học: bước 5 "tra API gốc" phải bám vào **ý định code cần gì** (boolean vs object), không chỉ vào tên method khả nghi.
3. **`php -l` không bắt được lỗi này** — undefined method là fatal runtime, không phải parse error. Gate deploy bắt buộc smoke runtime: 1 trang HTML + `/wp-login.php` sau upload.
4. Pitfall đã ghi: `.context/PITFALLS.md` DP-28 (cơ chế fatal + API đúng) và AP-19 (deploy dirty tree chưa push, thiếu smoke, commit message "verified" sai phạm vi).

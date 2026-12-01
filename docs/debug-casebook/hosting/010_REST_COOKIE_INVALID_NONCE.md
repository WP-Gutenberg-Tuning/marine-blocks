# CASE-010 — REST 403 “Cookie check failed” (`rest_cookie_invalid_nonce`)

## Metadata

- **ID:** CASE-010
- **Status:** `PROVEN` (hành vi core; không phải bug theme/plugin SKVN)
- **Opened:** 2026-11-26
- **Mẫu:** `https://vipafood.com/wp-json/windpress/v1/admin/settings/cache/providers` → 403. Cùng mã áp cho site và route khác.
- **Dùng cho:** tư vấn khách khi “lâu lâu trang báo cookie hết hạn”.

## Summary

Khách thấy request admin thỉnh thoảng 403, message `Cookie check failed`. Đó là WordPress core bác nonce `wp_rest` kèm cookie đăng nhập. Route WindPress trong URL chỉ là request đang gọi. Không sửa block SKVN, không gỡ WindPress làm bước đầu.

## Symptoms

- Lâu lâu, thường sau khi màn admin mở lâu hoặc sau khi đăng nhập lại ở tab khác.
- Network: HTTP 403, `statusText: Forbidden`.
- JSON: `code: rest_cookie_invalid_nonce`, `message: Cookie check failed`, `data.status: 403`.
- Response có `cache-control: no-cache, must-revalidate, max-age=0, no-store, private`. Bản 403 này không phải trang cache.

## State Delta

- **Đúng:** Cookie đăng nhập còn, header `X-WP-Nonce` (hoặc `_wpnonce`) là nonce action `wp_rest` còn hạn, cùng user và cùng session token lúc tạo nonce.
- **Sai:** Nonce đã gửi nhưng `wp_verify_nonce( $nonce, 'wp_rest' )` trả false.
- **Delta:** Nonce gắn với trang lúc tải. Qua 12–24 giờ, hoặc session token đổi, nonce cũ không khớp. Client không lấy nonce mới thì request sau 403.

## Evidence

Mẫu vipafood, 2026-11-26, body JSON:

```text
code: rest_cookie_invalid_nonce
message: Cookie check failed
data.status: 403
url: /wp-json/windpress/v1/admin/settings/cache/providers
```

Core, [rest_cookie_check_errors()](https://developer.wordpress.org/reference/functions/rest_cookie_check_errors/) (reference cập nhật 2026-08-20):

- Cookie auth luôn bật với user đã đăng nhập. API kiểm nonce để chống CSRF.
- Không có nonce: `wp_set_current_user( 0 )` và coi như chưa đăng nhập. Không ra mã `rest_cookie_invalid_nonce`.
- Có nonce mà `wp_verify_nonce( $nonce, 'wp_rest' )` thất bại: trả đúng `rest_cookie_invalid_nonce`, message `Cookie check failed`, HTTP 403.
- Nonce hợp lệ: response gửi nonce mới trong header `X-WP-Nonce`.

[wp_verify_nonce()](https://developer.wordpress.org/reference/functions/wp_verify_nonce/): nonce hợp lệ 12–24 giờ. Hết hạn trả false. Hash gồm tick, action, user ID và `wp_get_session_token()`. Đăng nhập lại, đổi mật khẩu, hoặc hủy session làm nonce của tab cũ sai ngay.

[Cookie authentication](https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/) (handbook, sửa 2026-10-14): nonce action `wp_rest`, gửi bằng header `X-WP-Nonce`. `wp.apiFetch` của core, khi gặp đúng mã này, lấy nonce mới rồi gửi lại request ([ghi chú nonce](https://developer.wordpress.org/news/2023/08/understand-and-use-wordpress-nonces-properly/)). Client tự viết (fetch/axios) mà không làm bước đó sẽ 403 cho đến khi tải lại cả trang.

## Hypotheses

| Giả thuyết | Kết quả |
|---|---|
| Plugin SKVN gây 403 | Loại. Mã và message là chuỗi core trong `rest_cookie_check_errors()`. |
| WindPress hỏng logic cache providers | Loại với mẫu này. 403 xảy ra ở bước xác thực cookie, trước khi route xử lý cache. |
| Cookie trình duyệt hết hạn, user bị đăng xuất | Không đúng với mã này. Không có nonce thì core hạ user về 0, không trả `rest_cookie_invalid_nonce`. Mã này nghĩa là nonce đã gửi và không khớp. |
| Tab admin giữ nonce cũ, hoặc session đã đổi | Đứng với “lâu lâu”. Khớp hạn 12–24 giờ và session token trong `wp_verify_nonce()`. |

## Root Cause

Request dùng cookie đăng nhập và một nonce `wp_rest` không còn khớp user/session/thời điểm. WordPress trả 403 `rest_cookie_invalid_nonce`.

## Causal Chain

1. Trang admin tải, JS nhận nonce `wp_rest`.
2. Tab giữ nguyên nonce đó.
3. Hết hạn nonce, hoặc session token đổi.
4. JS vẫn gửi nonce cũ tới REST (mẫu: WindPress `.../cache/providers`).
5. `rest_cookie_check_errors()` trả 403 `Cookie check failed`.

## Fix

Không có sửa trong repo SKVN.

Với khách, theo thứ tự:

1. Tải lại trang admin (reload cả trang, không chỉ đóng thông báo). Nonce mới nằm trong HTML/JS lúc tải.
2. Nếu vừa reload đã 403: hỏi tab khác có đăng xuất/đăng nhập lại, đổi mật khẩu, hoặc plugin bảo mật có “log out other sessions” không. Nonce gắn session token.
3. Nếu trang admin bị cache (plugin cache, CDN) và HTML nhúng nonce cũ: loại trang wp-admin và REST khỏi cache. Header của chính response 403 đã là `no-store`; thứ cần xem là trang đã phát nonce.
4. Plugin admin để mở nhiều giờ phải đọc header `X-WP-Nonce` khi request thành công, hoặc khi gặp mã này thì lấy nonce mới rồi thử lại, giống `wp.apiFetch`. Không làm vậy thì hết hạn nonce là 403. Việc đó thuộc plugin đang gọi (ở mẫu này là WindPress), không phải theme.

## Regression Guard

Chữ ký để trả lời, không cần đọc route:

- HTTP 403
- `code` = `rest_cookie_invalid_nonce`
- `message` = `Cookie check failed`

Đủ ba ý: nonce `wp_rest` không khớp. Không kết luận plugin có tên trong URL bị hỏng chức năng.

## Verification

Chưa reload vipafood sau khi ghi case. Chưa `ONSITE_VERIFIED` cho site đó. Cơ chế core đã có trong handbook và reference ở trên.

## General Principle

`Cookie check failed` kèm `rest_cookie_invalid_nonce` là nonce REST hết hiệu lực, không phải chẩn đoán “cookie trình duyệt hết hạn”. Route trong URL là nơi request đụng kiểm tra, không phải lớp sở hữu lỗi.

## Câu nói với khách

Trang quản trị gửi kèm một mã bảo mật (nonce) lúc mở trang. WordPress chỉ nhận mã đó trong khoảng 12–24 giờ, và mã gắn với phiên đăng nhập. Mở trang lâu, hoặc đăng nhập lại ở chỗ khác, mã cũ bị từ chối. Trình duyệt báo “Cookie check failed” dù cookie đăng nhập có thể vẫn còn. Tải lại trang quản trị là cách lấy mã mới. Lỗi lặp lại ngay sau khi vừa tải lại thì xem cache trang quản trị hoặc plugin bảo mật có hủy phiên đăng nhập không. Không cần xóa plugin chỉ vì URL request có tên plugin đó.

## Related Files

- Không có file SKVN trong chuỗi lỗi này.

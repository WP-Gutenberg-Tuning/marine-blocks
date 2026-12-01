# CASE-009 — REST save 500: polyfill mbstring gọi iconv() không tồn tại

## Metadata

- **ID:** CASE-009
- **Status:** `PROVEN` (host chưa bật extension; chưa `ONSITE_VERIFIED`)
- **Opened:** 2026-11-26
- **Site:** minhhaifishery.com, page `877` là mẫu đầu tiên. Cùng chữ ký áp cho page khác.
- **Layer sở hữu:** PHP của host (`iconv`). Caller đang chạy: Solid Security, vì thư mục plugin vẫn còn. Không thuộc theme `skvn-marine` hay plugin `skvn-marine-blocks`.

## Summary

`POST /wp-json/wp/v2/pages/{id}` trả 500 với “There has been a critical error on this website” khi nội dung có ký tự ngoài ASCII. Fatal là `Call to undefined function …\iconv()` trong polyfill mbstring của Solid Security. Tên block nằm trong chuỗi bị kiểm (`<!-- wp:skvn-ma…`) là payload, không phải code gọi `iconv`.

## Symptoms

- Editor bấm Update (hoặc autosave) và request REST của page trả HTTP 500.
- Response JSON: `code: internal_server_error`, `message` là HTML critical error của WordPress, `data.status: 500`.
- `data.error.type: 1` và `message` chứa `undefined function` + `iconv()` + `polyfill-mbstring/Mbstring.php`.

## State Delta

- **Đúng:** PHP web có `iconv()` (và `mbstring`). `mb_check_encoding` trả true/false. Page được ghi.
- **Sai:** `iconv()` không tồn tại. Polyfill ném `Error` chưa bắt. REST trả 500.
- **Delta:** Nội dung không phải ASCII (mẫu: heading `cá`) làm nhánh `mb_detect_encoding(..., ASCII)` thất bại, rồi polyfill gọi `iconv('ASCII', 'ASCII', $content)`.

## Evidence

Response human gửi 2026-11-26 cho `POST https://minhhaifishery.com/wp-json/wp/v2/pages/877?_locale=user` (cùng dạng với autosave 500 trước đó, lúc đó chưa có body):

```text
Uncaught Error: Call to undefined function iThemesSecurity\Strauss\Symfony\Polyfill\Mbstring\iconv()
in .../wp-content/plugins/better-wp-security/vendor-prod/symfony/polyfill-mbstring/Mbstring.php:435
#0 .../polyfill-mbstring/bootstrap80.php(45): ...Mbstring::mb_check_encoding('<!-- wp:skvn-ma...', 'ASCII')
```

Stack nhìn thấy còn nằm trong `parse_request`. Phần giữa bị cắt trên DevTools. Frame đáy là `parse_request` không chứng minh `wp_update_post` đã chạy hay chưa — REST của WordPress cũng được gọi từ hook đó.

Request body lúc lỗi đã chứa overlay đã sửa:

```html
<span aria-hidden="true" class="skvn-step-slide__overlay is-overlay-medium"></span>
```

và heading `cá`. Không có `style="opacity:1"`.

Polyfill `mb_check_encoding` ([symfony/polyfill-mbstring Mbstring.php](https://github.com/symfony/polyfill-mbstring/blob/1.x/Mbstring.php)): với encoding không phải UTF-8, nó làm `mb_detect_encoding` rồi `iconv($encoding, $encoding, $var)`. Nhánh ASCII chỉ trả về sớm khi chuỗi không có byte `0x80–0xFF`. `@iconv` không nuốt `Error` ở PHP 8 khi hàm không tồn tại. PHP báo tên có namespace dù lệnh trong file là `iconv()` thường.

Cùng chữ ký, khác plugin, hết sau khi host cài `iconv`:

- [iThemes Security / better-wp-security](https://wordpress.org/support/topic/fatal-error-call-to-undefined-function-iconv-3/) — `Mbstring.php`, cài extension `iconv` thì hết.
- [Contact Form 7](https://wordpress.org/support/topic/critical-error-when-updating-contact-form-7/) — `mb_check_encoding(..., 'ASCII')` qua `bootstrap80.php:45`; tác giả CF7: `iconv` bị tắt; host cài xong thì hết.

Human 2026-11-26, đính chính: không xóa được iThemes. Plugin vẫn còn trên site, nên polyfill của nó vẫn được load và vẫn fatal. Nút Delete/Deactivate trong wp-admin dễ chết cùng lỗi `iconv()` trước khi WordPress kịp gỡ thư mục.

## Hypotheses

| Giả thuyết | Kết quả |
|---|---|
| Step-slide `save()` / overlay invalid gây 500 | Loại. Body đã là `is-overlay-medium`, không `style="opacity:1"`. Fatal không nằm trong `skvn-marine-blocks`. |
| `render_callback` step-slide chết khi dựng `content.rendered` | Loại. File trong stack là `better-wp-security/.../Mbstring.php`, không phải `step-slider-render.php`. |
| Block invalid nói chung làm REST 500 | Không có nguồn cho điều đó. Case này là thiếu `iconv`. |
| Thiếu PHP `iconv` trên runtime web | Đứng. Hàm được gọi không tồn tại. |
| iThemes đã được gỡ | Loại. Human không xóa được; plugin vẫn còn, caller vẫn chạy. |

## Root Cause

PHP phục vụ site không có hàm `iconv()`. Solid Security vẫn đang được load: polyfill `symfony/polyfill-mbstring` (bản Strauss) gọi `iconv()` sau khi `mb_check_encoding($content, 'ASCII')` thấy byte không ASCII. PHP 8 ném `Error`. Xóa bằng wp-admin không xong vì request đó cũng có thể chết trước khi thư mục bị xóa.

## Causal Chain

1. Editor gửi `post_content` có ký tự UTF-8 (`cá`).
2. Một lần `mb_check_encoding` với encoding `ASCII` nhận chuỗi bắt đầu bằng `<!-- wp:skvn-ma`.
3. Polyfill thấy byte ngoài ASCII, gọi `iconv()`.
4. Extension chưa bật → fatal → REST 500, message critical error.

## Fix

Layer host, không sửa repo này và không sửa plugin Solid Security trong source repo (plugin đó không nằm trong repo).

Bật extension PHP `iconv` và `mbstring` cho đúng phiên bản PHP đang chạy web, không chỉ CLI. WordPress cần cả hai cho runtime web. Sau khi host xác nhận, Update lại page.

Nếu cần gỡ caller trước khi host bật extension: không dùng nút Delete trong wp-admin. Đổi tên hoặc xóa thư mục `wp-content/plugins/better-wp-security` bằng File Manager hoặc FTP, rồi tải lại wp-admin. Việc này chỉ dừng Solid Security. `iconv()` vẫn chưa có; plugin khác có cùng polyfill vẫn có thể 500 trên chữ không ASCII.

## Regression Guard

Không có test trong repo. Guard là chữ ký trả lời:

- `undefined function` + `iconv()`
- đường dẫn `polyfill-mbstring/Mbstring.php` hoặc `bootstrap80.php`
- `mb_check_encoding(` và `'ASCII'`

Khi đủ ba ý đó: trả lời thiếu `iconv` trên PHP web. Không sửa block mà tên xuất hiện ở đầu chuỗi được kiểm. Nếu human nói không xóa được plugin trong stack, ghi là plugin vẫn còn và wp-admin không gỡ nổi, không ghi là đã tắt.

## Verification

- Chưa chạy lại Update sau khi bật extension. Chưa `ONSITE_VERIFIED`.
- Reload editor không Save để biết nội dung `cá` đã vào database hay chưa. Stack này không chứng minh điều đó.

## General Principle

500 mà message trỏ vào `vendor` của plugin khác là layer plugin đó hoặc PHP host. Đoạn nội dung trong đối số (`<!-- wp:…`) cho biết chuỗi nào bị soi, không cho biết hàm nào của block đã gọi. `mb_check_encoding(..., 'ASCII')` chỉ an toàn khi chuỗi toàn ASCII hoặc khi `iconv()` tồn tại.

## Related Files

- Ledger page 877: `docs/testing/step-slide-validation-regression-ledger.md`
- Plan overlay (việc khác, không phải fatal này): `docs/testing/step-slide-validation-drift-plan.md`

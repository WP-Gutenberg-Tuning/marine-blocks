# Image upload SEO — runbook

Status: **Chưa làm / chờ kiểm chứng**. Không đánh dấu PASS. Source đã viết; chưa có evidence runtime.

Trang: **SEO** (plugin SKVN Marine Blocks). Chuỗi UI tiếng Anh. Option `skvn_image_upload_seo` (không autoload): `enabled` `0|1`, `prefix` chuỗi.

## URL

```text
Local:  http://localhost:8080/wp-admin/admin.php?page=skvn-marine-seo
Onsite: {site}/wp-admin/admin.php?page=skvn-marine-seo
Media:  {site}/wp-admin/upload.php
Editor: một bài hoặc trang đang mở block editor
```

Đẩy plugin và theme cùng lúc. Theme mới không còn `inc/media.php`. Nếu chỉ đẩy theme trước plugin, ảnh mới không được điền Alt cho đến khi plugin chạy.

## Setup

```text
[ ] User có manage_options (trang SEO) và upload_files (upload ảnh).
[ ] Plugin skvn-marine-blocks đang chạy bản có modules/seo-settings/seo-settings.php.
[ ] Theme skvn-marine đang chạy bản đã bỏ inc/media.php.
[ ] Chưa Save trang SEO lần nào trên site kiểm (cho ISEO-UI-01), hoặc xóa option skvn_image_upload_seo trước case đó.
[ ] Một JPG không có Alt trong file. Một JPG có Alt IPTC (ví dụ "Brass valve"). Một PDF.
[ ] Một ảnh đã có trong Media Library từ trước khi bật prefix (không có meta _skvn_image_upload_seo_pending).
```

Ghi lại: URL site, người test, ngày giờ, trình duyệt. Không đánh dấu case nào là PASS trong file này.

## ISEO-UI-01 — Trang SEO, mặc định trước Save

Steps:

```text
1. Xóa option skvn_image_upload_seo nếu đã có (chưa Save trên bản này).
2. Mở SEO. Không bấm Save.
3. Xem công tắc, ô Prefix, dòng Example.
4. Save một prefix hợp lệ (ví dụ Minh Hai), tải lại trang, xem Example.
```

Expected:

```text
Menu và h1: SEO. Section: Uploaded images.
Công tắc "Fill image title and alt on upload" đang bật.
Prefix trống. Example: valve-dn50.jpg becomes the title "valve-dn50".
Sau Save prefix Minh Hai, Example dùng prefix đang lưu: "Minh Hai valve-dn50".
Ô Prefix vẫn sửa và lưu được khi tắt công tắc.
```

Evidence: ảnh trang trước Save và sau Save. Option chưa có trong DB vẫn đọc ra bật.

## ISEO-UI-02 — JPG không Alt, có prefix

Steps:

```text
1. Prefix Minh Hai, công tắc bật, Save.
2. Classic Media: upload một JPG không Alt, tên file valve-dn50.jpg (hoặc ghi tên file thật).
3. Editor: upload một JPG khác không Alt.
```

Expected:

```text
Title và Alt đều là prefix + một dấu cách + tên file bỏ đuôi.
URL file không chứa prefix. post_name không bị sửa thành có prefix.
```

Evidence: Media Library — title, Alt, URL file — cho cả classic và editor.

## ISEO-UI-03 — JPG có Alt trong file

Steps:

```text
1. Prefix Minh Hai, công tắc bật.
2. Upload một JPG có Alt IPTC "Brass valve".
```

Expected:

```text
Title: Minh Hai + dấu cách + tên file bỏ đuôi.
Alt: Minh Hai Brass valve. Alt không bị thay bằng tên file.
```

Evidence: title và Alt khác nhau, đúng bảng plan 104 mục 2.

## ISEO-UI-04 — Công tắc tắt

Steps:

```text
1. Tắt "Fill image title and alt on upload". Giữ prefix Minh Hai. Save.
2. Upload một JPG không Alt.
```

Expected:

```text
Title giữ từ tên file hoặc IPTC, không prefix.
Alt trống. Plugin không điền Alt và không gắn prefix.
Prefix vẫn còn trong ô SEO.
```

Evidence: Alt trống; title không prefix; ảnh trang SEO vẫn hiện prefix đã lưu.

## ISEO-UX-01 — Modal upload trong editor

Steps:

```text
1. Công tắc bật, prefix Minh Hai.
2. Trong editor, upload một ảnh và nhìn modal ngay, không reload thư viện.
```

Expected:

```text
Modal hiện title và Alt đã xử lý, khớp Media Library.
```

Evidence: ảnh modal và hàng Media Library cùng attachment.

## ISEO-UX-02 — Sửa sau upload, rồi regenerate

Steps:

```text
1. Upload ảnh với prefix bật.
2. Sửa Alt (xóa prefix) và/hoặc title trong Media Library. Update.
3. Regenerate thumbnail của ảnh đó.
```

Expected:

```text
Chuỗi đã sửa còn nguyên. Regenerate không gắn prefix lại.
```

Evidence: Alt/title trước và sau regenerate.

## ISEO-TECH-01 — Theme không còn callback

Steps:

```text
1. Tìm skvn_marine_auto_set_image_alt_from_title trong theme đang chạy.
2. Nếu một bản theme cũ còn hàm đó: tải một ảnh mới và xác nhận Alt không bị hook theme ghi trước IPTC.
```

Expected:

```text
Theme hiện tại không còn hàm và không còn inc/media.php.
Plugin gỡ callback trên after_setup_theme khi hàm cũ còn tồn tại.
```

Evidence: kết quả tìm trong theme. Không có tên hàm trong theme đang chạy.

## ISEO-TECH-02 — Prefix dài hơn 80 ký tự

Steps:

```text
1. Save prefix Minh Hai.
2. Dán 81 ký tự vào Prefix. Save.
```

Expected:

```text
Prefix cũ Minh Hai còn. Không cắt còn 80.
Notice nói rõ trường Prefix: "Prefix must be 80 characters or fewer. The previous prefix was kept."
```

Evidence: giá trị option không đổi; ảnh notice cạnh ô Prefix.

## ISEO-TECH-03 — PDF

Steps:

```text
1. Prefix bật.
2. Upload một PDF.
```

Expected:

```text
Title PDF không có prefix. Không có meta _skvn_image_upload_seo_pending.
```

Evidence: title PDF và meta của attachment đó.

## ISEO-TECH-04 — Ảnh cũ

Steps:

```text
1. Chọn một ảnh đã có trước khi có pending meta. Ghi title và Alt.
2. Bật prefix. Regenerate thumbnail ảnh đó. Không upload lại.
```

Expected:

```text
Title và Alt y nguyên.
```

Evidence: title và Alt trước và sau regenerate.

## ISEO-TRACE-01 — Zip và REST

Steps:

```text
1. Đóng zip plugin theo workflow deploy.
2. unzip -l build/skvn-marine-blocks.zip | grep seo-settings
3. Xác nhận không có route REST mới cho option này.
```

Expected:

```text
Zip có dòng modules/seo-settings/seo-settings.php.
Option không show_in_rest.
```

Evidence: dòng unzip. Không đánh PASS cho đến khi lệnh đó chạy trên bản đã đóng gói.

# Image upload SEO — Alt và title lúc upload (Future Candidate)

**Status:** Source đã viết 2026-11-27 (lệnh start “bám theo plan để làm”). Acceptance vẫn **Chưa làm** / chờ kiểm chứng — không phải runtime PASS. Hướng A đã chốt. Chưa gán SemVer, không bump metadata. Current giữ V1 / 1.3.25.  
**Recorded:** 2026-11-27. Human: dời tự điền Alt từ theme sang plugin, trang SEO có bật/tắt và prefix; chọn phương án A.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25. Không chen hàng đã chốt 1.4.0 → 1.4.1 → 1.4.2 → 1.4.3 → Inserter.

## Đã đọc

CONVENTION: Chỉ mục đọc, 0.1–0.5, A4.1–A4.2, C5, C5.1, B8. Hàng định tuyến: Trang Settings cổ điển. Tín hiệu mở rộng: không có (không upload file từ khách, không đụng Alt đã lưu của ảnh cũ). Không đọc hết CONVENTION.

## 1. Việc plan này làm

Đưa việc theme đang làm — ảnh mới, Alt trống thì chép tiêu đề attachment vào Alt — sang plugin. Thêm một trang **SEO** với công tắc và một prefix. Prefix gắn vào title và Alt lúc attachment ảnh được tạo.

Thiếu option trong database thì coi như công tắc bật và prefix trống. Site vừa cài bản này giữ đúng hành vi theme hôm nay, không cần vào trang SEO bấm Save.

## 2. Đã chốt — không hỏi lại lúc code

- Phương án A. Mặc định bật. Prefix mặc định chuỗi rỗng. Không quét Media Library cũ.
- Công tắc tắt: upload sau đó không đổi title, không đổi Alt. Prefix vẫn lưu, không áp dụng.
- Prefix rỗng và công tắc bật: title giữ nguyên. Alt trống thì Alt = title. Alt đã có (IPTC hoặc request upload) thì giữ nguyên.
- Prefix khác rỗng và công tắc bật: title nhận prefix một lần. Alt trống thì Alt = prefix + title gốc (title trước khi gắn prefix, để không nhân đôi). Alt đã có thì Alt = prefix + Alt đó, một lần.
- Plugin chèn đúng một dấu cách sau prefix. Người dùng muốn gạch đứng thì gõ vào prefix, ví dụ `Minh Hai |`. Kết quả: `Minh Hai | valve-dn50`. `sanitize_text_field()` bỏ khoảng trắng cuối, nên dấu cách không nằm trong giá trị lưu.
- Chỉ ảnh (`post_mime_type` bắt đầu bằng `image/`, gồm SVG nếu site cho upload SVG). PDF và video không đụng.
- Chỉ attachment mới. Sửa title hoặc Alt sau đó trong Media Library hay editor được giữ. Regenerate thumbnail không chạy lại.
- Không đổi tên file. URL file giữ nguyên.
- Không đổi `post_name`. Slug trang attachment vẫn theo title WordPress đã tính trước filter (tên file bỏ đuôi, hoặc title IPTC).
- Không đổi caption, mô tả, hay Alt mà block đã copy vào attribute.
- Không nối Rank Math. Rank Math đọc title và Alt attachment như hiện nay.
- Ảnh đã có trong thư viện trước khi bật tính năng không bị viết lại, kể cả khi regenerate.
- Bản cắt / chỉnh ảnh tạo attachment mới thì attachment mới đi qua luật một lần. Title hoặc Alt copy từ ảnh cha đã có prefix thì không gắn thêm lần nữa.

Ví dụ prefix `Minh Hai`, file `valve-dn50.jpg`:

| Alt lúc upload | Title | Alt sau cùng |
|---|---|---|
| Trống | `Minh Hai valve-dn50` | `Minh Hai valve-dn50` |
| `Brass valve` (trong file) | `Minh Hai valve-dn50` | `Minh Hai Brass valve` |

Prefix trống, cùng file:

| Alt lúc upload | Title | Alt sau cùng |
|---|---|---|
| Trống | `valve-dn50` | `valve-dn50` |
| `Brass valve` | `valve-dn50` | `Brass valve` |

## 3. Năm câu hỏi trước khi code

- **Lưu ở đâu.** Một option mảng `skvn_image_upload_seo`: `enabled` là `0` hoặc `1`, `prefix` là chuỗi. Không autoload. Không option rời cho từng khóa. Meta nội bộ `_skvn_image_upload_seo_pending` trên attachment mới, giá trị `1`, không `register_post_meta`, không lộ REST. Meta này không phải dữ liệu biên tập; xóa khi request upload đã quyết định xong.
- **Ai được ghi.** Trang cài đặt: `manage_options`, Settings API kiểm tra lại trên server. Hook upload chạy cho mọi user có quyền upload; hook chỉ đọc option, không nhận prefix từ request upload.
- **UI.** wp-admin, submenu dưới `skvn-marine`. HTML cổ điển + Settings API. Không React. Không thêm top-level menu.
- **API.** Không route REST mới. Form gửi `options.php`. Upload vẫn đi đường core (classic, REST media, sideload).
- **Gỡ plugin.** Không thêm `uninstall.php` trong lượt này; plugin chưa có file đó. Tắt hoặc gỡ plugin: ảnh đã ghi giữ title và Alt. Option và meta pending còn trong DB, giống các option module khác. Không có JS để tắt.

## 4. Trang SEO

Menu con **SEO**, slug `skvn-marine-seo`, capability `manage_options`, parent `skvn-marine`.

Chuỗi giao diện tiếng Anh, text domain `skvn-marine-blocks`:

| Chỗ | Chuỗi |
|---|---|
| Menu và `h1` | SEO |
| Section | Uploaded images |
| Công tắc | Fill image title and alt on upload |
| Mô tả công tắc | New image uploads use these rules. Images already in the Media Library stay as they are. |
| Ô prefix | Prefix |
| Mô tả prefix | Added once to the start of the attachment title and alt text, followed by a space. Leave empty to keep the title and fill only an empty alt from the title. |
| Ví dụ | Dòng render bằng PHP từ prefix đang lưu. File mẫu `valve-dn50.jpg`. Prefix trống thì ví dụ title là `valve-dn50`. |

Công tắc tắt vẫn hiện ô prefix, vẫn lưu được, không áp lên upload. `label` thấy được, mô tả dưới trường. Vượt 80 ký tự: `add_settings_error()` đúng trường prefix, giữ prefix cũ, không cắt im. Checkbox lưu `1` hoặc `0`, không lưu chuỗi `"false"`.

Reader: option chưa có trong DB thì `enabled = 1`, `prefix = ''`. Không được để `register_setting` default biến lần đọc trước Save thành “tắt”.

Autoload tắt lúc ghi, cùng cách module `step-fill-presets` ghi trong comment đầu `register_setting`: API này không nhận tham số autoload; lần ghi dùng `update_option( ..., false )` và chặn ghi lặp.

Plan [091](091_FUTURE_CANDIDATE_1_4_X_MARINE_SETTINGS_UX_REORGANIZATION_PLANNING.md) liệt kê submenu lúc 2026-11-24 và chưa có trang này. Trang SEO là một submenu riêng. Đợt dọn menu sau nhóm nó, không gộp option này vào form Footer, Header hay Core Control.

## 5. Chỗ gắn — đã đối chiếu WordPress 7.1.4 local

Hai việc không cùng một thời điểm. Gắn cả hai vào `add_attachment` sẽ mất Alt, vì core ghi Alt sau hook đó.

Title, filter `wp_insert_attachment_data` (`wp-includes/post.php` khoảng dòng 4949–4963, tham số `$update` có từ WordPress 6.0; plugin khai báo Requires at least 6.5):

- Chỉ khi `$update` là false và mime là ảnh và công tắc bật và prefix khác rỗng.
- Data trong filter đang bị slash. `wp_unslash` title, gắn prefix, so sánh trên chuỗi đã unslash, ghi lại bằng `wp_slash`. Ngay sau filter, core `wp_unslash` cả mảng rồi mới insert (cùng file, khoảng dòng 4981).
- `post_name` đã được tính từ title cũ trước filter (cùng file, khoảng dòng 4745–4761). Không sửa `post_name` trong filter.
- Title đã bắt đầu bằng prefix + dấu cách thì giữ nguyên.
- Title rỗng thì không đổi.

Alt, không ghi trong filter title:

1. `add_attachment`: ảnh mới thì `update_post_meta( $id, '_skvn_image_upload_seo_pending', '1' )`. Hook này chỉ chạy lúc tạo.
2. Filter `wp_generate_attachment_metadata` (hai tham số: metadata, attachment id). Classic upload ghi Alt IPTC rồi mới gọi filter này (`wp-admin/includes/media.php` khoảng dòng 428–447). REST tạo media ghi `alt_text` của request, kể cả chuỗi rỗng, rồi mới generate metadata (`class-wp-rest-attachments-controller.php` khoảng dòng 562–564 và 630). Response REST đọc Alt bằng `get_post_meta` lúc `prepare_item_for_response` (cùng file, khoảng dòng 1455–1456), nên Alt sửa trong filter này có mặt trong cửa sổ upload. Title thì `get_post` đã chạy trước generate metadata (cùng file, khoảng dòng 584), nên title phải xong từ lúc insert, không sửa title trong filter metadata.
3. Không có meta pending: trả metadata nguyên, dừng. Regenerate và lần generate sau rơi vào nhánh này.
4. Có pending: áp luật Alt ở mục 2, rồi xóa pending. So khớp prefix trước khi gắn, để lần gọi lại sau một lần ghi dở không nhân prefix. Công tắc tắt: xóa pending, không sửa Alt.
5. `update_post_meta` cho Alt nhận chuỗi chưa slash. Sanitize bằng `sanitize_text_field` trước khi ghi.

`add_attachment` của theme hiện tại chạy trước bước core ghi Alt IPTC, và REST có thể ghi đè Alt bằng `alt_text` rỗng sau đó. Không chuyển nguyên hook đó sang plugin.

Sideload đi qua `media_handle_sideload`, cùng thứ tự insert → Alt IPTC → metadata. Cùng hai hook là đủ. Không thêm nhánh REST riêng.

## 6. Theme

`wp-content/themes/skvn-marine/inc/media.php` hiện chỉ có `skvn_marine_auto_set_image_alt_from_title`. Xóa file và xóa dòng `inc/media.php` trong `functions.php`.

Plugin, trên `after_setup_theme`, `remove_action( 'add_attachment', 'skvn_marine_auto_set_image_alt_from_title' )` nếu hàm đó còn. Plugin load trước theme, nên `plugins_loaded` là quá sớm. Nhờ vậy bản plugin mới vẫn tắt hook theme cũ nếu theme chưa được đẩy lên.

Đẩy plugin cùng lúc hoặc trước theme. Theme đi trước một mình thì khoảng trống: không còn ai điền Alt cho đến khi plugin mới chạy.

## 7. Ngoài phạm vi

- Sửa hàng loạt ảnh cũ, nút “áp prefix cho Media Library”, hay hoàn tác prefix đã ghi.
- Đổi tên file, slug, caption, mô tả.
- Alt trong attribute block đã lưu (slider, step slider, feature showcase). Các block đó khi Alt riêng trống vẫn đọc Alt attachment; ảnh upload sau khi tính năng chạy sẽ thấy chuỗi mới lúc chọn ảnh. Không sửa code block trong lượt này.
- Preloader đang gắn `alt` lúc render bằng chữ mark hoặc tên site. Giữ nguyên.
- Category grid thiếu Alt thì dùng tên category. Giữ nguyên.
- Tích hợp Rank Math, sitemap, hay schema.
- Trang SEO cho việc khác (title bài viết, meta description, redirect). Section này chỉ là Uploaded images; trang để chỗ cho mục sau nhưng lượt này không thêm mục.
- Gán số 1.3.26 hoặc 1.4.x. Không bump `1.3.25`.

## 8. Luật giữ

- Một owner: plugin. Theme không còn ghi `_wp_attachment_image_alt`.
- Không ghi đè Alt người dùng sửa sau lúc upload. Cờ pending là cái chặn, không phải so chuỗi một mình.
- Output và input: prefix sanitize lúc lưu và lúc đọc trước khi ghép vào title hoặc Alt. Admin escape khi in ví dụ.
- UI tiếng Anh. Không trộn tiếng Việt vào trang cài đặt.
- Không autoload option. Không REST route. Không JS. Không dependency mới.
- PHP chạy trên mức header plugin đang ghi: Requires PHP 7.4. Không dùng cú pháp chỉ có từ PHP 8.
- Không sửa `themes/generatepress/`. Không đổi namespace.

## 9. Lịch

Kho Future Candidate. SemVer chưa gán. Current giữ 1.3.25.

Khi human xếp lịch, đề xuất PATCH: chuyển một hành vi đã có và thêm hai field trên một trang cài đặt, không thêm block, không đổi dữ liệu đã lưu. Human muốn số khác thì dùng số còn trống. Xác nhận trong plan này không phải lệnh start và không bump metadata.

Start cần lệnh riêng. Lệnh start 2026-11-27 (“bám theo plan để làm”): source đã viết. Acceptance vẫn Chưa làm / chờ kiểm chứng. Không runtime PASS. Không bump, current giữ 1.3.25.

## 10. Acceptance

Tất cả vẫn **Chưa làm** / chờ kiểm chứng — không phải runtime PASS. Source đã viết. Runbook: `docs/testing/image-upload-seo.md`.

| ID | Nhóm | Hành vi mong đợi | Hiện trạng | Việc cần sửa | Cách kiểm | Evidence |
|---|---|---|---|---|---|---|
| ISEO-UI-01 | Block UI | Trang SEO có công tắc và prefix. Lần đầu, chưa Save, công tắc bật, prefix trống. Ví dụ khớp prefix đang lưu | Chưa có trang. Theme điền Alt không có công tắc | Submenu Settings API | Mở SEO trước và sau Save | Ảnh trang; option chưa có trong DB vẫn đọc ra bật |
| ISEO-UI-02 | Block UI | Prefix `Minh Hai`, upload JPG không Alt: title và Alt đều `Minh Hai` + dấu cách + tên file bỏ đuôi. URL file không thêm prefix | Theme chỉ chép title vào Alt khi Alt trống, không prefix | Hai hook mục 5 | Classic và editor, mỗi nơi một ảnh | Media Library: title, Alt, URL file |
| ISEO-UI-03 | Block UI | JPG có Alt trong file: title được prefix; Alt là prefix + Alt trong file, không bị thay bằng tên file | Core ghi Alt IPTC sau `add_attachment` | Alt xử lý trong filter metadata | Một ảnh IPTC | Title và Alt khác nhau đúng bảng mục 2 |
| ISEO-UI-04 | Block UI | Công tắc tắt: ảnh mới giữ title từ tên file hoặc IPTC, Alt không bị plugin điền hay gắn prefix | Theme luôn điền khi Alt trống | Early return khi `enabled` là 0 | Tắt, upload một ảnh không Alt | Alt trống; title không prefix |
| ISEO-UX-01 | Editor UX | Cửa sổ upload thấy title và Alt đã xử lý, không cần reload thư viện | REST đọc title từ bài đã insert, Alt từ meta lúc prepare | Title trong filter insert; Alt trước prepare | Upload trong editor, nhìn modal | Ảnh modal khớp Media Library |
| ISEO-UX-02 | Editor UX | Sửa Alt hoặc title sau upload, rồi regenerate thumbnail: chuỗi đã sửa còn nguyên | Chưa có cờ | Xóa pending sau quyết định; không pending thì filter trả về ngay | Sửa Alt, bỏ prefix, regenerate | Alt giữ bản đã sửa |
| ISEO-TECH-01 | Technical | Theme không còn callback. Theme cũ còn hàm thì plugin gỡ trên `after_setup_theme` | `inc/media.php` gắn `add_attachment` | Xóa file theme + `remove_action` | `php -l`; tìm tên hàm cũ trong theme | Không còn `skvn_marine_auto_set_image_alt_from_title` trong theme đang chạy |
| ISEO-TECH-02 | Technical | Prefix dài hơn 80 ký tự không được lưu; prefix cũ còn; có lỗi gắn ô Prefix | Chưa có | `add_settings_error`, giữ giá trị cũ | Dán 81 ký tự, Save | Option không đổi; notice chỉ rõ trường |
| ISEO-TECH-03 | Technical | PDF hoặc file không phải ảnh không đổi title và Alt. Không có meta pending | Theme đã bỏ qua non-image | Kiểm mime trước khi ghi | Upload một PDF | Title PDF không prefix; không meta pending |
| ISEO-TECH-04 | Technical | Ảnh cũ không pending không bị sửa khi bật prefix sau đó | Ảnh cũ không có meta này | Filter thấy không pending thì dừng | Bật prefix, regenerate một ảnh cũ | Title và Alt ảnh cũ y nguyên |
| ISEO-TRACE-01 | Technical | Zip plugin chứa file module mới. Không có route REST mới cho setting | Module nạp bằng `require_once` từ file chính | Kiểm zip theo workflow deploy | `unzip -l` grep đường dẫn module | Dòng `modules/seo-settings/seo-settings.php` có trong zip |

## 11. File được sửa khi start

- `wp-content/plugins/skvn-marine-blocks/modules/seo-settings/seo-settings.php` — mới
- `wp-content/plugins/skvn-marine-blocks/skvn-marine-blocks.php` — một `require_once`
- `wp-content/themes/skvn-marine/functions.php` — bỏ `inc/media.php`
- `wp-content/themes/skvn-marine/inc/media.php` — xóa
- `.context/GLOBAL.md` — dòng module Media helpers: owner chuyển sang plugin khi code đã vào
- Runbook mới dưới `docs/testing/` lúc mở task

Không sửa `themes/generatepress/`. Không sửa block slider, step slider, feature showcase, category grid. Không đổi namespace, option key cũ, hay text domain.

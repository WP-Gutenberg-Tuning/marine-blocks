# Phụ lục convention — bản chụp 2026-11-26

Bản này chép nguyên Phụ lục 1–5 và mục Nguồn tham khảo từ `.context/CONVENTION.md` tại thời điểm trước mọi sửa convention liên quan overlay và setting màu.

Không phải luật thứ hai. Luật còn hiệu lực vẫn là file gốc. Không sửa file này khi cập nhật convention. Khi đối chiếu sau này, diff file này với file gốc.

Nguồn dòng: `.context/CONVENTION.md` từ heading `# Phụ lục 1` đến hết file.

---
# Phụ lục 1 — Cổng kiểm tra trước khi giao code

Agent tự chạy qua cổng này cho mọi thay đổi và báo lại mục nào chưa đạt thay vì giao im lặng.

## Giao diện

- [ ] Mọi control style chuẩn đã đi qua block supports trước khi có control tự chế; control tự chế nào cũng nêu được supports thiếu gì.
- [ ] Setting màu lưu slug preset tách khỏi giá trị custom, đọc palette của theme, có đường xóa về mặc định.
- [ ] `useBlockProps()` có ở cả `edit` và `save`; sửa `save` đã kèm `deprecated` tương ứng.
- [ ] UI kiểm tra ở 360px, 782px, 1024px, 1440px; dùng được bằng bàn phím; đạt tương phản AA; tôn trọng `prefers-reduced-motion` và RTL.
- [ ] Mọi vùng dữ liệu từ server có đủ bốn trạng thái: đang tải, rỗng, lỗi, có dữ liệu.
- [ ] Asset chỉ nạp ở trang/màn hình dùng nó, handle có prefix, nạp qua enqueue hoặc `block.json`.
- [ ] Độc lập theme–plugin (A9): block đã kiểm tra khi chỉ cài plugin; chrome của block nằm trong gói plugin; width canvas của theme và hộp của block ghi kết quả riêng.
- [ ] Deploy (A9.2): đã phân biệt đường build/deploy của plugin và của theme; selector thiếu trên live ghi là “chưa deploy”, không ghi “CSS sai”; kết luận width dựa trên `getComputedStyle`, không chỉ đọc file CSS.
- [ ] Atomic check (A5.11): mọi `attributes.X` đã đối chiếu `default` trong `block.json`; đã chạy ba test case mất attribute / có giá trị / giá trị không mong đợi; ternary có `else` tường minh, toggle dùng `!== false` hoặc `=== true` theo ý nghĩa đã ghi, `SelectControl` có value fallback.
- [ ] Component runtime (A5.11): mọi tên component từ `wp.components` đã kiểm chứng tồn tại trong bản phân phối ở môi trường đích trước khi quy lỗi cho attribute hoặc dữ liệu.
- [ ] Chrome Editor (A5.12): root có class căn lề khớp `align`; chrome bên trong rộng 100% root; không `max-width: none`, margin ngang âm, `100vw`, hoặc px lấy từ mockup.

## Cơ sở dữ liệu

- [ ] Nơi lưu dữ liệu đã qua cây quyết định B1 và điểm dừng được ghi lại.
- [ ] Meta/option có prefix, đăng ký bằng `register_*_meta()` khi cần REST/Editor, option nặng đặt không autoload.
- [ ] Bảng riêng có index bám theo truy vấn thật, `UNIQUE` cho bất biến nghiệp vụ, cột thời gian UTC.
- [ ] Schema có phiên bản riêng; migration idempotent, chạy được từ luồng nâng cấp chứ không chỉ khi kích hoạt, và chạy hai lần cho cùng kết quả.
- [ ] Mọi SQL qua repository, có `prepare`/hàm ghi của `$wpdb`, không truy vấn không giới hạn và không N+1.
- [ ] `uninstall.php`, exporter/eraser riêng tư và hành vi multisite đã được quyết định và ghi rõ.

## Backend và API

- [ ] Mọi thao tác ghi có capability check và nonce/`permission_callback`; không endpoint nào thiếu `permission_callback`.
- [ ] Mọi tham số REST khai báo trong `args` với validate và sanitize; response lỗi dùng `WP_Error` kèm mã HTTP đúng; danh sách có phân trang và header tổng.
- [ ] Dữ liệu nhạy cảm không xuất hiện trong REST context công khai, trong JS phía client, trong log và trong block attribute.
- [ ] Việc nặng và việc gọi API ngoài chậm đã ra nền (Action Scheduler/WP-Cron), job idempotent và có trạng thái nhìn thấy được.
- [ ] PHPCS, PHPStan, lint JS và test liên quan đều xanh; changelog ghi rõ thay đổi DB và thay đổi phá vỡ tương thích nếu có.

## Design Pattern (Phần D)

- [ ] Code sắp giao đã quét qua bảng trigger D2: trigger nào khớp đã ghi mã T, trigger nào không khớp không cần khai.
- [ ] Mọi thứ xuất hiện lần thứ nhất được viết thẳng, không abstraction đầu cơ; mọi bản sao lần thứ hai đều có dấu nối ghi nơi tương tự còn lại.
- [ ] Mọi lần tách đều nêu được lợi ích bằng một thay đổi cụ thể và chi phí bằng số lớp mới thêm (D1.3); không dùng "linh hoạt hơn / sạch hơn" làm lý do.
- [ ] Trước khi tách đã kiểm tra bốn điều kiện hủy ở D9 và ghi kết quả; tách theo từng lớp (định nghĩa / control / validate / render), không tách nguyên khối khi các lớp khác lý do thay đổi.
- [ ] Lần tách đi đủ 7 bước ở D10: có bản chụp hành vi trước, chuyển từng nơi dùng một, đối chiếu sau, xóa sạch bản sao cũ, ghi lại quyết định.
- [ ] Bản dùng chung có tên theo khái niệm, sống ở tầng dùng chung, có một chủ sở hữu duy nhất, và tìm thấy được qua danh mục ở D11 — không file `utils`/`helpers` vô danh.
- [ ] Biến thể: điểm rẽ nhánh chỉ có một (T08) hoặc đã tách Strategy/Registry khi tới biến thể thứ ba (T09); thêm biến thể mới không phải sửa nơi gọi.
- [ ] Không Singleton tự chế, không kế thừa sâu quá một cấp cho class nghiệp vụ, không event bus tự chế thay hook.

## Bài học dự án skvn-marine (luật tại A5.11, A5.12 và A9, hồ sơ tại Phần E)

- [ ] Block đã kiểm tra ở trạng thái chỉ cài plugin và qua DP-12 theo A9; gate atomic check và component runtime nằm trong danh sách Giao diện ở trên theo A5.11.
- [ ] Recipe 15 đã chạy đủ năm bước trước commit.

## Digest PITFALL (mục 0.5)

- [ ] Chỉ digest đúng pitfall được nêu trong yêu cầu; không digest lan sang pitfall khác và không sửa file pitfall gốc khi chưa được yêu cầu riêng.
- [ ] Bản digest đủ trường theo mẫu ở 0.5.2: triệu chứng, tái hiện, root cause đã kiểm chứng, bản đính chính nếu có, số đo riêng tách khỏi nguyên tắc, nhãn bằng chứng cho từng phần.
- [ ] Pitfall có bản đính chính thì root cause lấy từ bản [CORRECTED]; bản quy nhầm ban đầu chỉ xuất hiện như lỗi chẩn đoán cần tránh.
- [ ] Research đủ ba vòng có trích nguồn: convention này (ghi từ khóa đã tìm và mục gần nhất), tài liệu gốc của WordPress hoặc kiểm chứng ở runtime đích, và luật/checklist đã có trong chính dự án nguồn.
- [ ] Quyết định ghi đúng một trong ba kết quả ở 0.5.3; kết luận "chưa có luật" ghi rõ đã tìm ở đâu và mục gần nhất khác ở điểm nào.
- [ ] Nếu tạo luật mới: luật nằm ở đúng một mục chuyên môn theo định dạng MUST / SHOULD / NEVER kèm cách kiểm tra, hồ sơ nguồn gốc đã ghi ở phần hồ sơ dự án, và luật đã nối vào chỉ mục đọc, gate, anti-pattern và recipe liên quan trong cùng lần sửa.
- [ ] Số đo riêng của dự án không nằm trong văn bản luật chung; xung đột với luật hiện có, nếu có, đã ghi phạm vi ngoại lệ ngay tại mục giữ luật.

# Phụ lục 2 — Bảng anti-pattern bị cấm gặp là phải sửa

| Anti-pattern | Vì sao hỏng | Cách đúng |
|---|---|---|
| Tự vẽ `ColorPalette` cho màu nền/màu chữ của block | Lệch UI core, không tôn trọng Global Styles, lưu sai định dạng | `supports.color`, xem A6.1 |
| Lưu hex và slug lẫn trong một attribute | Không migrate được, CSS lúc có lúc không | Hai attribute tách bạch, xem A6.2 |
| Đổi hàm `save` không thêm `deprecated` | Toàn bộ nội dung cũ báo không hợp lệ | Giữ bản cũ trong `deprecated` kèm `migrate` |
| Tạo custom table cho dữ liệu vài trăm dòng có vòng đời bài viết | Mất miễn phí admin, REST, revisions; thêm nợ migration | CPT + postmeta, xem B1 |
| Chỉ tạo bảng trong `register_activation_hook` | Cập nhật plugin làm vỡ site đang chạy | Kiểm tra phiên bản schema mỗi lần tải, xem B4.2 |
| Nối chuỗi biến vào SQL | SQL injection | `$wpdb->prepare()` và ép kiểu tại biên |
| Option lớn để autoload mặc định | Làm chậm mọi request của toàn site | `autoload: false`, xem B8 |
| REST route thiếu `permission_callback` | Lộ dữ liệu hoặc bị core cảnh báo | Khai báo luôn, công khai thì `__return_true` có chủ đích |
| Kiểm tra "đã đăng nhập" thay cho capability | Người dùng cấp thấp ghi được dữ liệu không thuộc quyền | `current_user_can()` gắn với đối tượng |
| Lưu đáp án/bí mật trong block attribute | Lộ qua markup và REST cho người chỉ có quyền đọc | Postmeta chỉ server đọc hoặc bảng riêng, xem A5.2 |
| Xử lý webhook lâu trong request, không chống trùng | Nhà cung cấp gửi lại, dữ liệu nhân đôi | Trả 200 nhanh, xử lý nền, khóa ID sự kiện |
| Nạp toàn bộ asset ở mọi trang | Chậm site, tăng xung đột | Enqueue có điều kiện theo trang/màn hình/block |
| Dựng helper/component/Factory "để sau này dùng lại" cho một nơi dùng duy nhất | Trừu tượng đầu cơ, đoán sai trục, người đọc phải nhảy lớp vô ích | Viết thẳng lần 1, ghi dấu lần 2, tách ở lần 3 — xem D1.1 |
| Copy lần thứ ba một setting/validate/query mà không quyết định | Ba bản sao lệch nhau theo thời gian; bản lệch ở bảo mật thành lỗ hổng | Trigger T01/T03/T05 ở D2: tách, hoặc ghi lý do không tách theo D9 |
| DRY hóa hai đoạn chỉ giống nhau tình cờ | Đổi nghiệp vụ nơi này âm thầm đổi nơi kia | Kiểm tra lý do thay đổi ở D9.2; tách theo lớp, không tách nguyên khối |
| Component dùng chung phình props và cờ `mode` | Bản tách chứa hai khái niệm bị ép vào một, khó đọc hơn bản chưa tách | Ngưỡng props ở D3.2; tách lại hoặc gỡ tách theo D9.3 |
| Rẽ nhánh theo loại bằng `if` rải rác ở nhiều file | Thêm loại mới phải săn mọi điểm rẽ nhánh, sót một điểm là lỗi | Một điểm rẽ nhánh duy nhất (D5.1), rồi Strategy/Registry ở biến thể thứ ba (D5.2) |
| Gọi thẳng API của shell/LMS/bên thứ ba ngoài lớp adapter | Thay thế lớp đó phải sửa toàn plugin; khái niệm lạ lan khắp nơi | Mọi lời gọi qua adapter/lớp biên — xem D7 |
| File `utils.php` / `helpers.js` chứa mọi thứ không biết đặt đâu | Không chủ sở hữu khái niệm, không ai tìm thấy đúng bản dùng chung | Tên theo khái niệm, một chủ sở hữu — xem D11 |
| Để chrome hoặc width của block phụ thuộc vào `style.css` của theme đi kèm | Block gãy hoặc sai width ngay khi cài trên theme khác; lỗi bị quy nhầm cho plugin hoặc cho CSS | Chrome và reset bleed của block nằm trong gói plugin; theme chỉ sở hữu canvas chung — xem A9 |
| Thấy selector thiếu trên live liền kết luận “CSS sai” và sửa code local vốn đã đúng | Sửa vòng vòng một lỗi không tồn tại, bản đúng bị sửa thành bản sai | Đối chiếu CSS bytes và computed style trên live trước; thiếu selector là “chưa deploy” — xem A9.2 |
| Che overflow bằng `overflow-x: hidden/clip`, `100vw` hoặc lề âm toàn cục | Giấu nguyên nhân tràn, vỡ sticky/focus/cuộn ngang ở nơi khác | Sửa hộp gây tràn ở đúng chủ sở hữu theme/plugin — xem A9.3 |
| Truyền thẳng attribute có thể `undefined` vào ternary ngầm, truthy/falsy của toggle, hoặc `value` của `SelectControl` | `undefined`, `false` và giá trị ngoài danh sách cho ba hành vi khác nhau không kiểm soát được | `else` tường minh, `!== false`/`=== true` theo ý nghĩa, value fallback trong danh sách options — xem A5.11 |
| Quy lỗi Editor gãy cho attribute `undefined` khi chưa kiểm chứng tên component có tồn tại ở runtime đích | Sửa dữ liệu trong khi root cause là API không tồn tại — đúng lỗi DP-06 bản đầu đã mắc | Kiểm chứng component/API ở runtime đích trước, theo thứ tự chẩn đoán ở A5.11 |
| Chrome Editor thiếu class align, hoặc ép `max-width: none`, margin ngang âm, `100vw`, hay px của mockup | Block hẹp hơn canvas hoặc tràn khỏi cột cha | Class align trên root, chrome `width: 100%`, parent giữ max-width và margin — xem A5.12 |
| Tự chế event bus, query builder tổng quát, hoặc SDK nội bộ cho một nhà cung cấp | Trùng cơ chế gốc của WordPress, không ai ngoài tác giả biết nó tồn tại | Hook của WP (D5.4), `WP_Query`/repository (D4.1), lớp biên mỏng (D7.2) |
| Kết luận "CSS sai" khi selector chỉ thiếu trên live | Sửa code đúng thành code khác trong khi bản chất là chưa deploy | Đối chiếu CSS bytes và `getComputedStyle` trên live; ghi "chưa deploy" — xem A9.2 |
| Dùng `overflow-x: hidden`, `100vw` hoặc `-50vw` để che overflow | Giấu triệu chứng, phá layout ở ngữ cảnh khác, lỗi thật không bao giờ lộ ra | Tìm và sửa owner thật của width theo A9.1–A9.3 |
| Được yêu cầu digest PITFALL nhưng chỉ tóm tắt lại pitfall rồi dừng | Bản tóm tắt không trả lời được câu hỏi duy nhất có giá trị: convention đã có luật cho việc này chưa | Chạy đủ ba bước ở 0.5.2 và kết luận đúng một trong ba kết quả ở 0.5.3 |
| Tạo luật mới cho một pitfall mà chưa research đối chiếu convention hiện có | Sinh luật trùng hoặc luật song song cho cùng một nguyên tắc; hai bản lệch nhau theo thời gian | Research ba vòng ở 0.5.2 trước; đã có thì trỏ về mục cũ, thiếu một phần thì mở rộng tại chỗ — xem 0.5.3 |
| Nâng pitfall một lần, root cause chưa kiểm chứng, hoặc số đo riêng của một dự án thành luật chung | Luật chung khóa mọi dự án theo một sự cố chưa chắc đúng, hoặc theo con số chỉ đúng ở dự án nguồn | Ba điều kiện ở 0.5.4: kiểm chứng trước, tách số đo riêng ra, chưa có luật tương đương mới tạo |

# Phụ lục 3 — Mẫu yêu cầu đầu vào cho AI Agent khi giao tính năng mới

Khi giao một tính năng, điền đủ mẫu này thì Agent mới bắt đầu viết code. Thiếu mục nào, Agent phải hỏi lại thay vì tự đoán ở các mục có dấu *.

```text
Tính năng*:
Người dùng cuối và capability cần thiết*:
Dữ liệu: tạo mới / đọc / sửa / xóa — lưu ở đâu theo cây B1*:
UI: frontend / wp-admin / Editor — block nào, control nào là supports, control nào tự chế và vì sao:
API: REST route dự kiến, permission_callback, tham số chính:
Trùng lặp và biến thể: nhu cầu này đã xuất hiện ở đâu khác chưa (lần thứ mấy), có biến thể nào của cùng hành vi chưa, trigger nào ở D2 khớp:
Dữ liệu nhạy cảm liên quan (đáp án, cá nhân, thanh toán):
Hiệu năng: khối lượng dữ liệu dự kiến, truy vấn chính:
Tương thích: phiên bản WP/PHP tối thiểu, nội dung/schema cũ cần migrate:
Khi gỡ plugin: giữ dữ liệu hay xóa:
```

# Phụ lục 4 — Recipe: làm từng việc thường gặp theo từng bước

Mỗi recipe là một tuyến đọc đã đóng gói: làm theo bước, mở các mục recipe trỏ tới khi tới bước cần chúng, và dừng ở gate cuối recipe. Recipe không thay luật trong các mục nó trỏ tới — khi recipe và mục gốc khác nhau, mục gốc thắng và recipe phải được sửa.

## Recipe 1 — Tạo một block static mới

Đọc: A5.1–A5.4, A5.8–A5.9. File chạm: thư mục block mới (`block.json`, `index.js`, `edit`, `save`, `style.css`, `editor.css`), file đăng ký block.

1. Trả lời năm câu hỏi ở 0.2, đặc biệt: block này có cần dynamic không — mặc định là không (A5.7).
2. Viết `block.json` trước mọi code khác, đối chiếu A5.9: attribute có `source` cho nội dung nhìn thấy, không `source` cho cấu hình.
3. Khai báo supports theo ma trận A5.8, chỉ bật thứ block thật dùng, đặt `__experimentalDefaultControls` cho control quan trọng nhất.
4. Viết `edit` với `useBlockProps()`, nội dung sửa tại chỗ bằng `RichText` hoặc `InnerBlocks`, control tự chế chỉ cho thứ supports không có và đặt đúng vị trí theo A5.3.
5. Viết `save` với `useBlockProps.save()` khớp từng class và style mà `edit` sinh ra.
6. Kiểm tra ở Editor và frontend trên theme đang hỗ trợ: màu, khoảng cách và thứ tự khớp nhau; kiểm tra responsive theo A2.3. Block có chrome trong canvas thì chiều ngang theo A5.12.

Gate: Phụ lục 1 — Giao diện, cộng bước 5 của A5.10 áp dụng ngược — lưu bài bằng block này, sửa `save` thử trong đầu và tự hỏi bản deprecated sẽ trông thế nào.

## Recipe 2 — Tạo một block dynamic

Đọc: A5.7, A8.1, B1, C6 nếu cần route riêng. File chạm: `block.json` (có `render`), `render.php`, đăng ký block, service cung cấp dữ liệu.

1. Ghi rõ vì sao static không đủ: dữ liệu phải mới lúc xem, cá nhân hóa, hay lấy từ DB và API ngoài. Không ghi được thì quay về Recipe 1.
2. `save` trả `null`; dữ liệu động không lưu vào attribute, attribute chỉ giữ cấu hình truy vấn (ID, số lượng, chế độ).
3. Viết `render.php` như một template PHP thường: dữ liệu qua service đã validate, mọi giá trị xuất ra đều escape, không query thẳng trong file render.
4. Dựng bản xem trong Editor: render bằng JS khi làm được, `ServerSideRender` chỉ khi không làm được và kèm trạng thái tải (A5.7).
5. Kiểm tra khi dữ liệu rỗng, khi service lỗi và khi người xem không có quyền thấy dữ liệu — cả ba đều phải có hình dạng hiển thị tử tế.

Gate: Phụ lục 1 — Giao diện và Backend.

## Recipe 3 — Thêm một setting màu cho phần tử con

Đọc: A5.4, A5.5, A6.2–A6.6. File chạm: `block.json`, `edit`, CSS của block, render ở `save` hoặc PHP.

1. Xác nhận mức 1 của A6 không đủ: màu này không phải nền hoặc chữ của chính block. Ghi câu xác nhận đó vào mô tả công việc.
2. Khai báo hai attribute tách bạch theo A6.2, không mặc định nào là hex.
3. Dựng control theo mẫu A6.2, lấy palette và cờ chính sách màu từ settings của editor, xử lý đủ bốn tình huống theme ở A6.5.
4. Áp màu ra frontend theo A6.3 và A6.6: slug thành class preset hoặc biến CSS, custom qua validate màu ở cả JS và PHP.
5. Kiểm tra ba thao tác của người dùng: chọn preset, chọn màu tự do trên theme cho phép, và bấm xóa về mặc định. Cả ba phải cho kết quả lưu đúng attribute đã tách.

Gate: sáu lỗi bị chặn ở A6.4, đối chiếu từng lỗi một.

## Recipe 4 — Thêm một trang Settings cổ điển

Đọc: A4.1–A4.2, C5, C5.1, B8. File chạm: class admin, template trang, hàm đăng ký setting và sanitize.

1. Liệt kê mọi trường kèm loại của nó theo bảng C5.1 trước khi viết markup; mỗi loại đã có cặp validate và sanitize ở đó.
2. Đăng ký một option mảng duy nhất, một `sanitize_callback` xử lý từng khóa theo loại, giữ giá trị cũ cho khóa không gửi lên, báo lỗi đúng trường.
3. Dựng trang bằng markup của core: `form-table`, section có heading, `settings_fields()`, nút của core, notice của core.
4. Đặt capability cho trang và kiểm tra lại ở server khi lưu; trường bí mật theo luật riêng ở C5.
5. Kiểm tra ba lần lưu: dữ liệu đúng, một trường sai (giá trị cũ của trường khác còn nguyên, lỗi gắn đúng trường), và lưu bởi người dùng thiếu capability (bị từ chối).

Gate: Phụ lục 1 — Backend, mục Settings và bảo mật.

## Recipe 5 — Tạo một CPT kèm meta cho Editor và REST

Đọc: B1, B2, B10, C1. File chạm: đăng ký CPT và taxonomy, đăng ký meta, quyền và menu.

1. Đi qua cây B1 và ghi điểm dừng: vì sao là CPT, trường nào là meta, trường nào là taxonomy.
2. Đăng ký CPT theo B10.1, quyết định rõ `public`, `show_in_rest`, `supports` và slug rewrite như một hợp đồng URL.
3. Đăng ký từng meta theo B10.2: kiểu, `single`, `show_in_rest`, và quyết định riêng cho từng meta nhạy cảm.
4. Kiểm tra bằng người dùng cấp thấp thật: đọc CPT qua REST, thử đọc meta nhạy cảm qua REST, mở Editor và xác nhận chỉ field được phép mới hiện.
5. Quyết định hành vi khi xóa post cha cho dữ liệu liên quan, theo B3.3, và ghi vào spec.

Gate: Phụ lục 1 — DB, mục meta và đăng ký.

## Recipe 6 — Tạo một custom table kèm migration và repository

Đọc: B1, B3–B3.5, B4, B5–B5.1, B9, B11. File chạm: hàm schema, luồng nâng cấp, class repository, `uninstall.php`.

1. Ghi đúng điều kiện cứng ở B1 bước 5 cho phép tạo bảng. Không ghi được thì dừng, quay về Recipe 5.
2. Phân loại bảng theo B3.5 (sự kiện, tiến độ hay hàng đợi), rồi thiết kế schema theo B3.1, B3.4: liệt kê truy vấn chính trước, đặt index theo B3.2, đặt `UNIQUE` cho bất biến thật.
3. Viết schema đầy đủ ở một nơi duy nhất, tạo bằng `dbDelta()` đúng định dạng khắt khe ở B4.1.
4. Đặt phiên bản schema riêng, nối kiểm tra nâng cấp vào luồng tải thường, viết bước migration đầu tiên idempotent theo B4.2 và kiểm tra bằng cách chạy hai lần.
5. Viết repository theo hình B5.1 trước khi bất kỳ nơi nào khác chạm vào bảng.
6. Quyết định và viết: hành vi khi cha bị xóa (B3.3), retention (B11), exporter và eraser (B9), hành vi multisite (B9), và phần của `uninstall.php`.

Gate: Phụ lục 1 — DB, đầy đủ, không bỏ mục nào.

## Recipe 7 — Tạo một REST CRUD cho một resource

Đọc: C6.1–C6.4, C6.6–C6.7, C3. File chạm: class controller, đăng ký route, service và repository bên dưới.

1. Kiểm tra trước xem `show_in_rest` của CPT hoặc meta có sẵn đã đủ chưa (C6.1). Đủ thì dừng, không viết route riêng.
2. Khai báo schema của resource trước: field, kiểu, context, `readonly`. Field nhạy cảm xử lý theo C6.7.
3. Viết controller theo khung C6.6: route, `permission_callback` gắn đối tượng, `args` có validate và sanitize cho mọi tham số.
4. Callback chính chỉ gọi service bằng dữ liệu đã sạch; lỗi trả `WP_Error` có mã của plugin và `status` đúng; danh sách có phân trang và header tổng.
5. Viết test cho bốn người gọi: khách chưa đăng nhập, người dùng cấp thấp, người có quyền trên đối tượng khác, người có quyền đúng đối tượng. Bốn kết quả phải khác nhau đúng như thiết kế.

Gate: Phụ lục 1 — Backend, mục REST.

## Recipe 8 — Tạo một REST action có hậu quả thật (nộp bài, tính điểm, trừ lượt)

Đọc: Recipe 7 cộng C6.5, B3.2, C8, C10. File chạm: controller, service chấm hoặc xử lý, repository, job nền nếu có phần nặng.

1. Xác định hậu quả khi request chạy hai lần: vô hại, hay nhân đôi kết quả. Nhân đôi được thì phải có chốt chống trùng ở DB hoặc khóa idempotency trước khi viết tiếp.
2. Tách phần phải trả ngay (ghi nhận, trạng thái ban đầu) khỏi phần nặng (chấm chi tiết, gửi thông báo, tổng hợp) — phần nặng ra nền theo C8.
3. Đáp án và khóa chấm ở server đọc từ postmeta chỉ server hoặc bảng riêng, không qua client ở bất kỳ chiều nào (A5.2, C6.7).
4. Ghi log hành động theo C10 bằng ID và mã kết quả, không ghi đáp án hay payload nhạy cảm.
5. Kiểm tra: gửi trùng cùng một request hai lần liên tiếp, gửi khi thiếu quyền, gửi dữ liệu sai định dạng, và job nền chết giữa chừng rồi chạy lại.

Gate: Phụ lục 1 — Backend và DB, cộng năm kiểm tra ở bước 5.

## Recipe 9 — Thêm một job nền bằng Action Scheduler hoặc WP-Cron

Đọc: C8, B6, C10. File chạm: đăng ký lịch, hàm xử lý job, màn hình hoặc lệnh theo dõi trạng thái.

1. Ghi rõ việc này vì sao không nằm trong request: lâu, lặp, hay không cần kết quả ngay.
2. Chọn cơ chế theo C8: cần tin cậy và theo dõi thì Action Scheduler, việc nhẹ và trễ được thì WP-Cron.
3. Viết hàm xử lý idempotent, theo lô có con trỏ, đánh dấu trạng thái từng bản ghi, thử lại có giới hạn kèm backoff.
4. Đăng ký và gỡ lịch đúng vòng đời: lên lịch khi kích hoạt hoặc khi cần, gỡ ở deactivation, không nhân đôi lịch khi plugin tải lại.
5. Cho quản trị viên một nơi nhìn thấy job: trạng thái, lần chạy cuối, lỗi cuối. Job chết âm thầm là trạng thái không được chấp nhận.

Gate: Phụ lục 1 — Backend, mục việc nền.

## Recipe 10 — Nhận một webhook từ dịch vụ ngoài

Đọc: C9.2, B3.2, C8, C10. File chạm: route nhận webhook, hàm xác thực chữ ký, job xử lý, bảng hoặc option lưu khóa sự kiện.

1. Đọc tài liệu của nhà cung cấp về cách ký payload và lấy đúng bí mật dùng chung vào cấu hình, không vào code.
2. Viết route công khai có chủ đích, xác thực chữ ký bằng `hash_equals()` trước khi đọc bất kỳ trường nghiệp vụ nào. Sai chữ ký thì từ chối và log ở mức tối thiểu.
3. Lưu khóa sự kiện kèm ràng buộc `UNIQUE`, ghi nhận payload tối thiểu, trả 200 ngay.
4. Xử lý thật trong job nền, idempotent theo khóa sự kiện.
5. Kiểm tra: payload sai chữ ký, cùng một sự kiện gửi hai lần, payload đúng nhưng dữ liệu nghiệp vụ sai, và nhà cung cấp gửi lại sau khi job đầu lỗi.

Gate: Phụ lục 1 — Backend, mục webhook ở Phụ lục 2 đối chiếu thêm.

## Recipe 11 — Dựng một màn hình danh sách trong admin

Đọc: A4.3–A4.4, A8.2, C6.4. File chạm: màn hình admin, route danh sách, component hoặc class list table.

1. Chọn cơ chế theo A4.4: server-render thì `WP_List_Table`, tương tác tại chỗ thì DataViews. Ghi lý do chọn.
2. Dựng route danh sách trước, có phân trang ở server, sắp xếp theo danh sách cột cho phép, và tổng thật cho phân trang.
3. Dựng đủ bốn trạng thái ở A8.2 cho danh sách: đang tải, rỗng, lỗi, có dữ liệu.
4. Hành động hàng loạt và hành động phá hủy: nonce hoặc `permission_callback` theo cơ chế đã chọn, xác nhận trước khi xóa, kiểm tra quyền theo từng đối tượng.
5. Kiểm tra ở 782px và trên bàn phím: lọc, sắp xếp, chuyển trang và chọn hàng đều làm được không cần chuột.

Gate: Phụ lục 1 — Giao diện và Backend.

## Recipe 12 — Sửa một block, hook hoặc route đã phát hành mà không làm vỡ site đang chạy

Đọc: A5.10 nếu là block, C12 cho mọi trường hợp, B4 nếu chạm dữ liệu. File chạm: tùy đối tượng sửa, cộng changelog.

1. Phân loại thay đổi theo C12: cộng thêm, đổi mặc định, hay phá vỡ. Phá vỡ thì làm đủ ba bước của C12, không rút gọn.
2. Với block: đi trọn quy trình A5.10, gồm kiểm thử bằng nội dung thật của đời cũ.
3. Với hook hoặc route: giữ đường cũ chạy song song, phát cảnh báo ngừng hỗ trợ đúng cơ chế, và ghi bản phát hành sẽ gỡ đường cũ.
4. Với dữ liệu: viết migration idempotent theo B4.2 và kiểm tra chạy hai lần trên bản sao dữ liệu.
5. Ghi changelog đủ ba mục: thay đổi gì, ai bị ảnh hưởng, đường chuyển đổi là gì.

Gate: Phụ lục 1 — các phần liên quan trong bốn phần, cộng C11 cho khâu phát hành.

## Recipe 13 — Tách một setting hoặc một logic đã lặp lần thứ ba thành bản dùng chung

Đọc: D1, D2, D9 trước mọi bước; rồi D3 nếu là setting/control, D4 nếu là backend. File chạm: nơi sống mới ở tầng dùng chung (D11), mọi nơi dùng cũ, danh mục dùng chung nếu có.

1. Xác nhận trigger bằng số đếm thật: liệt kê đủ các nơi dùng hiện có kèm file của chúng. Không liệt kê được từ 3 nơi khác nhau (hoặc 2 nơi với nhóm ngưỡng-2 ở D1.2) thì dừng — chưa phải recipe này.
2. Kiểm tra bốn điều kiện hủy ở D9, đặc biệt câu hỏi lý do thay đổi ở D9.2 cho từng lớp sắp tách: định nghĩa, control, validate, render tách riêng từng lớp.
3. Chụp hành vi hiện tại của mọi nơi dùng theo bước 1 của D10, và đặt tên khái niệm + chủ sở hữu + nơi sống mới theo D11.
4. Tách về nơi mới giữ nguyên hành vi, chuyển từng nơi dùng một theo bước 3–5 của D10, đối chiếu với bản chụp sau mỗi nơi.
5. Xóa mọi bản sao cũ, bỏ các dấu nối "lần 2" đã hết tác dụng, và cập nhật danh mục dùng chung ở D11.

Gate: Phụ lục 1 — Design Pattern, đầy đủ; cộng gate của lớp bị chạm (setting màu thì cộng A6.4).

## Recipe 14 — Thêm một biến thể hành vi mới (loại mới, shell mới, cách chấm mới)

Đọc: D5, D8, D9.1. File chạm: điểm rẽ nhánh hiện có hoặc strategy/registry, đơn vị biến thể mới, đăng ký loại ở D11.

1. Đếm biến thể hiện có. Đây là biến thể thứ nhất: viết thẳng, không cơ chế. Thứ hai: đi bước 2. Thứ ba trở đi: đi bước 3.
2. Biến thể thứ hai: gom quyết định loại về một điểm rẽ nhánh duy nhất, đặt slug loại và lưu slug cùng dữ liệu, ghi dấu tại điểm rẽ nhánh theo D5.1. Không dựng interface/class riêng ở bước này.
3. Biến thể thứ ba: tách Strategy hoặc Registry theo D5.2 trước khi thêm biến thể mới — chuyển hai biến thể cũ vào hình dạng mới, đối chiếu hành vi, rồi mới thêm biến thể thứ ba như một đơn vị độc lập.
4. Kiểm tra interface: mọi biến thể đều thực thi được mọi method mà không để trống hay trả giá trị giả. Có method bị để trống là dừng và thu hẹp interface theo D5.2.
5. Kiểm tra bằng biến thể giả: thêm một đăng ký giả trong môi trường kiểm thử và xác nhận nơi gọi không phải sửa gì ngoài đăng ký.

Gate: Phụ lục 1 — Design Pattern, mục biến thể; cộng Phụ lục 1 — Backend nếu biến thể chạm REST hoặc dữ liệu đã lưu.

## Recipe 15 — Self-check trước commit cho một block plugin (độc lập theme, width/deploy, attribute)

Đọc: A5.11, A5.12, A9, A3. File chạm: không sửa file nào ở bước kiểm tra; chỉ sửa khi một mục kiểm tra thất bại và mục đó chỉ rõ file phải sửa. Recipe này rút ra từ self-check trước commit của dự án skvn-marine.

1. Kiểm tra độc lập: tắt hoặc đổi theme đi kèm, để lại chỉ plugin, mở trang có block. Chrome của block và width của hộp block phải đúng. Ghi kết quả tách khỏi kết quả trên theme đi kèm (A9.1).
2. Kiểm tra deploy: build và đóng gói plugin theo đường của plugin; nếu đối chiếu live, lấy CSS bytes thật và `getComputedStyle` trên live. Selector thiếu trên live ghi “chưa deploy”, dừng ở đó, không sửa CSS (A9.2).
3. Kiểm tra width: xác nhận reset bleed `alignfull` nằm trong CSS plugin ở đặc hiệu đã đo (A9.3), và trang không có `overflow-x: hidden/clip`, `100vw` hay lề âm dùng để che tràn.
4. Chạy atomic check ở A5.11: đối chiếu `default` cho mọi `attributes.X`, rồi ba test case mất attribute, có giá trị, giá trị không mong đợi.
5. Chạy pattern check ở A5.11: ternary có `else` tường minh, toggle theo `!== false` hoặc `=== true` đúng ý nghĩa đã ghi, `SelectControl` có value fallback; và kiểm chứng mọi tên component `wp.components` tồn tại ở runtime đích.
6. Khi diff chạm CSS editor hoặc class căn lề của root editor: đo theo A5.12. Root có class khớp `align`. Chrome rộng 100% root. Không `max-width: none`, margin ngang âm, `100vw`, hoặc px lấy từ mockup.

Gate: Phụ lục 1 — Giao diện, gồm các mục bổ sung về độc lập theme–plugin, deploy, atomic check, component runtime và chrome Editor.

## Recipe 16 — Digest một PITFALL theo yêu cầu

Đọc: 0.5 trọn mục, Phần E. File chạm: không file nào ở bước digest và research; chỉ sửa convention ở bước tạo luật khi kết quả cho phép, cộng hồ sơ dự án và các nơi nối chỉ mục/gate/anti-pattern/recipe mà 0.5.5 liệt kê.

1. Xác nhận kích hoạt: yêu cầu nêu pitfall nào, ở nguồn nào. Ngoài pitfall đó ra không digest thêm; không thấy bản đính chính của một pitfall từng có dấu hiệu đã sửa thì ghi "chưa biết" và tìm tiếp trước khi kết luận root cause.
2. Viết bản digest theo mẫu ở 0.5.2: đủ trường, root cause lấy từ bản [CORRECTED] nếu có, số đo riêng tách khỏi nguyên tắc ứng viên, nhãn bằng chứng gắn cho root cause và cho nguyên tắc.
3. Research ba vòng theo 0.5.2: tìm trong convention này theo nhiều từ khóa và ghi mục gần nhất; đối chiếu tài liệu gốc của WordPress hoặc kiểm chứng ở runtime đích; kiểm tra luật, checklist, hợp đồng đã có trong chính dự án nguồn. Mọi vòng đều có trích nguồn hoặc ghi rõ cách đã tìm.
4. Quyết định theo 0.5.3: đã có luật thì dừng ở báo cáo kèm số mục; có một phần thì mở rộng mục đó tại chỗ; chưa có luật thì đối chiếu ba điều kiện ở 0.5.4 trước khi viết bất kỳ dòng luật nào.
5. Nếu tạo luật: ghi vào đúng một mục chuyên môn của Phần A, B, C hoặc D, ghi hồ sơ một dòng ở phần hồ sơ của dự án nguồn, và nối vào bảng định tuyến hoặc bảng tín hiệu, gate ở Phụ lục 1, anti-pattern ở Phụ lục 2 và recipe liên quan — tất cả trong cùng lần sửa. Đang làm trong một dự án thì dừng ở đề xuất chờ duyệt theo 0.5.5.
6. Giao đủ năm sản phẩm ở 0.5.6, gồm khối "Đã đọc".

Gate: Phụ lục 1 — Digest PITFALL, đầy đủ, không bỏ mục nào.

# Phụ lục 5 — Bảng quyết định nhanh và thuật ngữ

## Bảng quyết định nhanh

| Phân vân | Quyết định mặc định | Khi nào đảo ngược |
|---|---|---|
| Supports hay control tay | Supports (A5.4) | Supports thiếu đúng phần tử con hoặc hành vi cần, ghi rõ thiếu gì |
| Static hay dynamic block | Static (A5.7) | Dữ liệu phải mới lúc xem hoặc cá nhân hóa |
| InnerBlocks hay attribute array | InnerBlocks cho nội dung trình bày (A7.4) | Danh sách phẳng, ngắn, không style riêng từng mục |
| CPT hay custom table | CPT (B1) | Thỏa một điều kiện cứng ở B1 bước 5, ghi rõ điều kiện |
| Option hay bảng riêng | Option cho cấu hình ít và nhẹ (B8) | Nhiều dòng mỗi đối tượng và cần lọc, sắp xếp |
| REST hay AJAX | REST (A8.1, C7) | Màn hình cổ điển không React và chi phí REST không tương xứng, ghi lý do |
| WP-Cron hay Action Scheduler | Action Scheduler khi cần tin cậy (C8) | Việc nhẹ, ít, trễ được và không cần theo dõi |
| Lưu slug hay lưu hex | Slug (A6) | Giá trị tự do ngoài palette, và khi đó lưu ở attribute `custom*` riêng |
| Lưu ID hay lưu cả object/URL | ID (A7.3, A7.6) | Không bao giờ cho dữ liệu WordPress quản lý; URL chỉ là bản suy ra |
| Xóa dữ liệu khi gỡ hay giữ | Giữ, trừ khi có công tắc xóa rõ ràng (B9) | Chính sách plugin đã công bố là xóa, hoặc chủ site bật công tắc |
| Tăng phiên bản REST hay sửa tại chỗ | Sửa tại chỗ cho thay đổi cộng thêm (C6.1) | Đổi kiểu, bỏ field, đổi ý nghĩa: tăng phiên bản |
| Cảnh báo hay chặn khi tương phản thấp | Cảnh báo, không chặn (A6.3) | Không đảo ngược cho chữ thật; phần tử trang trí phải `aria-hidden` |
| Tách dùng chung hay viết thẳng / copy | Viết thẳng lần 1, copy có ghi dấu lần 2, tách lần 3 (D1.1) | Ngưỡng 2 cho bảo mật/tiền/điểm (D1.2); không tách khi giống nhau tình cờ (D9.2) |
| Tách nguyên khối setting hay tách theo lớp | Tách theo lớp: định nghĩa, control, validate, render quyết định riêng (D3, D12.2) | Chỉ tách nguyên khối khi cả bốn lớp cùng một lý do thay đổi |
| `if` theo loại hay Strategy/Registry | Một điểm `if` duy nhất ở biến thể thứ hai (D5.1) | Biến thể thứ ba hoặc nhánh thứ ba: Strategy/Registry (D5.2) |
| Dựng Factory hay dùng thẳng `new` | Dùng thẳng `new` / hàm tạo nhỏ | Chỉ dựng Factory khi đủ cả ba điều kiện ở D5.3 |
| Kế thừa hay composition | Composition ở mọi tầng (D6) | Kế thừa tối đa một cấp và phải ghi lý do; quá một cấp là xem lại theo D6 |
| Adapter ngay từ đầu hay chờ lặp | Chờ trigger như mọi pattern khác | Dựng ngay chỉ khi việc thay thế đã chốt thành văn bản có giai đoạn (D7.1) |
| Block đúng trên site có theme đi kèm, vậy đã độc lập chưa | Chưa — phải kiểm tra khi chỉ cài plugin (A9.1) | Chỉ kết luận độc lập khi chrome và width của block đều đúng mà không có CSS của theme |
| Selector có ở local, không có trên live | Ghi “chưa deploy” (A9.2) | Chỉ ghi “CSS sai” khi selector đã có trong CSS bytes trên live mà computed style vẫn sai |
| Cứu trừu tượng phình props bằng thêm tham số hay gỡ tách | Gỡ tách có kiểm soát theo D9.3 và D10 | Chỉ giữ lại lớp thấp nhất đã chứng minh dùng chung đúng (validate hình dạng, render nguyên tử) |
| Pitfall này đã có luật chưa, có tạo luật mới không | Chưa kết luận gì cho tới khi research đủ ba vòng ở 0.5.2; mặc định là tìm luật cũ trước, tạo mới sau | Chỉ tạo luật mới khi rơi vào kết quả "chưa có luật" ở 0.5.3 và thỏa cả ba điều kiện ở 0.5.4 |
| Nguyên tắc của pitfall giữ ở dự án hay lên convention chung | Giữ ở dự án khi nguyên tắc không đứng được nếu bỏ số đo riêng của dự án ra | Lên convention chung khi nguyên tắc đứng độc lập, root cause đã kiểm chứng và chưa có luật tương đương (0.5.4) |

## Thuật ngữ dùng trong tài liệu này

- **Supports:** cơ chế khai báo trong `block.json` để core sinh control, attribute, class và CSS cho các tính năng trình bày chuẩn của block.
- **Slug:** định danh dạng chữ thường có gạch nối của một preset (màu, cỡ chữ, khoảng cách) do theme cung cấp qua `theme.json`.
- **Preset:** giá trị trình bày có tên do theme định nghĩa, được tham chiếu bằng slug và sinh ra biến CSS `--wp--preset--*`.
- **Deprecated (block):** bản định nghĩa cũ được giữ trong mảng `deprecated` để Editor nhận ra, giữ và migrate nội dung đã lưu bằng đời block đó.
- **Idempotent:** chạy một lần hay nhiều lần liên tiếp cho cùng một kết quả cuối, không lỗi và không nhân đôi dữ liệu. Áp cho migration, job nền và webhook.
- **Repository:** lớp code duy nhất được chạm vào một bảng riêng hoặc một nguồn dữ liệu, để validate, `prepare` và giới hạn truy vấn nằm ở một nơi.
- **Permission callback:** hàm quyết định ai được gọi một REST route, kiểm tra capability gắn với đối tượng cụ thể, không chỉ trạng thái đăng nhập.
- **Late escaping:** escape dữ liệu tại đúng điểm xuất ra theo ngữ cảnh xuất, thay vì escape sớm rồi lưu vào biến trung gian.
- **Gate:** checklist ở Phụ lục 1 và ở cuối mỗi recipe; chưa qua gate thì công việc chưa xong, dù code đã chạy.
- **Trigger:** một dấu hiệu đếm được (số lần lặp, số biến thể, số nơi phải sửa) kèm ngưỡng; chạm ngưỡng thì quyết định kiến trúc tương ứng là bắt buộc, không phải gợi ý. Bảng trigger của tài liệu này là D2, mã T01–T18.
- **Rule of Three:** lần xuất hiện thứ nhất viết thẳng, thứ hai copy có chủ đích và ghi dấu, thứ ba bắt buộc quyết định tách hay không tách kèm lý do — luật gốc của DRY trong tài liệu này (D1.1).
- **WET (Write Everything Twice):** chấp nhận trùng lặp có kiểm soát ở lần xuất hiện thứ hai, vì chưa đủ bằng chứng về trục thay đổi để tách đúng.
- **Giống nhau tình cờ:** hai đoạn code có hình dạng giống nhau nhưng thay đổi vì hai lý do nghiệp vụ khác nhau; DRY hóa chúng là lỗi, xem D9.2.
- **Trừu tượng sai trục:** một bản dùng chung được tách theo trục không phải trục thay đổi thật, nhận ra bằng props/cờ phình ra và thay đổi nhỏ buộc phải sửa mọi nơi dùng — xem D9.3.
- **Chủ sở hữu khái niệm:** lớp/file duy nhất được sửa một khái niệm dùng chung (một setting, một luật, một mã lỗi); xem D11.
- **Digest PITFALL:** quy trình ở 0.5, chỉ chạy khi được yêu cầu: ghi lại pitfall đúng như nó đã xảy ra kèm nhãn bằng chứng, research đối chiếu convention này, tài liệu gốc và dự án nguồn, rồi quyết định theo đúng ba kết quả — đã có luật, có một phần, chưa có luật. Digest không phải là tóm tắt, và không phải là chép pitfall thành luật.

# Nguồn tham khảo

Các nguồn dưới đây là nền của tài liệu. Khi một luật trong tài liệu này và tài liệu gốc của WordPress khác nhau, tài liệu gốc của WordPress thắng và convention phải được sửa theo.

- [Best Practices — Plugin Handbook](https://developer--wordpress--org.proxy.hfzk.net.cn/plugins/plugin-basics/best-practices/) — tiền tố, tổ chức file, tránh xung đột tên.
- [Creating Tables with Plugins — Plugin Handbook](https://developer.wordpress.org/plugins/creating-tables-with-plugins/) — ưu tiên postmeta trước custom table, quy tắc định dạng của `dbDelta()`, luồng kích hoạt và nâng cấp.
- [The block in the Editor — Block Editor Handbook](https://developer.wordpress.org/block-editor/getting-started/fundamentals/block-in-the-editor/) — `InspectorControls`, `BlockControls`, vị trí của control và việc dùng block supports thay cho giải pháp tự chế.
- [Blocks — Theme Handbook, Global Settings and Styles](https://developer.wordpress.org/themes/global-settings-and-styles/settings/blocks/) — cấu hình `theme.json` ở cấp block, palette riêng cho từng block.
- [Theme.json Version 3 Reference — Block Editor Handbook](https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/) — đặc tả settings/styles, preset màu và biến CSS `--wp--preset--*`.
- [Adding Custom Endpoints — REST API Handbook](https://developer.wordpress.org/rest-api/extending-the-rest-api/adding-custom-endpoints/) — `register_rest_route()`, `permission_callback` bắt buộc, `args` validate/sanitize và controller pattern.
- [10up Engineering Best Practices — Structure](http://10up.github.io/Engineering-Best-Practices/structure/) — tổ chức thư mục theme/plugin và quản lý dependency bằng Composer/npm.
- [10up Engineering Best Practices — Markup](https://10up.github.io/Engineering-Best-Practices/markup/) — HTML ngữ nghĩa, progressive enhancement và kiểm thử accessibility.
- [10up Engineering Best Practices — PHP](https://10up.github.io/Engineering-Best-Practices/php/) — hiệu năng truy vấn, caching, namespacing và late escaping ở quy mô enterprise.
- Martin Fowler, *Refactoring* (2nd ed.) và mục "Rule of Three" trong hệ khái niệm refactoring — nguồn của luật lần 1 viết thẳng, lần 2 ghi nhận, lần 3 mới tách, và của kỷ luật refactor không đổi hành vi ở D10.
- Kent Beck và cộng sự, nguyên tắc DRY / YAGNI trong thực hành Extreme Programming — nền của D1: trùng lặp là triệu chứng cần đếm, trừu tượng đầu cơ là chi phí thật.
- Nguồn dự án (không công khai, tra trong repo của dự án): file self-check trước commit của skvn-marine do chủ dự án gửi 2026-11-19 — nguồn của A5.11, A9, Recipe 15 và hồ sơ Phần E; đối chiếu với GLOBAL A13, `docs/standards/css-layout-safety-contract.md`, pitfall DP-12 và mục DP-06 [CORRECTED] (đính chính 2026-11-10) trong `.context/PITFALLS.md` của dự án.

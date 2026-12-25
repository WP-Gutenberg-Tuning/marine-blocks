# WAVETUNING-001 — Checklist nghiệm thu Phase A

Ngày: 2026-12-09. Phase A dừng tại ba file này. Không có code theme.

Cập nhật cùng ngày, sau `WAVETUNING-001-answers-2026-12-09.md`: câu 5 đã chốt trong plan mục 1.4 — để nguyên style variation của Ipsum, không tắt. Bảng “Plan giao được cho agent khác” bên dưới là snapshot lúc Phase A viết plan, khi variation còn chờ. Width, font, palette vẫn mở.

Status 2026-12-10: bốn mục đó đã chốt sau checklist này và đã ghi ở plan, answers, báo cáo. File đã chuyển sang `.context/planning/`. Bảng dưới vẫn là snapshot Phase A.

| Hạng mục | Kết quả |
|---|---|
| Đã viết analysis | `.context/planning/WAVETUNING-001-analysis-ipsum-vs-generatepress.md` |
| Đã viết plan | `.context/planning/WAVETUNING-001-plan.md` |
| Đã viết checklist | file này |
| Không sửa `wave-tuning/` | Shell `style.css` + `theme.json` chỉ đọc |
| Không sửa skvn-marine, marine-blocks, Ipsum, GeneratePress, MILESTONES | Đúng |
| Không chạy build, lint, npm, WP-CLI, không activate theme | Đúng |

## Bộ code `.local/ipsum` (§1.6)

| Path | Mức đọc | Ghi chú |
|---|---|---|
| `theme.json` | Hết file, 1190 dòng | contentSize **640px** dòng 92, wideSize **1280px** dòng 93. Không dùng số 600px của prompt |
| `functions.php` | Hết file, 348 dòng | Binding `ipsum/comments-cta` dòng 132. Block styles dòng 238–342. `require inc/abilities.php` dòng 348 |
| `style.css` | Hết file, 330 dòng | Motion, part header/footer dòng 123–126, arrival bar, `overflow-x: auto` chỉ trên `pre` |
| `style.min.css` | Thấy file 1 dòng nén | Không đọc như CSS có cấu trúc. Frontend parent dùng file này khi tắt `SCRIPT_DEBUG` (`functions.php:50-67`). Quy tắc lấy từ `style.css` |
| `readme.txt` | Dòng 1–80, đủ header và changelog | Version 1.0, Requires WP 7.2, PHP 7.4, Released December 8, 2026 |
| `DESIGN.md` | Dòng 1–40 | Sáu màu và luật dùng slug. Phần sau dòng 40 chưa đọc |
| `inc/abilities.php` | Dòng 1–30 | Ability `ipsum/get-design-guide`. Phần schema sau đó chưa đọc. Đủ để quyết không copy |
| `assets/css/editor-style.css` | Hết file | 11 dòng |
| `templates/*.html` | Cả 11 file | Mỗi file 1 dòng gọi pattern |
| `parts/*.html` | Cả 8 file | Mỗi file 1 dòng gọi pattern |
| `patterns/*.php` | Header đủ 57 file | Body không đọc hết. Grep binding đã phủ toàn thư mục: 4 pattern dùng `ipsum/comments-cta` |
| `styles/colors/*.json` | 7 title. Đọc cấu trúc `01-blue-hour.json` đầu file | Hex từng variation còn lại chưa chép. Không cần để quyết “không tắt variation” |
| `styles/typography/*.json` | 5 title | Chưa đọc hết từng file |
| `styles/blocks/*.json` | 4 file, phần đầu đến `blockTypes` | Display, Crop Contents, Dot Separator, Plain on Color |
| Font `.woff2` | Đếm 13 file, 7 family trong theme.json | Không mở binary |

Không có file Ipsum nào “chưa đọc được” vì lỗi IO. Phần chưa đọc từng dòng đã ghi ở bảng. Không bịa nội dung phần đó.

## skvn-marine đo lại

Đã đọc `theme.json` hết, `functions.php` hết, `style.css` header và các mốc section, đếm 5356 dòng. `inc/` đọc hook và các file ngắn hết hoặc gần hết. PHP template đọc phần đầu đủ để thấy `get_header()` và mục đích B2B/blog. 14 pattern đọc header. Không đọc hết 5356 dòng CSS từng rule. Quyết định CSS theo cụm đã chỉ dòng, không theo inventory 20/11 (4859 dòng, 9 font size, 12 pattern, 2337 dòng PHP — các số đó lệch cây hiện tại).

Không có `inc/media.php`.

## Plugin, chỉ để chia boundary

Đã đọc header `marine-blocks.php`, danh sách `require`, cổng `get_stylesheet() === 'skvn-marine'`, tên block trong `src/*/block.json`, và dòng 1 của CSS build có `.skvn-slider`. Không đọc hết plugin. Không đổi tên.

## Năm câu §2A.1

| Câu | Đã trả lời trong analysis | Bảng có file:line |
|---|---|---|
| 1. Ipsum đã có gì, cái gì KHÔNG MANG | Có, mục 1 | Có |
| 2. GP có gì Ipsum không có | Có, mục 2 | Có |
| 3. Cơ chế FSE cần mang | Có, mục 3, có thứ tự | Có |
| 4. Cái gì thuộc plugin | Có, mục 4 | Có |
| 5. Rủi ro đổi parent | Có, mục 5 | Có |

Năm câu kết, mỗi câu một đoạn, nằm cuối analysis.

## Bảng quyết định

Các bảng quyết định trong analysis dùng đúng cột: Nguồn (file:line) | Ipsum đã có? | Quyết định | Tiêu chí C | Bằng chứng.

Quyết định chỉ nằm trong tập: KHÔNG MANG, MANG, ADAPT, BỎ, CHUYỂN SANG PLUGIN. Tiêu chí chỉ C1–C7 của prompt WaveTuning §5.

Số 600px của prompt được ghi là lệch đo, không được dùng làm quyết định.

## Plan giao được cho agent khác

| Điều kiện | Có trong plan |
|---|---|
| Giữ hay thay shell | Giữ header và `theme.json` version 3. Không đè file Ipsum/skvn |
| Width mở, ba số đặt cạnh nhau | Ipsum 640/1280, skvn 760/1200, gợi ý tạm 760 không được chọn. Lát cắt 1 không ghi layout |
| Font, palette, variation | Chờ human. Không ghi, không tắt |
| Woo/B2B | DROP pilot, danh sách file cấm |
| Thứ tự file được tạo | `functions.php`, `inc/setup.php`, `inc/enqueue.php`, `inc/page-display-controls.php`, JS/CSS page display, `animations.js` |
| File không tạo | Bảng mục 4 của plan, kèm lý do |
| Test §6.3 | Có, kèm mục nào N/A ở lát cắt 1 |
| Điều kiện dừng | Mục 8 của plan |
| Báo cáo viết ở đâu | `.context/planning/wave-tuning-migration-report.md` |
| Lệnh `php -l` | In ra để human chạy, Phase B không tự chạy |

Agent Phase B không cần hỏi lại: prefix, slug, có copy Woo không, có ghi theme.json layout không, có tạo template rỗng không, có tắt variation không, class CSS có đổi không.

## Tension

Không ghi `.context/TENSIONS_OPEN.md` trong phase này. Các tension nằm trong analysis mục 5 và plan mục 8.

- Không có HIGH nào chặn cả Phase B.
- HIGH nếu ai đổi `.skvn-*`: plan cấm.
- LOW: Page Display giữ trong theme. `group-wide-size` không copy, không sửa plugin.
- Cổng quy trình: human duyệt plan trước khi mở Phase B. Đó là luật prompt, không phải tension code.

## Việc cố ý không làm

- Không đọc và không ghi việc theme song song đã bị Human 2026-12-09 loại.
- Không tạo code trong `wp-content/themes/wave-tuning/`.
- Không chọn font, palette, width, hay việc tắt variation.

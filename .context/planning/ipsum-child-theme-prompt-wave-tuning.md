# Prompt cho Agent — Tạo child theme mới trên nền Ipsum (tên CHỐT: WaveTuning)

> Human 2026-12-09: FrostShell đã loại bỏ. Bỏ qua mọi lệnh đọc, đối chiếu hoặc ghi file FrostShell và `../goals/fse-migration-from-generatepress/`. File `WAVETUNING-001-*` và báo cáo migration ghi tại `.context/planning/` (chuyển khỏi `docs/ideations/` ngày 2026-12-10). Đo code tại `wp-content/themes/skvn-marine/` và `.local/ipsum`. Tiêu chí C1–C7 dùng bảng §5 của prompt này.

Ngày: 2026-12-09
Dự án: FSE migration từ GeneratePress — pilot Tôi học trước, nhân rộng skvn-marine sau
Goal: `fse-migration-from-generatepress`
Prompt gốc dùng làm mẫu: `../goals/fse-migration-from-generatepress/files/frostshell-base-child-theme-prompt.md`
File kiểm kê gốc: `../goals/fse-migration-from-generatepress/files/frost-child-inventory-skvn-marine-2026-11-20.md`

> Copy toàn bộ prompt này đưa cho agent làm việc. Agent không được tự đổi tên, đổi slug, đổi phạm vi, hoặc bỏ qua mục "Đọc trước" và "Bộ tiêu chuẩn đánh giá" bên dưới.
>
> **LUẬT MỚI 09/12/2026 — HAI GIAI ĐOẠN, KHÔNG LÀM MỘT MẠCH:** Prompt này KHÔNG cho code theme ngay. Giai đoạn A chỉ phân tích + lập plan, lưu plan chi tiết với tiền tố `WAVETUNING-001-`, rồi DỪNG chờ human duyệt. Giai đoạn B mới giao plan đó cho một agent KHÁC để code. Agent ở giai đoạn A mà tự code theme là vi phạm prompt.

## 0. Trạng thái tên — ĐÃ CHỐT 09/12/2026

- Tên CHỐT ngày 09/12/2026: **WaveTuning**. Thay thế các đề xuất trước đã bỏ: NSXSupercharge (NSX trademark Honda/VMware, dễ nhầm plugin Supercharger AI) và Magnet (theme Magnet của Qode, folder `magnet`, đã có).
- Dạng kỹ thuật đúng: Theme Name `Wave Tuning`, slug/folder `wave-tuning`, Text Domain `wave-tuning`, PHP prefix `wave_tuning_`.
- **Sàng lọc đã biết:**
  1. Không tìm thấy theme WordPress nào đúng chuỗi `wave-tuning` / slug `wave-tuning` ngày 09/12/2026. Các tên gần chỉ là Wave / Waves / Web Wave (theme khác), WP Tuning (plugin cũ), Waves Tune (plugin audio).
  2. `WaveTuning` / `Wave Tune` cũng là tên thiết bị tuning EFI của ThunderMax cho xe máy, và wave-tuning là thuật ngữ tuning động cơ thật (sóng áp suất nạp/xả). Đây là điểm gần, không phải trùng theme WordPress — ghi vào báo cáo nếu public, không tự đổi tên vì điểm này.
  3. Đây chỉ là sàng lọc web, không phải clearance pháp lý đầy đủ. Nếu theme chỉ dùng nội bộ, rủi ro thấp. Nếu đưa lên GitHub public hay wordpress.org, hoặc dùng cho thương mại, phải tra USPTO / Việt Nam chính thức trước.
  4. Slug theme phải viết thường, nối bằng gạch ngang, text domain phải trùng slug. Viết liền `WaveTuning` thành slug `wavetuning` là sai quy ước đã dùng (`skvn-marine`, `wgt-base`, `frostshell-base`) — dùng `wave-tuning`.
- **Agent làm như sau:** tạo theme với slug `wave-tuning` theo tên đã chốt. Không tự đổi tên khi chưa có quyết định bằng văn bản.
- **Không ghi đè:** đây là theme MỚI, làm thêm. Không xóa, không ghi đè, không đổi tên `wgt-base` hay `frostshell-base`. Nếu phát hiện xung đột tên/slug, DỪNG và hỏi human.

## 1. Context — Đọc trước, bắt buộc, không có ngoại lệ

### 1.1. Đọc theo đúng thứ tự của `AGENTS.md` §1

```
1. AGENTS.md — toàn bộ, đặc biệt §1, §2, §3, §5, §8
2. .context/GLOBAL.md
3. .context/MILESTONES.md — milestone hiện tại: V1 / 1.3.7
4. .context/TENSIONS_OPEN.md — đọc đầy đủ
5. .context/TENSIONS_ACTIVE.md — đọc đầy đủ nếu task chạm tag theme/slider/patterns
6. .context/modules/THEME_SKVN_MARINE.md
7. Bộ code Ipsum để phân tích: .local/ipsum — đọc trực tiếp, không sửa (xem §1.6)
8. File kiểm kê: ../goals/fse-migration-from-generatepress/files/frost-child-inventory-skvn-marine-2026-11-20.md
9. Prompt FrostShell Base: ../goals/fse-migration-from-generatepress/files/frostshell-base-child-theme-prompt.md — đọc §3 (số liệu kiểm kê đã đo), §5 (bộ tiêu chuẩn C1–C7 đầy đủ), §9 (tensions đã biết)
10. Nếu task chạm CSS layout (width, alignment, margin âm, viewport unit, overflow, grid/flex, absolute, header/footer):
   đọc docs/standards/css-layout-safety-contract.md TRƯỚC KHI viết CSS
11. Nếu task chạm CSS cho Gutenberg block extension (PHP filter render_block_* + editor.BlockEdit / editor.BlockListBlock):
   đọc docs/standards/gutenberg-block-extension-css-contract.md TRƯỚC KHI viết CSS
```

Nếu `[manual]` trong module file còn placeholder `<!-- Viết tại đây -->` → **DỪNG, báo lại cho human, không tự điền assumption.**
Nếu phát hiện tension HIGH → ghi entry vào `.context/TENSIONS_OPEN.md` theo format ở `AGENTS.md` §4, rồi **DỪNG, chờ human quyết định.** Không tự resolve HIGH tension bằng cách code tiếp.

### 1.2. Ba thực thể — Không được nhầm

| Thực thể | Vai trò | Đường dẫn / slug |
|---|---|---|
| **Parent theme** | Ipsum — theme mặc định mới của WordPress 7.2, block theme tối giản cho blog, do core duy trì, KHÔNG sửa | Slug cài trên WP: `ipsum`. Bản để phân tích code: `.local/ipsum` (v1.0, Requires at least WP 7.2, Requires PHP 7.4). Không sửa thư mục này. |
| **Source theme (sktheme hiện tại)** | skvn-marine v1.3.7 — child theme của GeneratePress, đang chạy trên Tôi học | `wp-content/themes/skvn-marine/`, `Template: generatepress`, `Text Domain: skvn-marine` |
| **Target theme (mới)** | **WaveTuning** (tên CHỐT — xem §0) — child theme MỚI của Ipsum, làm thêm, không ghi đè WGT Base hay FrostShell Base | `wp-content/themes/wave-tuning/`, `Theme Name: Wave Tuning`, `Template: ipsum`, `Text Domain: wave-tuning` |

### 1.3. Ipsum — Số liệu đã kiểm chứng, dùng làm baseline, không được tự bịa lại

Nguồn: tài liệu chính thức wordpress.org và kiểm kê file tree repo WordPress/ipsum ngày 29/11/2026 (57 patterns, 11 templates, 8 template parts, 7 colour variations, 5 typography variations, 13 file font variable across 7 families).

- Block theme thuần FSE, triết lý: gần như không có custom CSS — mọi style đặt trong `theme.json`, chỉnh qua Global Styles.
- Layout: `contentSize` **600px**, `wideSize` **1280px** — hẹp hơn skvn-marine (760px / 1200px). Đây là điểm khác lớn nhất so với Frost (640px / 1200px): nếu giữ content 760px của skvn-marine thì phải ghi đè `theme.json` của child, ghi rõ lý do trong báo cáo.
- Fonts (7 family, tự host dạng `.woff2` variable, không dùng Google Fonts): Manrope, Inter, Archivo, Archivo Condensed, Besley, STIX Two Text, JetBrains Mono. **Không có Instrument Serif** — quyết định font (D-font) vẫn mở, agent không tự chọn.
- Style variations: 7 colour (Blue Hour, Sunrise, Morning, High Noon, Golden Hour, Evening, After Hours) + 5 typography (Archivo, Archivo Condensed, Besley, JetBrains Mono, STIX Two Text). Khi child khai palette/font mới thì phải quyết có tắt variation của parent không — nếu không, editor sẽ hiện cả hai bộ. Ghi quyết định trong báo cáo; nếu human chưa trả lời, để variation của parent nguyên và ghi "chờ quyết định".
- Templates (11): index, single, page, archive, search, 404 + bản sidebar (Index Sidebar, All Archives Sidebar, Single Posts Sidebar, ...). Template của Ipsum là wrapper mỏng, mỗi template gọi một pattern — khi ghi đè template, ghi đè pattern tương ứng, không copy cả template chỉ để đổi một dòng.
- Template parts (8): headers (Default, Collapsed, Sticky, Vertical, Hero Colophon, Hero Epigraph), footers (Footer, Footer Wide, Footer Centered, Footer Social, Footer Subscribe), sidebar, search bar, navigation overlay.
- Patterns (57): phần lớn chèn tự do, một số hidden dùng nội bộ cho template.
- `functions.php` của Ipsum có đăng ký Block Bindings API (`ipsum/comments-cta` — kiểm tra post có comment chưa để đổi text "Join the conversation" / "Be the first to comment"). Child không được phá binding này; nếu ghi đè pattern dùng binding, phải giữ nguyên binding source.
- **Yêu cầu môi trường:** Ipsum requires WP 7.2+. Staging dùng để test child này phải chạy WordPress 7.2. Không cập nhật production lên 7.2 chỉ để test theme này — test trên staging/bản copy, theo nguyên tắc đã chốt ngày 08/12 (backup + staging trước, không cập nhật production trong ngày phát hành).

### 1.4. Kiến trúc ba lớp — Đã chốt

```
Ipsum (parent, cập nhật cùng WordPress core)
  → WaveTuning (child, chỉ chứa phần ghi đè + token + template/pattern riêng)
    → marine-blocks (plugin, chứa block có logic: slider, collection, v.v.)
```

Quy tắc quyết định nhanh trong `AGENTS.md` §2: **nếu thay theme mà feature bị mất → feature thuộc plugin, không được copy vào theme.**

Hand CSS là nguồn chân lý ở V1. Tailwind / WindPress chỉ hỗ trợ prototyping, không build pipeline Tailwind ở V1. Không thêm build pipeline mới trong task này.

### 1.5. Quan hệ với FrostShell Base — đã loại bỏ 2026-12-09

- FrostShell Base v0.1.0 đã hoàn thành local ngày 24/11/2026 (chưa verify, chưa push, chưa đưa vào dự án chính — user xác nhận ngày 09/12/2026). Theme Ipsum này làm **song song** để đối chiếu, không thay thế FrostShell Base.
- Sau khi cả hai đều chạy được trên staging, human sẽ đối chiếu theo cùng bộ tiêu chí đã dùng ngày 20/11 rồi mới chọn một đưa vào. Agent làm theme này không được xóa hay sửa `frostshell-base/`.

## 1.6. Bộ code Ipsum local — nguồn phân tích bắt buộc, không được phân tích từ trí nhớ

- **Thư mục code Ipsum để phân tích: `.local/ipsum`**
  Đây là bản theme Ipsum đã tải về trong repo (gitignored). Agent đọc trực tiếp thư mục này. Không đoán một repo GitHub khác, không dùng bản tóm tắt trên blog, không sửa file trong `.local/ipsum`.
- Agent + subagent phải đọc TRỰC TIẾP `.local/ipsum` (`theme.json`, `styles/`, `templates/`, `parts/`, `patterns/`, `functions.php`, `inc/`, `readme.txt`, `DESIGN.md`, `style.css`), kèm code skvn-marine ở `wp-content/themes/skvn-marine/` (§3). Không phân tích Ipsum từ trí nhớ. Số liệu 29/11/2026 ở §1.3 chỉ là baseline để đối chiếu. Nếu `.local/ipsum` khác số liệu đó thì `.local/ipsum` là đúng.
- Trong plan ghi rõ đường dẫn `.local/ipsum`, version trong `style.css` / `readme.txt`, và số file đã đọc. Nếu không đọc được thư mục, DỪNG, không tự thay bằng nguồn khác.

## 2. Goal — Hai giai đoạn, không làm một mạch

**Giai đoạn A — Phân tích + Lập plan (agent này làm, xem §2A):** So sánh Ipsum với GeneratePress / skvn-marine trên code thật (§1.6 + §3), viết document phân tích: cái gì Ipsum đã có rồi thì KHÔNG mang qua WaveTuning, cái gì là cơ chế FSE cần mang qua, cái gì dính GeneratePress thì BỎ. Sau đó lập plan chi tiết, lưu với tiền tố `WAVETUNING-001-`, rồi DỪNG chờ human duyệt. Giai đoạn A KHÔNG tạo / sửa file theme nào.

**Giai đoạn B — Thi công (agent KHÁC làm, sau khi human duyệt plan):** Agent thi công chỉ làm theo plan `WAVETUNING-001-` đã duyệt, không phân tích lại từ đầu, không tự đổi quyết định trong plan. Mọi lệch khỏi plan phải ghi rõ trong báo cáo migration (§6.2) với lý do.

Mục tiêu cuối vẫn là: tạo child theme **WaveTuning** của Ipsum, chỉ mang sang từ skvn-marine những CSS/JS thật sự cần cho pilot Tôi học trên nền FSE, loại bỏ phần dính GeneratePress, phần chỉ dùng cho B2B/WooCommerce, và phần đã có sẵn trong Ipsum.

Mỗi CSS block, JS file và PHP file được mang sang phải có một dòng quyết định trong báo cáo migration, kèm bằng chứng, theo **Bộ tiêu chuẩn đánh giá ở §5**. Không mang sang theo kiểu copy nguyên thư mục.

## 2A. Giai đoạn A — Phân tích Ipsum vs GeneratePress + Lập plan WAVETUNING-001- (BẮT BUỘC, TRƯỚC MỌI CODE)

### 2A.1. Câu hỏi phân tích bắt buộc — agent phải trả lời bằng code thật, không bằng suy luận

Prompt cũ thiếu đúng phần này: nó cho làm một mạch mà không hỏi Ipsum khác GeneratePress ở chỗ nào. Giai đoạn A phải trả lời 5 câu sau, mỗi câu có bảng + bằng chứng file:dòng:

1. **Ipsum đã có gì rồi?** Liệt kê từng cơ chế / template / pattern / token / style variation / block style trong Ipsum mà skvn-marine cũng có tương đương. Kết luận cho từng mục: **KHÔNG MANG** — vì mang sang là trùng lặp, child chỉ kế thừa parent.
2. **GeneratePress có gì mà Ipsum KHÔNG có?** Liệt kê phần skvn-marine đang dựa vào GeneratePress: hook/filter (`generate_sidebar_layout`, `generate-style`, ...), layout GP, Customizer / `theme_mod`, khung canvas GP, WooCommerce GP. Kết luận cho từng mục: **BỎ ở pilot** hoặc **LÀM LẠI theo FSE** — không copy nguyên.
3. **Cơ chế FSE nào cần mang qua WaveTuning?** Đây là phần quan trọng nhất, không được bỏ sót. Ít nhất phải xét: `theme.json` (palette, font, spacing, layout 600px vs 760px), Global Styles, templates / template parts (ghi đè pattern, không copy template), patterns (`wave-tuning/*`), style variations (giữ/tắt variation của Ipsum), Block Bindings (`ipsum/comments-cta` và binding khác nếu có), block styles, `functions.php` (chỉ phần FSE, bỏ phần GP), Page Display Controls bản FSE, `prefers-reduced-motion`.
4. **Cái gì thuộc plugin, không thuộc theme?** Áp dụng C3 (§5): nếu đổi sang Twenty Twenty-Five mà feature vẫn cần thì feature thuộc `marine-blocks`, ghi **CHUYỂN SANG PLUGIN**, không mang vào theme.
5. **Rủi ro / tension nào từ việc đổi parent?** Ví dụ: Ipsum non trẻ (v1.0.0, archive GitHub, sửa sau này qua Trac / `wordpress-develop`), content width 600px, không có Instrument Serif, variation hiện song song. Ghi vào plan, không giấu.

### 2A.2. Agent + subagent — chia việc đọc code, không đọc một mình rồi đoán

Agent giai đoạn A được PHÉP và NÊN dùng subagent để đọc song song. Mỗi subagent chỉ đọc một mảng, trả về bảng có file:dòng, không được kết luận thay agent chính:

| Subagent | Đọc | Trả về |
|---|---|---|
| A1 — Ipsum tokens & styles | `.local/ipsum/theme.json`, `.local/ipsum/styles/`, font, palette | Bảng token Ipsum vs token skvn-marine: trùng / thiếu / thừa |
| A2 — Ipsum templates / parts / patterns | `.local/ipsum/templates/`, `.local/ipsum/parts/`, `.local/ipsum/patterns/`, Block Bindings trong `.local/ipsum/functions.php` | Bảng template/pattern Ipsum đã có → KHÔNG MANG; template nào cần ghi đè |
| A3 — skvn-marine dính GeneratePress | `wp-content/themes/skvn-marine/style.css`, `wp-content/themes/skvn-marine/inc/*.php`, `wp-content/themes/skvn-marine/functions.php` (§3) | Bảng phần GP-bound → BỎ / LÀM LẠI, kèm hook/filter cụ thể |
| A4 — Cơ chế FSE cần mang qua | Đối chiếu A1 + A2 + A3 với §5 (C1–C7) | Danh sách cơ chế FSE phải mang qua, theo thứ tự ưu tiên, kèm rủi ro |

Agent chính tổng hợp 4 bảng trên thành MỘT document phân tích duy nhất, không để 4 bảng rời rạc. Nếu subagent nào không đọc được file, ghi rõ "chưa đọc được — lý do", không tự điền.

### 2A.3. Deliverable giai đoạn A — lưu plan trước, code sau

Tất cả file giai đoạn A nằm ở `../goals/fse-migration-from-generatepress/files/`, đặt tên theo tiền tố **`WAVETUNING-001-`**:

- `WAVETUNING-001-analysis-ipsum-vs-generatepress.md` — document phân tích, trả lời 5 câu ở §2A.1, mỗi quyết định có bảng: Nguồn (file:dòng) | Ipsum đã có? | Quyết định (KHÔNG MANG / MANG / ADAPT / BỎ / CHUYỂN SANG PLUGIN) | Tiêu chí C nào | Bằng chứng.
- `WAVETUNING-001-plan.md` — plan chi tiết để giao cho agent thi công ở giai đoạn B: thứ tự làm từng file, file nào tạo / sửa / không tạo, quyết định đã chốt cho từng file, test checklist (§6.3), điều kiện dừng (tension HIGH → dừng, hỏi human). Plan phải đủ chi tiết để agent khác đọc plan là làm được, không cần hỏi lại agent giai đoạn A.
- `WAVETUNING-001-checklist.md` — checklist nghiệm thu giai đoạn A: đã đọc hết bộ code §1.6 chưa, đã trả lời đủ 5 câu chưa, mỗi bảng có bằng chứng file:dòng chưa, plan có đủ để giao cho agent khác chưa.

**Gate — bắt buộc:** Sau khi viết xong 3 file trên, agent giai đoạn A DỪNG, báo human duyệt plan. KHÔNG tạo / sửa file nào trong `wp-content/themes/wave-tuning/`, KHÔNG chạy build/lint. Human duyệt plan xong mới mở giai đoạn B. Nếu human sửa plan, agent cập nhật đúng file `WAVETUNING-001-*`, ghi rõ phiên bản / ngày sửa, không tạo file plan mới với tiền tố khác.

## 3. Source inventory — Dùng số liệu đã đo ngày 20/11/2026

Toàn bộ số liệu đã đo trực tiếp trên repo local ngày 20/11/2026 nằm trong prompt FrostShell Base §3 (đọc lại, không đo lại, không bịa lại):

- `style.css` 4.859 dòng, 696 rule block: `.skvn-*` ~605 (87%), khung GP ~15 (BỎ), base/editor ~14, `.wp-block-*` ~7, `:root` token bridge ~57 dòng.
- `theme.json` skvn-marine: contentSize 760px / wideSize 1200px; palette 10 màu `skvn-*`; 3 gradient; 3 font family, 9 cỡ; `custom: false`, `customGradient: false`.
- `assets/`: chỉ 3 file (`animations.js`, `page-display-controls.js`, `page-display-controls-editor.css`) — xem hướng mặc định trong prompt FrostShell §3.3.
- `inc/*.php` + `functions.php`: 2.337 dòng — `woocommerce.php` 471 dòng (BỎ ở pilot), `header-actions.php` 304 (làm lại), `customizer.php` 295 (làm lại, `theme_mod` không chuyển theo theme mới), `page-display-controls.php` 237 (adapt), còn lại mang được — xem bảng đầy đủ trong prompt FrostShell §3.4.
- `patterns/`: 12 file, mang 9, bỏ 3 test-only — xem prompt FrostShell §3.5.

**Điểm khác khi parent là Ipsum thay vì Frost (agent phải xử lý, không copy quyết định C4 của FrostShell):**

| Điểm | Frost (đã biết) | Ipsum (mới) | Hệ quả cho child này |
|---|---|---|---|
| contentSize | 640px | **600px** | Chênh với skvn-marine 760px còn lớn hơn; ghi đè `theme.json` phải ghi rõ giữ 760px hay nhận 600px, và tại sao |
| Style variations | 8 variation `.json` | **7 colour + 5 typography** | Quyết tắt hay giữ variation của parent — ghi rõ, không để editor hiện hai bộ mà không có quyết định |
| Font | Outfit | **7 family, không có Instrument Serif** | D-font vẫn mở; không tự chọn Instrument Serif hay Besley |
| Templates | 9 template `.html` | **11 template, wrapper mỏng gọi pattern** | Ghi đè pattern, không copy template chỉ để đổi một dòng |
| functions.php | mỏng (setup, enqueue, block styles, pattern categories) | **có Block Bindings `ipsum/comments-cta`** | Không phá binding; ghi đè pattern dùng binding thì giữ nguyên binding source |
| Bảo trì | v1.0.10, cập nhật 12/03/2025 | **v1.0.0, do core duy trì, cập nhật cùng WP** | Lợi thế bảo trì của Ipsum — ghi vào báo cáo, không dùng làm lý do bỏ qua §5 |

## 4. Target — Cấu trúc WaveTuning phải tạo

```
wp-content/themes/wave-tuning/
  style.css            — Theme Name: Wave Tuning, Template: ipsum, Text Domain: wave-tuning, Version: 0.1.0, Requires at least: 7.2, Requires PHP: 7.4, Update URI: false
  theme.json           — chỉ khai phần ghi đè lên Ipsum; palette khai đủ trong một lần; ghi rõ giữ contentSize 760px hay nhận 600px của Ipsum và lý do
  functions.php        — chỉ load inc/* đã qua §5, không load file đã quyết định BỎ
  inc/
    enqueue.php        — bỏ generate-style, giữ filemtime(), enqueue animations.js (xem §5 C5 về conditional load)
    setup.php          — bỏ add_theme_support('woocommerce'), bỏ register_nav_menus
    block-styles.php
    media.php
    typography.php
    preloader.php      — chỉ mang nếu còn dùng trên Tôi học, ghi bằng chứng dùng
    plugin-notices.php — chỉ mang nếu còn dùng
    page-display-controls.php — bản FSE, không còn filter generate_sidebar_layout
    footer.php         — BẢN MỚI cho FSE, không copy bản GP
    header-actions.php — BẢN MỚI cho FSE, không copy bản GP
    customizer.php     — KHÔNG mang nguyên; thay bằng theme.json / Global Styles, ghi rõ giá trị font nào được giữ
  parts/
    header.html        — ghi đè Ipsum nếu cần; nếu không cần, KHÔNG tạo file rỗng
    footer.html        — ghi đè Ipsum nếu cần; nếu không cần, KHÔNG tạo file rỗng
  templates/
    index.html         — chỉ tạo khi cần ghi đè Ipsum; liệt kê lý do từng template
    page.html / single.html / archive.html / home.html / search.html / 404.html — chỉ tạo khi cần
  patterns/
    <tên>-*.php        — slug wave-tuning/*, chỉ pattern đã qua §5
  styles/
    <variation>.json   — chỉ tạo nếu human chốt cần variation riêng; ghi rõ có tắt variation của Ipsum không và tại sao
  assets/
    js/animations.js   — bản đã adapt, giữ prefers-reduced-motion guard
    js/page-display-controls.js — bản FSE
    css/page-display-controls-editor.css — bản adapt theo JS mới, editor-only
  screenshot.png       — giữ screenshot của WaveTuning, không dùng screenshot của Ipsum hoặc skvn-marine
```

Không tạo file chỉ để "cho đủ cấu trúc". Mỗi file tạo ra phải có lý do trong báo cáo migration.

**Quy tắc đặt tên trong WaveTuning:**
- Theme slug / Text Domain: `wave-tuning` (dạng kỹ thuật của tên đề xuất; đổi theo §0 nếu human đổi tên)
- PHP prefix cho code MỚI của theme này: `wave_tuning_`
- Pattern slug: `wave-tuning/*`
- CSS class `.skvn-*`: **KHÔNG đổi tên hàng loạt.** Plugin `marine-blocks` và CSS hiện tại phụ thuộc vào `.skvn-*`. Nếu muốn đổi, phải grep toàn bộ plugin + theme + content đã lưu để chứng minh không còn chỗ nào dùng class cũ, rồi ghi tension HIGH và chờ human quyết định. Mặc định: giữ nguyên `.skvn-*` cho component đã mang sang, ghi rõ trong báo cáo là "giữ namespace CSS cũ vì lý do tương thích plugin".
- Không rename namespace/plugin `marine-blocks`, không đổi `skvn_marine_` trong code copy nguyên từ skvn-marine trừ khi đã audit xong và ghi rõ trong báo cáo.

## 5. Bộ tiêu chuẩn đánh giá — Giữ / Adapt / Bỏ / Chuyển sang plugin

Áp dụng **đầy đủ 7 tiêu chí C1–C7 trong prompt FrostShell Base §5** cho từng CSS block, JS file, PHP file và pattern. Đọc lại §5 đó, không áp dụng từ trí nhớ. Tóm tắt để đối chiếu nhanh:

| Tiêu chí | Nội dung | Loại trừ? |
|---|---|---|
| C1 | Phụ thuộc GeneratePress (hook/filter/class/`theme_mod`/surface GP) | Có — BỎ hoặc LÀM LẠI, không copy nguyên |
| C2 | Thật sự đang dùng cho pilot Tôi học không (grep usage; B2B/Woo → deferred) | Không |
| C3 | Boundary theme vs plugin ("đổi sang Twenty Twenty-Five thì feature còn cần không?") | Có — CHUYỂN SANG PLUGIN |
| C4 | Đã có sẵn trong **Ipsum** hoặc trùng lặp không (dùng bảng §3 trên, KHÔNG dùng bảng Frost) | Không |
| C5 | Hiệu năng và phạm vi load (conditional load, `filemtime()`, cấm `100vw` + margin `50vw`, cấm `overflow-x` che tràn) | Không |
| C6 | Accessibility, motion và editor safety (`prefers-reduced-motion`, ALT chỉ fill khi empty) | Không |
| C7 | Bảo mật và khả năng bảo trì (sanitize/escape, prefix `wave_tuning_` cho code mới, không `@` suppress errors) | Không |

Một mục chỉ được GIỮ khi qua hết các tiêu chí liên quan; chỉ cần trượt một tiêu chí loại trừ (C1, C3) là phải chuyển sang ADAPT / BỎ / CHUYỂN SANG PLUGIN. Mỗi quyết định BỎ hoặc CHUYỂN SANG PLUGIN phải ghi rõ: file đích (nếu chuyển) hoặc "deferred cho đợt nhân rộng skvn-marine" (nếu bỏ ở pilot nhưng có thể cần sau).

## 6. Deliverables — Chia theo giai đoạn (A: plan trước, B: code sau)

### 6.0. Giai đoạn A — Deliverable là 3 file WAVETUNING-001- (xem §2A.3), không phải theme. Agent giai đoạn A giao xong 3 file đó là DỪNG.

### 6.1. Theme WaveTuning hoạt động được (chỉ giai đoạn B, agent thi công làm theo plan WAVETUNING-001- đã duyệt)

- Thư mục `wp-content/themes/wave-tuning/` theo cấu trúc ở §4, kích hoạt được trên WordPress **7.2** local/staging với parent Ipsum đã cài, không fatal error.
- `style.css` header đúng: `Theme Name: Wave Tuning`, `Template: ipsum`, `Text Domain: wave-tuning`, `Version: 0.1.0`.
- `theme.json` của child chỉ ghi đè, không copy toàn bộ `theme.json` của Ipsum.

### 6.2. Báo cáo migration — Bắt buộc, là deliverable chính

File: `../goals/fse-migration-from-generatepress/files/wave-tuning-migration-report.md`

Mỗi CSS nhóm, JS file, PHP file, pattern phải có một dòng trong bảng sau, không được gộp chung thành "đã mang hết style.css":

| Nguồn | Loại | Quyết định | Lý do (ghi rõ tiêu chí C nào) | Bằng chứng |
|---|---|---|---|---|
| `style.css:959-991 .skvn-full-width-canvas` | CSS | BỎ | C1 — GP canvas, FSE không có | grep `.skvn-full-width-canvas` chỉ có trong GP child |
| `assets/js/animations.js` | JS | GIỮ / ADAPT | C2, C5, C6 — ... | grep `data-skvn-reveal` có trên trang ... |
| `inc/woocommerce.php` | PHP | BỎ (pilot) | C2 — chỉ B2B/Woo | ... |
| `patterns/newsletter-band.php` | Pattern | GIỮ | C2, C4 — ... | ... |

Báo cáo phải có thêm 4 mục:
- **Tổng kết số liệu:** tổng số rule block / file đã xét, số GIỮ, ADAPT, BỎ, CHUYỂN SANG PLUGIN, số dòng CSS/JS đã mang sang vs đã bỏ.
- **Danh sách deferred:** những gì BỎ ở pilot nhưng sẽ cần cho đợt nhân rộng skvn-marine, ghi rõ điều kiện để mang lại sau.
- **Danh sách tension:** tension LOW đã ghi vào `.context/TENSIONS_OPEN.md`, tension HIGH đã dừng và chờ human.
- **Mục tên + đối chiếu Ipsum vs FrostShell:** (a) tên `WaveTuning` ĐÃ CHỐT 09/12/2026, ghi rõ sàng lọc ở §0 (ThunderMax WaveTune là điểm gần, không phải trùng theme WordPress); (b) bảng đối chiếu ngắn child Ipsum này với FrostShell Base v0.1.0 trên cùng bộ tiêu chí (bảo trì parent, content width, font, variation, template/pattern) để human chọn một.

### 6.3. Test checklist — Agent tự check trước khi giao

Ghi trong báo cáo, không chỉ nói miệng "đã test":

- [ ] Kích hoạt WaveTuning trên staging WordPress 7.2, không fatal error, Site Editor mở được (Appearance > Editor).
- [ ] Trang chủ Tôi học render đúng hero, không lọt thỏm (cap 760px cũ đã bỏ), không dải trắng dưới footer.
- [ ] Header/footer ghi đè (nếu có) hiển thị đúng; nếu không ghi đè, header/footer của Ipsum hiển thị đúng.
- [ ] `[data-skvn-reveal]` (nếu giữ animations.js) reveal đúng, và khi bật `prefers-reduced-motion` thì không chạy animation.
- [ ] Page Display Controls (nếu giữ) chỉ hiện cho `page`, preset `skvn_landing_canvas` / `skvn_request_quote_page` hoạt động, không còn chữ "GeneratePress" trong UI.
- [ ] Không còn chuỗi `generate_`, `generate-style`, `theme_mod` của GP trong WaveTuning, trừ khi đã ghi rõ trong báo cáo là cố tình giữ và tại sao.
- [ ] Không còn file test-only (`*-test.php`) trong `patterns/`.
- [ ] Không còn variation của Ipsum hiện song song với variation của child mà không có quyết định ghi trong báo cáo.
- [ ] Block Bindings `ipsum/comments-cta` (nếu pattern dùng tới) vẫn hoạt động sau khi ghi đè pattern.
- [ ] `php -l` qua hết file PHP mới / đã sửa. Agent **output lệnh dưới dạng text để human tự chạy, không tự chạy build/lint qua tool** (theo `AGENTS.md` §3).

## 7. Files allowed / forbidden

### Allowed to change / create

- `wp-content/themes/wave-tuning/**` — thư mục mới, toàn bộ file trong đó
- `../goals/fse-migration-from-generatepress/files/wave-tuning-migration-report.md` — báo cáo migration (giai đoạn B)
- `../goals/fse-migration-from-generatepress/files/WAVETUNING-001-*.md` — 3 file phân tích + plan + checklist giai đoạn A (§2A.3)
- `.context/TENSIONS_OPEN.md` — chỉ khi ghi tension mới, theo format §4 của AGENTS.md
- `.context/modules/THEME_SKVN_MARINE.md` — chỉ khi có decision mới cần ghi, không viết lại toàn bộ file

### Forbidden to change — Không có ngoại lệ

- `wp-content/themes/generatepress/**` — tuyệt đối không touch
- `wp-content/themes/skvn-marine/**` — source, chỉ đọc, không sửa. Mọi thay đổi phải làm trong `wave-tuning/`, không sửa source để "cho tiện".
- `wp-content/themes/frostshell-base/**` — theme song song, chỉ đọc để đối chiếu, không sửa.
- `wp-content/themes/wgt-base/**` — nếu đã có, chỉ đọc, không sửa, không ghi đè.
- `wp-content/plugins/marine-blocks/**` — không sửa trong task này. Nếu phát hiện feature thuộc plugin, ghi vào báo cáo là CHUYỂN SANG PLUGIN, không tự sửa plugin.
- Không rename namespace/prefix của project skvn-marine (`skvn-marine`, `marine-blocks`, `skvn_marine_`, `.skvn-`) trừ khi đã audit xong và human đã quyết định bằng văn bản trong task này.
- Không thêm dependency mới, không thêm build pipeline Tailwind, không cài plugin external vào source repo.
- `.local/ipsum/**` — bản Ipsum để phân tích, chỉ đọc, không sửa.
- Không cập nhật production lên WordPress 7.2 để test theme này; chỉ test trên staging/bản copy.
- **Giai đoạn A: CẤM tạo / sửa file trong `wp-content/themes/wave-tuning/`** — giai đoạn A chỉ viết 3 file `WAVETUNING-001-*`. Agent giai đoạn A vi phạm nếu tự code theme để "cho nhanh".

## 8. Acceptance checklist — Human dùng để nghiệm thu

- [ ] WaveTuning kích hoạt được trên staging WP 7.2, không fatal, Site Editor mở được.
- [ ] Báo cáo migration có đủ từng CSS nhóm / JS file / PHP file / pattern, mỗi dòng có quyết định + tiêu chí C + bằng chứng.
- [ ] Không còn code GP-bound chưa được xử lý (C1) trong theme mới, trừ khi đã ghi rõ.
- [ ] Không còn file test-only, không còn code Woo/B2B trong pilot trừ khi human đã xác nhận mang sang.
- [ ] `theme.json` của child không copy toàn bộ `theme.json` của Ipsum; palette khai đủ trong một lần nếu có ghi đè; quyết định contentSize 760px vs 600px có lý do ghi trong báo cáo.
- [ ] Quyết định về style variation của Ipsum (giữ/tắt) có ghi trong báo cáo.
- [ ] `animations.js` giữ `prefers-reduced-motion` guard; `page-display-controls.js` không còn chữ GeneratePress trong UI.
- [ ] Không dùng `100vw` + margin `50vw`, không dùng `overflow-x` để che tràn, layout width có một owner.
- [ ] PHP sanitize/escape đầy đủ, prefix đúng cho code mới.
- [ ] Files sửa/tạo ≤ 5 file lớn ngoài `style.css` / `theme.json` / báo cáo, hoặc có lý do ghi rõ nếu hơn.
- [ ] `.context/` đã cập nhật nếu có decision mới; tension HIGH đã dừng và chờ human, không tự code tiếp.
- [ ] Báo cáo có mục tên (§0) và bảng đối chiếu Ipsum vs FrostShell Base để human chọn một.

## 9. Tensions / Conflicts đã biết trước — Agent phải xử lý đúng

1. **Tên WaveTuning ĐÃ CHỐT 09/12/2026:** xem §0. Agent không tự đổi tên.
2. **Palette skvn-* vs ws*:** Chưa chốt. Agent không tự chọn. Để tạm `skvn-*`, ghi rõ "chờ quyết định D-palette" trong báo cáo.
3. **Phạm vi pilot:** Chỉ blog Tôi học, hay mang cả B2B/Woo? Mặc định: chỉ blog Tôi học. Nếu human chưa xác nhận mang B2B/Woo, BỎ `woocommerce.php` và pattern `woo-*` / `b2b-*` ở pilot, ghi vào deferred.
4. **Customizer font preset:** `customizer.php` 295 dòng, `theme_mod` sẽ mất khi đổi theme. Agent phải hỏi human giữ giá trị font nào (ví dụ Instrument Serif cho heading?) trước khi đưa vào `theme.json`. Không tự đoán giá trị font. Lưu ý: Ipsum không có Instrument Serif trong 7 family của nó.
5. **Page Display Controls thuộc theme hay plugin:** Ghi tension LOW nếu chưa rõ, tiếp tục theo hướng conservative (giữ UI trong theme vì nó điều khiển visual/layout), báo human review sau.
6. **Giữ `.skvn-*` hay đổi sang `.wave-tuning-*`:** Mặc định giữ `.skvn-*` vì plugin phụ thuộc. Đổi tên hàng loạt là tension HIGH — phải dừng và chờ human.
7. **Content width 600px của Ipsum vs 760px của skvn-marine:** Chưa chốt. Agent không tự chọn im lặng — ghi rõ trong báo cáo đã giữ 760px hay nhận 600px và lý do, hoặc ghi "chờ quyết định" và để tạm 760px.
8. **Ipsum mới ra (v1.0.0, 08/12/2026), chưa có lịch sử vận hành:** Ghi rõ trong báo cáo là rủi ro non trẻ của parent, đối chiếu với FrostShell Base đã có v0.1.0 từ 24/11.

## 10. Agent response routing — Theo AGENTS.md §3

- **Routing mới 09/12/2026 — PLAN_FIRST, ghi đè CODE_NOW ở prompt cũ:** Agent nhận prompt này là agent **giai đoạn A**: đọc context + bộ code §1.6 → phân tích Ipsum vs GeneratePress (§2A) → viết 3 file `WAVETUNING-001-*` → DỪNG chờ human duyệt plan. **KHÔNG code theme ở giai đoạn này.** Chỉ sau khi human duyệt plan, một agent KHÁC (giai đoạn B) mới chuyển sang CODE_NOW và làm theme theo plan đã duyệt.
- Human đã chọn hướng trong prompt này (child theme Ipsum, mang CSS/JS có chọn lọc theo §5) → routing của giai đoạn B là **CODE_NOW**: đọc plan `WAVETUNING-001-*` → làm theme + báo cáo → self-check → báo human chạy build/test.
- Nếu gặp nhiều hướng hợp lệ, boundary theme/plugin chưa rõ, hoặc tension HIGH → chuyển sang **ASK_ARCHITECTURE**: chỉ hỏi / trình bày trade-off kiến trúc và phạm vi, **không sửa file**, chờ human chọn rồi mới chuyển CODE_NOW.
- Nếu human chỉ hỏi giải thích → **EXPLAIN**, không code trừ khi human nói tiếp "làm luôn".

Sau khi làm xong, agent phải output rõ:
- Agent đã làm gì (files đã tạo / sửa)
- Human cần chạy / check gì (lệnh `php -l`, kích hoạt theme trên staging WP 7.2, test checklist ở §6.3)
- Output / evidence nào cần gửi lại (screenshot Site Editor, log lỗi nếu có)
- Agent sẽ tiếp tục phần nào sau khi nhận kết quả

---

*Hết prompt. Agent giai đoạn A bắt đầu từ §1, làm §2A, lưu 3 file `WAVETUNING-001-*`, rồi DỪNG chờ human duyệt plan — không code theme.*

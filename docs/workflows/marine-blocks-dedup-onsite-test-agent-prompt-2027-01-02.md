# Prompt: Kiểm chứng runtime one-owner dedup Marine Blocks Card Grid onsite

Bạn là agent thực hiện kiểm chứng runtime cho Marine Blocks Card Grid. Nhiệm vụ của bạn là **test và thu thập bằng chứng**, không tự ý sửa code, không deploy và không thay đổi nội dung production ngoài phạm vi fixture được cho phép dưới đây.

## 0. Đọc môi trường trước khi làm bất cứ việc gì

1. Đọc toàn bộ file `.local/ENVIRONMENT.md` trong repo/workspace hiện tại (tên đúng chính tả, khớp `AGENTS.md` §11).
2. File đó là nguồn sự thật về môi trường: URL, local/staging/production, đường dẫn repo, cách đăng nhập, quyền truy cập, lệnh build/test, vị trí log và giới hạn thao tác.
3. Không in mật khẩu, token, cookie, khóa SSH hoặc thông tin xác thực vào báo cáo, log, ảnh chụp hay file kết quả. Chỉ ghi tên biến/mục cấu hình đã dùng, không ghi giá trị bí mật.
4. Nếu `.local/ENVIRONMENT.md` không tồn tại, thiếu thông tin bắt buộc, hoặc mâu thuẫn với trạng thái thực tế, dừng phần bị ảnh hưởng và báo `BLOCKED` kèm đúng thông tin còn thiếu. Không đoán URL, tài khoản, đường dẫn hoặc quyền thao tác.
5. Xác định rõ từng môi trường được phép dùng:
   - Production: chỉ đọc, kiểm kê và test trên fixture Draft/Private nếu môi trường cho phép tạo fixture.
   - Staging/local clone: được phép tắt SKVN theme để chạy DEDUP-09.
   - Tuyệt đối không deactivate SKVN theme, không đổi theme, không sửa/xóa nội dung thật và không deploy lên production trong nhiệm vụ này.

## 1. Bối cảnh kỹ thuật cần kiểm chứng

Marine Blocks Card Grid 1.4.1 đã thực hiện one-owner dedup ở source theo hướng:

- Plugin là nguồn duy nhất cho CSS của Card/Card Grid block: padding, background, border, shadow, display/flex, height, position, transition và margin của buttons.
- `card-chrome.css` không còn dependency vào theme handle `skvn-marine-style`; registration phải dùng dependencies rỗng.
- 54 selector block card/card-grid đã bị xóa khỏi theme.
- Pricing parity đã được đưa vào plugin.
- Bốn rule pricing theme-side được thu hẹp bằng `:not(.skvn-card-grid .skvn-card--pricing)` để không can thiệp pricing card thuộc block.
- Pricing card không có Density phải giữ baseline padding thực tế trước dedup là `1.25rem`, không phải `2rem` của theme cũ.

Một lần kiểm tra production ngày 02/01/2027 từng ghi nhận các dấu hiệu build chưa khớp source: Inspector Density thiếu `Default (legacy spacing)`, `card-chrome.css` vẫn tự mô tả là fallback, chưa thấy pricing parity/testimonial rule, theme vẫn còn rule `.skvn-card`/pricing và full-bleed mobile chưa dùng `--skvn-card-padding-mobile`. Đây là **giả thuyết cần kiểm lại**, không phải kết luận mặc định cho lần chạy này. Bạn phải xác minh trạng thái hiện tại bằng bằng chứng mới.

## 2. Cổng nhận diện build — làm trước, dừng nếu không đạt

Trước khi kết luận dedup PASS/FAIL, xác định chính xác build đang chạy ở từng môi trường:

0. **Tiền điều kiện:** artifact cần kiểm phải build từ commit **≥ `637e075`** (gồm dedup + F1–F6; build tương ứng trong repo là commit `97cffcb`). Nếu môi trường chưa nhận artifact mới, dừng và báo `BUILD MISMATCH`, không chạy ma trận mục 5.
1. Ghi WordPress version, Marine Blocks version, SKVN Marine theme version, theme cha nếu có.
2. Ghi commit/build hash/artifact identity nếu môi trường cung cấp được. Không suy ra production đang chạy commit nào chỉ từ số version `1.4.1`.
3. Kiểm tra file production/staging thực tế:
   - `card-chrome.css`: URL, query `ver`, kích thước hoặc hash nếu lấy được, header comment (phải nói "sole style owner", không còn "plugin-only fallback").
   - **Trong plugin `card-chrome.css`:** có block "Card pricing variant (block)" (`:where(.skvn-card-grid) .skvn-card--pricing`), rule compose `.skvn-card--pricing.skvn-motion-ready`, và MQ ≤640 dùng `--skvn-card-padding-mobile` cho full-bleed hay không. **Testimonial KHÔNG thuộc plugin** — không coi thiếu rule testimonial trong `card-chrome.css` là mismatch.
   - **Trong theme `style.css`:** `.skvn-card-grid {` và `.skvn-card {` đã biến mất; các rule `--testimonial`, `__author/__avatar/__quote`, `skvn-pricing__*`, `.is-style-skvn-card`, `__mark` **phải còn**; 4 rule `.skvn-card--pricing` phải có `:not(.skvn-card-grid .skvn-card--pricing)`.
   - Theme `style.css` còn selector block card/card-grid trùng lặp nào thì liệt kê.
   - PHP registration của `skvn-marine-card-chrome`: dependencies có rỗng hay không. Chỉ đọc code, không sửa.
   - Editor bundle có chuỗi `Default (legacy spacing)` hay không.
4. Nếu artifact onsite không chứa các dấu hiệu của bản dedup/F1–F6, báo rõ `BUILD MISMATCH` và phân biệt:
   - Lỗi do deploy/artifact chưa đúng.
   - Lỗi runtime của chính bản dedup.
   Không ghi DEDUP PASS/FAIL cho source nếu môi trường đang chạy artifact khác.

## 3. Chuẩn bị fixture

Tạo hoặc dùng fixture có sẵn theo hướng dẫn trong `.local/ENVIRONMENT.md`. Nếu được phép tạo mới trên production, chỉ tạo trang Draft/Private, không đưa vào menu, không publish, đặt tên rõ là fixture kiểm thử và ghi lại ID/URL để dọn sau khi có xác nhận.

Fixture tối thiểu gồm:

1. Grid mặc định: card thường, featured, pricing, process-step.
2. Grid editorial: auto-index bật, surface Light và Dark, equal-heights, CTA/buttons ở cuối card.
3. Grid 2, 3, 4 và 5 cột; tablet/mobile columns khác nhau.
4. Card ảnh full-bleed và inset, dùng ảnh thật trong fixture để kiểm tra tràn mép.
5. Testimonial, why-grid và Group `is-style-skvn-card`.
6. Pricing theme-side dùng `skvn-pricing__*` nằm ngoài `.skvn-card-grid`.
7. Grid cũ không có Density.
8. Nội dung legacy namespace `skvn-marine/*` nếu môi trường còn fixture hoặc nội dung mẫu an toàn.
9. Pricing card có entrance Fade-up, một grid không bật hover và một grid bật Lift + border để kiểm tra HOV-11 nếu nằm trong phạm vi runbook hiện tại.

Không đặt markup pricing theme-side vào trong `.skvn-card-grid` để “test cho tiện”, trừ khi đó là một case riêng được ghi rõ là kiểm tra rủi ro F5 trên staging/local.

## 4. Thu baseline và bằng chứng

Với mỗi môi trường và mỗi trạng thái theme bật/tắt, thu cùng một bộ bằng chứng:

- URL, thời gian kiểm tra, viewport, trạng thái đăng nhập/ẩn danh.
- Ảnh chụp frontend và editor.
- Network: `card-chrome.css` có load không, URL/query version, thứ tự so với theme `style.css`, trạng thái HTTP.
- Console: lỗi/cảnh báo liên quan Marine Blocks/Card Grid; không kết luận console PASS nếu không truy cập được console.
- Computed style của grid/card và phần tử liên quan.

Thu computed style bằng DevTools hoặc script tương đương. Tối thiểu gồm:

```js
[...document.querySelectorAll('.skvn-card-grid, .skvn-card')].map(el => {
  const s = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return {
    className: el.className,
    display: s.display,
    flexDirection: s.flexDirection,
    gridTemplateColumns: s.gridTemplateColumns,
    gap: s.gap,
    padding: s.padding,
    background: s.background,
    border: s.border,
    borderRadius: s.borderRadius,
    boxShadow: s.boxShadow,
    width: r.width,
    height: r.height,
    transform: s.transform,
    transition: s.transition
  };
});
```

Kiểm tra ở desktop, 1024px, 640px và khoảng 390px. Với hover, ghi computed style trước và khi hover, gồm `transform`, `border-color`, `box-shadow` và `transition`. Với pricing, ghi thêm vị trí buttons so với đáy card và padding thực tế.

**Baseline — cách lấy, không tự bịa:**
- (a) Nếu có local/staging: deploy build commit `3cfa168` (trước dedup) với theme active, chụp computed fixture theo script trên, lưu thành baseline; sau đó deploy build ≥ `637e075` và chụp lại cùng fixture để diff.
- (b) Nếu không có (a), so với bảng giá trị kỳ vọng của block-owned property (theme active, viewport ≥ 1024px, không density/surface):

| Element | Property | Kỳ vọng |
|---|---|---|
| `.skvn-card` | padding / border / border-radius | `20px` (1.25rem) / `1px solid rgba(51, 65, 85, 0.14)` / `var(--skvn-radius-card)` |
| `.skvn-card` | box-shadow | `var(--skvn-shadow-card)` (theme active có giá trị; theme inactive → fallback `0 10px 30px rgba(8, 47, 73, 0.1)`) |
| `.skvn-card--pricing` | padding / display / flex-direction / position | `20px` / `flex` / `column` / `relative` (featured bật → padding vẫn 20px, chỉ đổi background) |
| `.skvn-card--pricing .wp-block-buttons` | margin-top | `auto` |
| `.skvn-card--pricing` | transition (reduce motion off) | chứa `box-shadow 0.2s`; card có entrance fade-up → chứa cả `opacity 0.45s, transform 0.45s` |
| `.skvn-card-grid` | display / gap / grid-template-columns | `grid` / `24px` / theo `--N` |
| `.skvn-card-grid--density-compact .skvn-card` | padding desktop / mobile ≤640 | `16px` / `14px` (comfortable 24/18, spacious 32/20) |
| `.skvn-card--image-full-bleed > .wp-block-image:first-child` | margin-inline | `calc(padding card * -1)` theo density và viewport |
| Grid `--hover-lift-border .skvn-card:hover` | transform | `translateY(-6px)` |

Ghi rõ trong báo cáo đã dùng (a) hay (b).

## 5. Ma trận kiểm thử bắt buộc

### Smoke

- `/`, `/wp-login.php`, wp-admin và editor fixture mở được.
- Không có critical error hoặc block recovery error.
- Kiểm tra log theo đường dẫn trong `.local/ENVIRONMENT.md`; chỉ đọc phần tail cần thiết, không tải toàn bộ log lớn và không đưa dữ liệu nhạy cảm vào báo cáo.
- Ghi riêng nếu `debug.log` còn truy cập công khai. Đây là lỗi vận hành, không tự sửa trong nhiệm vụ test này.

### DEDUP-01/03 — Fixture grid và pricing

- Default, featured, pricing, process-step, editorial, full-bleed, inset, surface Light/Dark, equal-heights và 2/3/4/5 cột hiển thị đúng.
- Pricing padding không có Density bằng `1.25rem`.
- Pricing vẫn flex, hover shadow đúng và buttons nằm đáy.
- So computed diff với baseline; không kết luận chỉ bằng ảnh chụp.

### DEDUP-02 — Editor ≡ frontend

- Mở cùng fixture trong editor và frontend.
- So số cột, gap, padding, surface, border, shadow, equal-heights và hover bằng computed style trong editor canvas iframe và frontend.
- Placeholder ảnh/nút chỉ xuất hiện trong editor không tính là FAIL. Khác padding, số cột, surface, border/shadow hoặc hover là FAIL.

### DEDUP-04/05/06 — Nội dung theme-side và legacy

- Testimonial, pricing theme-side `skvn-pricing__*` ngoài grid và Group `is-style-skvn-card` không đổi ngoài dự kiến.
- Kiểm kê trang/pattern onsite đang dùng Card Grid, pricing, testimonial, why-grid và Group card.
- Kiểm tra có markup pricing theme-side nằm trong `.skvn-card-grid` hay không. Nếu có, ghi vị trí và đánh dấu rủi ro F5; không tự sửa nội dung.
- Nếu có nội dung legacy namespace, kiểm tra render và editor không báo block lỗi.

### DEDUP-07 — Responsive

- Why-grid: 2 cột ở 1024px, 1 cột ở 640px, trừ khi fixture/runbook hiện tại quy định khác và bạn trích rõ quy định đó.
- Grid chính đúng tablet/mobile columns đã cấu hình.
- Ảnh full-bleed không tràn mép card ở mobile; kiểm tra negative margin khớp padding mobile theo Density.

### DEDUP-09 — Tắt SKVN theme

Chỉ chạy trên staging/local clone:

1. Chụp baseline fixture khi SKVN theme đang bật.
2. Kích hoạt một theme mặc định, xóa cache theo quy trình trong `.local/ENVIRONMENT.md`.
3. Tải lại fixture và editor.
4. Xác nhận `card-chrome.css` vẫn load.
5. So computed diff của các thuộc tính block sở hữu.

PASS khi grid/card/pricing/editorial/full-bleed/inset/surface/equal-heights/hover vẫn đúng. Typography, token màu hoặc khoảng cách toàn trang do theme cung cấp có thể thay đổi; padding, layout, border, shadow, flex, height, transition và buttons của block không được thay đổi ngoài dự kiến.

Nếu không có staging/local clone, ghi `BLOCKED — chưa có môi trường được phép tắt theme`. Không thay thế bằng việc tắt theme trên production.

### Density và Inspector liên quan dedup

- Density có đủ `Default (legacy spacing)`, Compact, Comfortable, Spacious.
- Chọn Default gỡ Density và mở lại Inset.
- Grid cũ không có Density không bị ép chọn khi mở Inspector.
- Padding desktop/mobile đúng 16/24/32px và 14/18/20px theo Compact/Comfortable/Spacious.
- Chỉ thay đổi các giá trị này trên fixture, không thay đổi nội dung production thật.

### Auto-index, hover và entrance nếu fixture bao phủ

- Auto-index chỉ đánh số editorial card con trực tiếp; card trong Group không chiếm số và Inspector warning hiển thị đúng.
- Editorial card preset Index style "Inline with eyebrow" **nằm trong Group** + grid bật auto-index: không có khe trống trước eyebrow, marker rỗng không hiện (IDX-10).
- Grid Lift + border nâng card khoảng `-6px`, đổi border/shadow và khóa Hover lift của card trong Inspector.
- Pricing + Fade-up không hiện tức thì; entrance khoảng 450ms và hover shadow chuyển mượt.
- Reduced motion không chạy animation/transform ngoài quy định.

## 6. Quy tắc kết luận

Dùng đúng bốn trạng thái:

- `PASS`: có bằng chứng runtime trực tiếp đạt tiêu chí.
- `FAIL`: có bằng chứng runtime trực tiếp không đạt tiêu chí.
- `BLOCKED`: thiếu môi trường, quyền, fixture hoặc công cụ để kiểm chứng.
- `BUILD MISMATCH`: artifact onsite không phải build cần kiểm chứng.

Không ghi PASS khi:

- Chỉ đọc source mà chưa chạy runtime.
- Chỉ nhìn ảnh mà không có computed diff cho thuộc tính cần so.
- Fixture không tồn tại trên trang được kiểm tra.
- Không truy cập được Network/console/computed style.
- Chưa tắt theme trên staging/local đối với DEDUP-09.
- Production đang chạy artifact khác với source/build được giao kiểm chứng.

## 7. Đầu ra bắt buộc

Tạo báo cáo Markdown theo vị trí quy định trong `.local/ENVIRONMENT.md`. Nếu file môi trường không quy định vị trí, tạo `dedup-onsite-test-report.md` trong thư mục làm việc hiện tại và báo đường dẫn.

Báo cáo gồm:

1. Tóm tắt verdict: build có khớp không, mục nào PASS/FAIL/BLOCKED/BUILD MISMATCH.
2. Môi trường đã dùng, không chứa bí mật.
3. Bằng chứng nhận diện build/artifact.
4. Bảng kết quả từng mục: `ID | Môi trường | Fixture/URL | Baseline | Kết quả thực tế | Computed diff/bằng chứng | PASS/FAIL/BLOCKED`.
5. Danh sách lỗi theo mức độ, kèm selector/property/viewport/trạng thái theme gây lỗi.
6. Các mục chưa kiểm được và điều kiện cần để kiểm tiếp.
7. Fixture đã tạo, ID/URL, trạng thái Draft/Private và đề xuất dọn dẹp. Không tự xóa fixture production nếu chưa được xác nhận.
8. Xác nhận rõ những gì đã thay đổi trong quá trình test. Nếu không thay đổi gì ngoài fixture, ghi rõ.

Cuối cùng, trả lời ngắn gọn trong chat: verdict, ba bằng chứng quan trọng nhất, các FAIL/BLOCKED còn lại và đường dẫn báo cáo. Không dán toàn bộ log hoặc bí mật vào chat.

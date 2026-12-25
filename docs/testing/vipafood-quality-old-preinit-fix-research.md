# Research cách sửa: Step Slider hiện toàn bộ slide lúc chưa load — https://vipafood.com/quality-old/

Ngày đo: 2026-12-01. Phạm vi: **chỉ báo cáo + research cách sửa, có dẫn chứng. Không sửa source, không commit, không build, không deploy.**
Trang: `https://vipafood.com/quality-old/` (post 727). Slider: `skvn-marine/step-slider`, 4 slide, `data-height-mode="viewport"`, `data-text-animation="rise"`, `data-fill-preset="process-strip"`, `data-loop="1"`, `data-dwell="8"`.
Báo cáo bạn đã có về overlay slide 1 là file riêng: `~/workspace/your_files/vipafood-quality-old-slide1-overlay-research.md` — báo cáo này chỉ xử lý trạng thái chưa load.

Nhãn bằng chứng: **[OBSERVED]** = đọc được trực tiếp từ file/trình duyệt; **[TÍNH TOÁN]** = suy ra bằng phép tính từ giá trị đã đọc; **[INFERRED]** = phù hợp với quan sát, chưa đo trực tiếp; **[PROPOSED]** = đề xuất chưa test; **[UNKNOWN]** = chưa đo được, ghi rõ cách đo.

## 0. Kết luận trước

Trạng thái xếp chồng lúc chưa load là **thiết kế fallback có chủ ý, không phải lỗi HTML** — prototype đã ghi rõ "không JS / Swiper tải lỗi thì các slide hiển thị xếp chồng, đọc được toàn bộ nội dung", và CSS live thực thi đúng ý đó. Vì vậy cách sửa không phải là "xóa fallback", mà là **thu hẹp fallback trong cửa sổ chờ init**: trước init chỉ hiện slide 1 làm hero tĩnh, các slide sau giấu bằng `visibility:hidden` + cao 0 (không dùng `display:none`), và **bắt buộc** có fallback quá hạn trả lại dạng xếp chồng nếu JS fail — nếu không, một lỗi JS lặng sẽ biến trang thành chỉ còn 1 slide.

**Quy ước tên setting trong báo cáo này [bổ sung 01/12 08:37 theo yêu cầu user]:** tên setting và tên biến trong báo cáo ghi theo nhãn UI trong ảnh chụp và chuỗi đọc được trong HTML/CSS live; tên attribute/control thật trong source có thể khác. Agent **phải research setting trong source** (tên attribute trong `block.json`, control trong `edit.tsx`, chỗ PHP render in biến inline, hành vi nút Reset) trước khi sửa, và không tìm code theo tên trong báo cáo này. Mọi chỗ trong báo cáo viết tên setting đều đọc theo quy ước này.

## 1. Vấn đề [OBSERVED]

Ảnh user gửi 01/12 06:50 (Firefox, đã đăng nhập, thanh trạng thái "Read vipafood.com"): slide 1 "Raw Material" rồi ngay dưới là slide 2 "Processing", mỗi slide cao một viewport, tab/mũi tên chưa hiện. Lần đo trình duyệt cloud 30/11 12:08–12:11 (desktop 1919×998) đã thấy slider init xong và có tab 01–04, nên nhiều khả năng trạng thái xếp chồng chỉ là thoáng qua trong lúc tải **[INFERRED, cần user xác nhận ở §7]**.

## 2. Vì sao nó xảy ra — bằng chứng từng lớp

### 2.1 HTML live: cả 4 slide đều có trong DOM, không có class `.is-ready` [OBSERVED]

Tải trực tiếp 01/12 08:11, HTTP 200, 85.041 byte, SHA-256 `d05de7a5fd2e035f892122d34317b44fc61c4f396691c2ae8db047dbc734438c` (bản lưu: `~/workspace/your_files/vipafood-quality-old-evidence/page-2026-12-01.html`):

```html
<div style="--skvn-step-slider-progress-color:#7ec8e3;--skvn-step-slider-tab-height:105px"
class="skvn-step-slider is-text-contained alignfull wp-block-skvn-marine-step-slider"
data-autoplay="1" data-pause-hover="1" data-dwell="8" data-loop="1"
data-height-mode="viewport" data-text-animation="rise" data-fill-preset="process-strip">
```

Chuỗi `is-ready` xuất hiện **0 lần** trong HTML — class này chỉ được JS gắn sau init, không có sẵn từ server. Đây là điểm mấu chốt của mọi phương án sửa: CSS pre-init và CSS post-init phân biệt nhau bằng đúng một class này.

### 2.2 CSS live: rule pre-init xếp chồng là có chủ ý [OBSERVED]

File: `https://vipafood.com/wp-content/plugins/skvn-marine-blocks/build/style-frontend.ts.css?ver=1796006610`, 16.237 byte, SHA-256 `da826352608a006c177b786d01a933a9b5f52cb3b803f3124c57a198f29703f3` (bản lưu: `~/workspace/your_files/vipafood-quality-old-evidence/style-frontend.ts.css`). Toàn bộ rule `:not(.is-ready)`, nguyên văn:

```css
.skvn-step-slider:not(.skvn-step-slider--height-content):not(.is-ready).swiper,
.skvn-step-slider:not(.skvn-step-slider--height-content):not(.is-ready).swiper-slide{min-height:100svh}
.skvn-step-slider:not(.is-ready).swiper{height:auto;overflow:visible}
.skvn-step-slider:not(.is-ready).swiper-wrapper{display:block;height:auto;transform:none}
.skvn-step-slider:not(.is-ready).swiper-slide{height:auto;opacity:1;position:static;visibility:visible;width:100%}
.skvn-step-slider:not(.is-ready).skvn-step-slider__arrow,
.skvn-step-slider:not(.is-ready).skvn-step-slider__tabs{display:none}
```

Đọc từng dòng: wrapper từ `flex` (Swiper) trở về `display:block`; slide từ `absolute/transform` trở về `position:static`, hiện rõ (`opacity:1`, `visibility:visible`), rộng 100%, cao tối thiểu 100svh; tab/mũi tên ẩn. Kết quả tất yếu là 4 slide xếp chồng, mỗi slide một màn hình — đúng ảnh user gửi. Ngược lại, khi có `.is-ready`, slider bị khóa `height/max-height: calc(100svh - var(--skvn-step-slider-offset, 0px))` và `.swiper{overflow:hidden}`.

### 2.3 JS live: `.is-ready` được gắn ở cuối init, trong `try/catch` rỗng [OBSERVED]

File: `https://vipafood.com/wp-content/plugins/skvn-marine-blocks/build/frontend.ts.js?ver=5f6467825180760f13cc`, 91.285 byte, SHA-256 `13b38124bb44676f8f62bc773dae2bce32818abe5e3b1e469e5186963a995619` (bản lưu: `~/workspace/your_files/vipafood-quality-old-evidence/frontend.ts.js`). Thẻ script trong HTML, nguyên văn:

```html
<script id="skvn-marine-step-slider-view-js" src="https://vipafood.com/wp-content/plugins/skvn-marine-blocks/build/frontend.ts.js?ver=5f6467825180760f13cc">
```

Không `defer`, không `async`, không wrapper `DOMContentLoaded` (chuỗi `DOMContentLoaded` xuất hiện **0 lần** trong file) — code chạy ngay khi parser tới footer (dòng 552/591 của HTML), gồm: `document.querySelectorAll(".skvn-step-slider").forEach(...)`, tạo Swiper, đo `--skvn-step-slider-offset`, bind tab/autoplay, rồi mới gắn class. Đoạn cuối init, nguyên văn (đã rút gọn khoảng trắng):

```js
//... bind pointerenter/pointerleave, visibilitychange, IntersectionObserver, focusin/click...
e.classList.add("is-ready")
}catch{}}
```

Hệ quả 1: cửa sổ "chưa load" = từ first paint tới lúc file JS 91KB (đứng sau jQuery, WooCommerce, Shield trong footer) tải xong + Swiper khởi tạo xong. Ảnh càng nặng không làm chậm init (ảnh không chặn script), nhưng mọi script chặn render đứng trước nó đều làm chậm.

Hệ quả 2: `catch` rỗng nuốt mọi lỗi. Nếu init throw trước dòng gắn class thì `.is-ready` không bao giờ xuất hiện và console không có dấu vết từ chính block này **[INFERRED từ `catch{}`]** — trạng thái xếp chồng khi đó là vĩnh viễn, không phải thoáng qua. Phân biệt hai trường hợp này trước khi sửa (§7).

Tham số Swiper của slider này, nguyên văn từ bundle:

```js
new Z(t, { modules:[...], effect:"fade", fadeEffect:{crossFade:!0}, speed:800,
loop:d, allowTouchMove:!1, simulateTouch:!1, autoHeight:!1,
keyboard:{enabled:!0, onlyInViewport:!0},
navigation:{prevEl:s, nextEl:i},
autoplay:{delay:8000, disableOnInteraction:!1, pauseOnMouseEnter:!1,
waitForTransition:!0, stopOnLastSlide:!d}})
```

Với `data-loop="1"` và 4 tab thì `loop:d` là `true` — Swiper nhân bản slide để loop. `autoHeight:!1` (tắt) và `data-height-mode="viewport"` (không phải `height-content`) — chiều cao slider do CSS quyết, không do JS đo chiều cao slide (xem §4.1, điểm này quyết định vì sao giấu bằng cao 0 là an toàn).

### 2.4 Preloader không che chắc được cửa sổ này [OBSERVED]

Phần tử `#skvn-preloader` có trong HTML (1 lần). Logic ẩn trong script inline `#skvn-preloader-js`, nguyên văn (trích):

```js
if ( isSplash) {
try { sessionStorage.setItem( 'skvnSplashSeen', '1');} catch ( e) {}
setTimeout( hide, Math.max( minDisplay, 1000));
window.addEventListener( 'load', function () { setTimeout( hide, Math.max( 0, minDisplay));});
setTimeout( hide, 4000); // safety.
return;
}
```

Preloader ẩn theo timer riêng (tối thiểu 1s, tối đa 4s, hoặc theo `window load`), **độc lập với `.is-ready`** — nó không đợi slider init. Trong ảnh user gửi, preloader đã biến mất trong khi slider vẫn xếp chồng **[OBSERVED từ ảnh]**. **[INFERRED]** Vì vậy preloader không phải là cơ chế che trạng thái pre-init, và không nên dựa vào nó để sửa vấn đề này.

### 2.5 Ý đồ thiết kế: fallback xếp chồng là quyết định đã ghi, không phải tác dụng phụ [OBSERVED]

File prototype `~/workspace/user/files/step-slider-prototype.html` (25.970 byte, Swiper 11.2.10 + Tailwind CDN, 4 slide SKVN), nguyên văn các dòng liên quan:

> "Không JS / Swiper tải lỗi => các slide hiển thị xếp chồng, đọc được toàn bộ nội dung."

```css
/* ---------- fallback: chưa init (no-JS hoặc CDN lỗi) => xếp chồng đọc được ---------- */
```

> "Tắt JavaScript (hoặc chặn CDN) để xem bản fallback: toàn bộ nội dung hiển thị dạng section xếp chồng, đọc được."

```css
/* Swiper tải lỗi => giữ nguyên fallback xếp chồng, KHÔNG console error */
```

```js
} catch (err) { return false;} /* lỗi init => fallback, silent */
```

Chuỗi `fallback` xuất hiện 8 lần, `xếp chồng` 4 lần, `no-js` 2 lần trong file prototype. Kết luận: trạng thái user thấy là hành vi đã được thiết kế và ghi lại từ prototype 19/11, rồi mang nguyên vào CSS live. Bất kỳ cách sửa nào xóa hẳn fallback đều đi ngược quyết định này — đó là lý do phương án A dưới đây giữ fallback dưới dạng quá hạn, thay vì xóa nó.

## 3. Ràng buộc khi sửa (đọc từ bằng chứng, không phải ý kiến)

1. **Fallback là yêu cầu, không phải rác.** No-JS / Swiper lỗi / JS fail đều phải còn đọc được nội dung (§2.5). Cách sửa phải giữ được điều này ở một dạng nào đó.
2. **Không có cơ chế đo lại sau init.** Trong vùng init của bundle: tham số `observer`/`observeParents` **không** xuất hiện, và **0** lần gọi `.update()` sau khi gắn `.is-ready`. **[OBSERVED]** Nghĩa là: Swiper đo kích thước **một lần duy nhất, trước khi `.is-ready` được gắn**, trong cùng một block đồng bộ; sau đó không có gì đo lại. Mọi cách giấu slide phải đúng ngay tại thời điểm đo đó, không thể trông chờ "hiện ra rồi Swiper tự đo lại".
3. **Chiều cao không do JS đo (với slider này).** `autoHeight:!1`, `data-height-mode="viewport"`, và hàm đo chiều cao `g()` trong bundle return ngay khi không phải `height-content`. **[OBSERVED]** Chiều cao slider hoàn toàn do CSS (`100svh`, rồi `calc(100svh - offset)` khi ready).
4. **Hiệu ứng là fade, không phải trượt.** `effect:"fade"`, `crossFade:!0`. Các slide xếp đè lên nhau theo opacity khi chạy; điều này làm cho việc giấu slide bằng chiều cao an toàn hơn (xem §4.1), nhưng cũng làm cho lỗi đo chiều rộng (nếu có) khó thấy ngay bằng mắt.
5. **Loop đang bật.** `loop:d` = true với 4 slide. Swiper nhân bản slide khi init. Rule giấu dùng `:first-child` tính theo thứ tự DOM, mà loop chèn clone vào đầu/cuối wrapper — cần kiểm chứng clone sau init (§6, mục 5).
6. **Không sửa file build live bằng tay.** `style-frontend.ts.css` và `frontend.ts.js` là file build; sửa tay sẽ mất khi build lại. Mọi thay đổi CSS/JS phải vào source thật của plugin rồi build lại bằng pipeline chuẩn. Repo local `skvn-marine` 1.3.7 **không chứa** code step-slider mới (grep toàn `~/workspace`: 0 file source chứa `skvn-step-overlay` / `process-strip` / `content--surface`) — agent phải xác nhận đúng source đang build ra 2 file live trên trước khi sửa.

## 4. Các phương án sửa

### 4.1 Phương án A — Chỉ hiện slide 1 trước init [KHUYẾN NGHỊ]

**Mô tả [PROPOSED, chưa test].** Thêm rule vào source CSS của plugin, chỉ áp dụng khi chưa `.is-ready`:

```css
/* Pre-init: chỉ hiện slide đầu làm hero tĩnh, các slide sau không chiếm chỗ. */
.skvn-step-slider:not(.is-ready).swiper-slide:not(:first-child){
visibility:hidden;
height:0;
min-height:0;
overflow:hidden;
}
```

Khi `.is-ready` được gắn, selector `:not(.is-ready)` hết hiệu lực và Swiper tiếp quản toàn bộ — không xung đột với inline style của Swiper. Giữ nguyên `min-height:100svh` cho slide đầu để không nhảy layout khi init xong.

**Bằng chứng ủng hộ:**

- (a) Rule hiện tại đã dùng đúng cơ chế gate `:not(.is-ready)` (§2.2), nên rule mới cùng cơ chế sẽ tự tắt đúng lúc, không cần JS can thiệp.
- (b) Vì sao **không dùng `display:none`**: Swiper đo kích thước container và slide lúc khởi tạo; phần tử `display:none` có kích thước tính toán bằng 0. Nguồn ngoài: "A carousel in a tab, accordion or off-canvas panel initialises while the panel is `display: none`. Width reads as zero, and the maths is wrong from the first frame"; "The slider's container is hidden (e.g., `display: none`...) when Swiper initializes... Swiper can't measure a container with `0px` dimensions"; "When a modal is hidden via CSS properties like `display: none`, the DOM elements exist but have zero computed dimensions. SwiperJS attempts to initialize based on these zero values, resulting in broken slides". Lưu ý trung thực: các nguồn này nói về **container** bị ẩn, còn ở đây container vẫn hiện — rủi ro với slide riêng lẻ hẹp hơn, nhưng vẫn có thật ở lưới kích thước slide.
- (c) Vì sao `visibility:hidden` + cao 0 **tránh được rủi ro đó trong trường hợp cụ thể này**: slide vẫn giữ chiều rộng bằng container (đo được), chỉ chiều cao về 0; mà chiều cao ở slider này không do JS đo (§3 mục 3: `autoHeight:!1`, `height-content` false, `g()` return sớm). Và vì không có `.update()` hay observer nào đo lại sau init (§3 mục 2), nên phép đo tại thời điểm init phải đúng ngay từ đầu — kỹ thuật này thỏa điều đó, còn `display:none` thì không.
- (d) Fallback có chủ ý được giữ lại dưới dạng quá hạn (xem dưới) — phù hợp quyết định thiết kế §2.5.

**Bằng chứng chống / rủi ro [INFERRED, cần kiểm chứng ở §6]:**

- (i) Loop clone: `loop` = true nên Swiper chèn slide nhân bản vào đầu/cuối wrapper trong lúc init; `:first-child` tính theo DOM, không tính theo "slide gốc số 1". Sau khi `.is-ready` gắn thì rule hết hiệu lực nên clone không bị giấu vĩnh viễn, nhưng cần kiểm chứng trực quan rằng slide nhân bản hiển thị đúng sau init.
- (ii) Nếu JS fail hoàn toàn, người xem chỉ thấy slide 1 — tệ hơn trạng thái hiện tại (đọc được cả 4). Đây là lý do fallback quá hạn dưới đây là **bắt buộc**, không phải tùy chọn.

**Fallback quá hạn [PROPOSED, bắt buộc kèm theo A].** Một đoạn inline script nhỏ (hoặc timeout trong chính bundle): nếu sau ~5s vẫn chưa `.is-ready` thì gắn class `.is-failed` lên slider, kèm rule:

```css
.skvn-step-slider.is-failed.swiper-slide{visibility:visible;height:auto;min-height:100svh}
```

và `<noscript>` để khi tắt JS vẫn hiện đủ 4 slide như hôm nay. Ngưỡng 5s là đề xuất, chưa đo — chọn sao cho dài hơn thời gian init chậm nhất quan sát được, ngắn hơn thời gian người đọc bỏ đi.

#### 4.1.1 Tab bước ở dưới có nên render trước init? — Không [khuyến nghị, bổ sung 01/12 08:15]

Câu hỏi của user. Trả lời ngắn: **không — giữ nguyên `display:none` cho tab và mũi tên trước init**, như rule hiện tại. Phương án A không đổi gì ở tab.

**Bằng chứng [OBSERVED, HTML live tải 01/12 08:11]:** tab là `<button>` thật, không phải nhãn tĩnh — 4 button `.skvn-step-slider__tab` với `data-skvn-step-index="0..3"`, tab 0 có sẵn `aria-current="true"`, mỗi tab có span progress (CSS `width:0`), số và nhãn. Mũi tên prev/next cũng là button (`data-skvn-step-dir`); nút Play có sẵn `hidden` trong HTML. Container tab có `tabindex="0"`, `aria-label="Steps"`.

**Bằng chứng [OBSERVED, `frontend.ts.js`]:** click tab chỉ có tác dụng sau init — handler `e.addEventListener("click",()=>{...h.slideTo(t)})` được gắn trong hàm init, sau `new Swiper`; trạng thái active và độ rộng progress chỉ đổi qua `h.on("slideChange",v)` và sự kiện `autoplayTimeLeft`. Trước init không có Swiper instance, không có handler — bấm tab không làm gì.

**Vì sao không render:** tab hiện trước init là control chết — nhìn thì bấm được (`cursor:pointer`, focus outline, tab được bằng bàn phím), bấm thì không chạy; thanh progress đứng yên 0% trong khi autoplay chưa chạy; với người dùng bàn phím/trình đọc màn hình, đó là 4 button được công bố là hoạt động nhưng không hoạt động. Tiền lệ ngay trong cùng markup: nút Play đã `hidden` sẵn vì nó phụ thuộc JS; tab theo cùng quy tắc là nhất quán. Cả `@media print` cũng ẩn tab/mũi tên/play — chúng được coi là chrome tương tác, không phải nội dung; nội dung (slide) mới là thứ phải sống được khi không có JS.

**Điểm duy nhất ủng hộ việc hiện tab sớm là tránh nhảy layout 105px khi tab xuất hiện ở init — nhưng lợi ích này nhỏ hơn vẻ ngoài:** tab là `flex:0 0 auto`, cao `var(--skvn-step-slider-tab-height,54px)` = 105px (giá trị inline trên slider), nằm trong cột flex của slider; khi init, chiều cao slider bị khóa `calc(100svh - offset)` nên cú nhảy được hấp thụ bên trong slider (vùng ảnh co lại), nội dung dưới trang không bị đẩy — và cú nhảy này đã tồn tại hôm nay, phương án A không làm nó tệ hơn. Hơn nữa hiện tab sớm cũng không xóa được cú nhảy: pre-init swiper đang `min-height:100svh`; muốn hết nhảy phải đồng thời đổi chiều cao pre-init của swiper theo offset — mà offset chỉ JS mới đo được. Nên lợi ích của việc hiện tab sớm chỉ là một phần của cú nhảy, đổi lại là control chết.

**Phương án trung gian nếu vẫn muốn hết nhảy 105px mà không chấp nhận control chết [PROPOSED, chưa test]:** khung chờ skeleton — giữ `display:none` cho các button tab, nhưng hiện một thanh placeholder cao đúng 105px, nền `#0b1219` (màu tab của preset `process-strip`), không có button, không focus được (`aria-hidden="true"`). Khi `.is-ready` gắn, placeholder biến mất và tab thật hiện. Cần kiểm chứng: placeholder nằm ngoài `.swiper`, trong cột flex, nên không ảnh hưởng phép đo Swiper; và nó phải ẩn cùng fallback quá hạn nếu JS fail (không được để lại một thanh trống vĩnh viễn).

#### 4.1.2 Skeleton đi theo setting STEP TAB HEIGHT — làm được, bằng biến CSS sẵn có [bổ sung 01/12 08:26]

Câu hỏi của user: khung chờ skeleton có đi theo setting của step slider được không? Trả lời: **có khả năng làm được bằng biến CSS, không cần hardcode 105px, không cần JS — nhưng báo cáo này KHÔNG khẳng định tên setting hay mapping setting→biến. Agent phải research setting trong source trước khi làm (xem Quy ước ở §0).**

**Bằng chứng [OBSERVED]:**

- Ảnh panel user gửi 01/12 08:26: setting **STEP TAB HEIGHT = 105**, nút **Reset**, ghi chú "Height of each bottom step tab, in pixels. Default 54 matches the design."
- HTML live 01/12: slider mang inline `--skvn-step-slider-tab-height:105px`. Giá trị 105 này khớp giá trị 105 trong panel — đây chỉ là trùng khớp quan sát được, **chưa phải bằng chứng về mapping trong source**. Agent phải research trong source (tên attribute thật trong `block.json`, control nào trong `edit.tsx`, chỗ nào trong PHP render in biến inline) trước khi kết luận control trong panel là nguồn của biến này.
- CSS live: `.skvn-step-slider` khai báo mặc định `--skvn-step-slider-tab-height:54px`, và tab dùng `height:var(--skvn-step-slider-tab-height,54px)` (biến này xuất hiện 3 lần: chiều cao tab, chiều cao tối thiểu tab, vị trí mũi tên). Số 54 ở cả ba tầng — khai báo mặc định trong CSS, fallback của `var()`, và ghi chú "Default 54" trong panel — khớp nhau. Hành vi nút **Reset** (nó ghi giá trị nào, hay xóa override) **chưa quan sát được trong source**; agent phải research hành vi Reset trước khi kết luận skeleton tự về 54 khi bấm Reset.

**Cách làm [PROPOSED, sau khi agent research xong setting]:** PHP render thêm một div rỗng sau `.swiper`, trước `.skvn-step-slider__tabs` (skeleton là phần tử thật, CSS không tự sinh ra phần tử được): `<div class="skvn-step-slider__tabs-skeleton" aria-hidden="true"></div>` — tên class này là tên đề xuất, chưa tồn tại trong source — chỉ render ở frontend, không render trong editor. Chiều cao trong CSS dưới đây dùng biến như đọc được trong HTML/CSS live; agent phải xác nhận biến này đúng là do setting trong panel sinh ra (research ở trên) trước khi dựa vào nó. CSS:

```css
/* Chỉ hiện trước init, và không hiện khi fallback lỗi. */
.skvn-step-slider:not(.is-ready):not(.is-failed):not(.skvn-step-slider--editor)
  .skvn-step-slider__tabs-skeleton{
  flex:0 0 auto;
  height:var(--skvn-step-slider-tab-height,54px);
  background:#0b1219; /* khớp nền tab của preset process-strip; preset khác dùng nền của .skvn-step-slider__tabs */
}
.skvn-step-slider.is-ready .skvn-step-slider__tabs-skeleton{display:none}
```

**Điều kiện bắt buộc đi kèm — nếu chỉ thêm skeleton mà không đổi gì khác thì cú nhảy còn tệ hơn [TÍNH TOÁN]:** pre-init hiện tại, swiper cao tối thiểu `100svh` và tab ẩn, tổng slider = `100svh`. Thêm skeleton 105px dưới một swiper vẫn `100svh` thì tổng pre-init thành `100svh + 105px`, trong khi sau init tổng khóa ở `calc(100svh - offset)` — nội dung dưới slider sẽ nhảy lên một đoạn `offset + 105px` ở init, lớn hơn mức `offset` như hôm nay. Vì vậy skeleton phải đi kèm việc hạ chiều cao tối thiểu của **slide** pre-init xuống `calc(100svh - var(--skvn-step-slider-tab-height,54px))` (tách riêng khỏi rule chung hiện tại đang gộp `.swiper` và `.swiper-slide` cùng `min-height:100svh`). Khi đó tổng pre-init vẫn là `100svh` như hôm nay, thanh tab không còn "bật ra" ở init, và vùng ảnh chỉ co lại đúng một đoạn `offset` thay vì `offset + 105px` như hôm nay. Phần `offset` còn lại không xóa được bằng CSS thuần, vì offset chỉ JS mới đo được — đó là giới hạn cuối của phương án này.

### 4.2 Phương án B — Ẩn toàn bộ slider tới khi ready

```css
.skvn-step-slider:not(.is-ready){visibility:hidden}
```

giữ `min-height:100svh` chống nhảy layout. **Bằng chứng ủng hộ:** đơn giản nhất, không còn gì để đo sai, và cùng cơ chế gate `:not(.is-ready)` như phương án A. **Bằng chứng chống:** vùng hero trống hoàn toàn trong cửa sổ chưa load (trắng hoặc tối tùy nền trang) — trải nghiệm tệ hơn việc thấy slide 1; và nếu JS fail thì trống vĩnh viễn nếu không có fallback như §4.1. **Kết luận:** chỉ chọn nếu user ghét việc thấy slide 1 tĩnh hơn là ghét khoảng trống; không khuyến nghị làm chính.

### 4.3 Phương án C — Rút ngắn cửa sổ chưa load thay vì giấu

Gồm: preload `frontend.ts.js` (`<link rel="preload" as="script">`), giảm script chặn render đứng trước nó trong footer, hoặc buộc preloader chỉ ẩn khi slider đã `.is-ready` (kèm timeout an toàn). **Bằng chứng ủng hộ:** đúng vào nguyên nhân thời gian — file JS đứng sau nhiều script khác trong footer (§2.3) và preloader hiện ẩn độc lập với `.is-ready` (§2.4). **Bằng chứng chống:** chỉ làm ngắn thời gian thấy trạng thái xếp chồng, không loại bỏ nó; trên mạng chậm hoặc cache lạnh, trạng thái đó vẫn xuất hiện. **Kết luận:** làm kèm phương án A, không thay A.

### 4.4 Phương án D — Đo lại sau khi hiện (kết hợp với `display:none`)

Nếu agent vẫn muốn dùng `display:none` (ví dụ vì lý do khác), thì phải bù bằng cách gọi `swiper.update()` **sau** khi `.is-ready` được gắn. **Bằng chứng chống:** bundle hiện tại không expose instance Swiper ra ngoài (biến `h` là `const` cục bộ trong `forEach`), và không có `.update()` nào sau init (§3 mục 2) — làm D đồng nghĩa sửa cả cấu trúc init, không phải một dòng CSS. **Kết luận:** phức tạp hơn A mà không tốt hơn A; chỉ ghi lại để agent khỏi chọn nhầm đường vòng.

### 4.5 Phương án E — Chỉ render slide 1 phía server

**Bằng chứng chống:** Swiper cần đủ 4 slide trong DOM để khởi tạo và loop (§2.3, `new Z(t, {... loop:d...})` với `d` tính từ số tab). Render thiếu slide phía server sẽ làm sai loop/clone và autoplay. **Kết luận:** loại.

### 4.6 Bảng so sánh

| Phương án | Hết xếp chồng? | Giữ fallback no-JS/fail? | Rủi ro đo sai Swiper? | Độ phức tạp |
|---|---|---|---|---|
| A. Chỉ hiện slide 1 + fallback quá hạn | Có | Có (dạng quá hạn) | Thấp (giữ chiều rộng để đo) | CSS + 1 timeout |
| B. Ẩn toàn bộ tới khi ready | Có | Chỉ khi có fallback | Thấp | CSS + 1 timeout |
| C. Rút ngắn cửa sổ | Không hết, chỉ ngắn lại | Có | Không | Enqueue/preload |
| D. `display:none` + `update()` sau init | Có | Có | Trung bình (cần sửa cấu trúc init) | JS |
| E. Chỉ render slide 1 phía server | Có | Không | Cao (sai loop) | PHP — loại |

## 5. Brief cho agent (copy được)

```markdown
## Context
- Trang: https://vipafood.com/quality-old/ (post 727). Slider: skvn-marine/step-slider, 4 slide, viewport height, fade, loop on, dwell 8s.
- Báo cáo này: ~/workspace/your_files/vipafood-quality-old-preinit-fix-research.md (§2 là bằng chứng, đừng đo lại từ đầu).
- Repo local skvn-marine 1.3.7 KHÔNG chứa code step-slider mới — đừng sửa từ local, đừng sửa file build live bằng tay.

## Goal
- Trước init chỉ hiện slide 1 (hero tĩnh, cao 100svh). Sau init slider chạy như hiện tại.
- No-JS / JS fail vẫn đọc được cả 4 slide (fallback quá hạn, không phải xóa fallback).

## Files allowed to change
- Source CSS thật của plugin step-slider (phải xác nhận đúng source build ra build/style-frontend.ts.css ver 1796006610) + timeout fallback trong source JS của block.
- Không đổi file build live bằng tay.

## Files forbidden to change
- themes/generatepress/** (tuyệt đối).
- Không dùng display:none cho slide pre-init (lý do ở §4.1b).
- Không bỏ fallback xếp chồng mà không có fallback quá hạn thay thế.

## Acceptance checklist
- [] Cold load (cache trống): chỉ thấy slide 1 trước init, không thấy slide 2–4.
- [] Trước init: tab + mũi tên vẫn ẩn (không có button chết); sau init tab hiện, tab 1 active, progress chạy theo autoplay.
- [] Nếu làm skeleton: kiểm chứng bằng mắt với giá trị trong panel (hiện 105; sau Reset: 54) — chiều cao skeleton phải theo đúng hai giá trị đó; tên setting/attribute thật trong source do agent research, không suy ra từ tên trong báo cáo này. Tổng chiều cao slider trước init vẫn 100svh; khi JS fail thì skeleton biến mất cùng fallback xếp chồng.
- [] Sau init: đủ 4 slide, tab 01–04, autoplay 8s, loop về slide 1 đúng, không lệch chiều rộng slide.
- [] JS disabled: hiện đủ 4 slide xếp chồng như hôm nay.
- [] JS fail giả lập (chặn frontend.ts.js): sau ~5s hiện đủ 4 slide xếp chồng.
- [] Mobile 390px + desktop 1920px + prefers-reduced-motion: không tràn, không trắng.
- [] Không sửa themes/generatepress/, không rename namespace/prefix, không đặt block logic trong theme.
- [] Build lại bằng pipeline chuẩn, php -l, ghi rõ file + version.
```

## 6. Kế hoạch kiểm chứng sau sửa (agent + human)

1. Cold load (xóa cache, tab ẩn danh): quay màn hình từ lúc bấm Enter — kỳ vọng chỉ slide 1 hiện trước init, không thấy "Processing" bên dưới.
2. Slow 3G (DevTools Network throttling): cửa sổ chờ dài ra nhưng vẫn chỉ slide 1; đo thời gian từ first paint tới `.is-ready` (lấy từ Performance, không đoán).
3. Kiểm tra loop clone: sau init, bấm tab 04 rồi để autoplay quay về 01 — slide 1 hiện đúng, không có slide trắng/lệch.
4. Tắt JavaScript: tải lại trang — kỳ vọng hiện đủ 4 slide xếp chồng như hôm nay (fallback còn nguyên).
5. Chặn `frontend.ts.js` (DevTools Request blocking): đợi quá ngưỡng timeout — kỳ vọng sau ~5s hiện đủ 4 slide xếp chồng.
6. Mobile 390px: chữ không tràn, slide 1 cao đúng viewport.
7. `prefers-reduced-motion`: animation wipe/text tắt như rule hiện tại, slider vẫn chạy.

## 7. Câu hỏi chờ user (quyết định hướng, nhưng không chặn việc viết báo cáo này)

1. Sau vài giây trang có tự thành slider với tab 01–04 không, hay tải xong hẳn vẫn kẹt ở dạng xếp chồng? — Nếu kẹt luôn thì đó là init fail (do `catch` rỗng nuốt lỗi), phải sửa JS trước, không giấu slide bằng CSS.
2. Ngưỡng fallback quá hạn muốn bao nhiêu giây? Đề xuất trong báo cáo là ~5s, chưa đo.
3. Trong cửa sổ chờ, bạn muốn thấy slide 1 tĩnh (phương án A) hay vùng trống (phương án B)?

## 8. Nguồn dẫn chứng

**Bằng chứng live (tải trực tiếp 01/12 08:11, bản lưu trong `~/workspace/your_files/vipafood-quality-old-evidence/`):**

- Trang: `https://vipafood.com/quality-old/` — 85.041 byte, SHA-256 `d05de7a5fd2e035f892122d34317b44fc61c4f396691c2ae8db047dbc734438c` — file `page-2026-12-01.html`.
- CSS: `https://vipafood.com/wp-content/plugins/skvn-marine-blocks/build/style-frontend.ts.css?ver=1796006610` — 16.237 byte, SHA-256 `da826352608a006c177b786d01a933a9b5f52cb3b803f3124c57a198f29703f3` — file `style-frontend.ts.css`.
- JS: `https://vipafood.com/wp-content/plugins/skvn-marine-blocks/build/frontend.ts.js?ver=5f6467825180760f13cc` — 91.285 byte, SHA-256 `13b38124bb44676f8f62bc773dae2bce32818abe5e3b1e469e5186963a995619` — file `frontend.ts.js`.
- Ảnh user gửi 01/12 06:50: `~/workspace/user/media_library/image/image-c7f43f0a.png` (Firefox, "Read vipafood.com", slide 1 + slide 2 xếp chồng).
- Quan sát trình duyệt cloud 30/11 12:08–12:11, desktop 1919×998: slider init xong, có tab 01–04, slide 1 tạm dừng có mảng đặc `#040c14` ở phía phải (vấn đề overlay, xem báo cáo bạn).

**Bằng chứng ý đồ thiết kế:**

- Prototype: `~/workspace/user/files/step-slider-prototype.html` (25.970 byte) — các dòng trích ở §2.5.

**Nguồn ngoài về Swiper đo kích thước khi bị ẩn (dùng cho §4.1b):**

- "A carousel in a tab, accordion or off-canvas panel initialises while the panel is `display: none`. Width reads as zero, and the maths is wrong from the first frame." — https://master-addons.com/elementor-swiper-slider/
- "The slider's container is hidden (e.g., `display: none`, `visibility: hidden`, or inside a collapsed tab) when Swiper initializes... Swiper can't measure a container with `0px` dimensions." — https://www.w3tutorials.net/blog/swiper-slider-not-working-unless-page-is-resized/
- "When a modal is hidden via CSS properties like `display: none`, the DOM elements exist but have zero computed dimensions. SwiperJS attempts to initialize based on these zero values, resulting in broken slides." — https://copyprogramming.com/howto/fixing-swiperjs-not-working-inside-modals-best-practices-and-solutions

**Chưa đo được [UNKNOWN]:** thời gian thực tế từ first paint tới `.is-ready` trên máy user (cần đo bằng Performance panel, không đoán); computed style của span overlay (DevTools không mở được trên trình duyệt cloud 30/11 — không ảnh hưởng báo cáo này vì vấn đề ở đây là trạng thái pre-init, không phải overlay).

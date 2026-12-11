# Debug Casebook Index

Registry chính của các án lệ kỹ thuật trong SKVN Marine.

## Cases

| ID | Category | Failure mode | Status | General principle |
|---|---|---|---|---|
| `CASE-001` | Slider | [Swiper JS Without Core CSS](slider/001_SWIPER_JS_WITHOUT_CORE_CSS.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | Một runtime UI cần được verify như một asset graph, không chỉ như một file JavaScript |
| `CASE-002` | Slider | [Viewport Below Header Image Not Full Height](slider/002_VIEWPORT_BELOW_HEADER_IMAGE_NOT_FULL_HEIGHT.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | Viewport preset phải own explicit height trên container root, không chỉ min-height trên slide khi Swiper dùng height: 100% |
| `CASE-003` | Slider | [Hero Text Align vs Block Center](slider/003_HERO_TEXT_ALIGN_VS_BLOCK_CENTER.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | text-align / has-text-align-* ≠ block optical center — verify bằng geometry |
| `CASE-004` | Slider / Gutenberg | [Slider Editor Add Slide Hit-Test Failure](slider/004_SLIDER_EDITOR_ADD_SLIDE_HIT_TEST_FAILURE.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | Tắt appender WP + custom chrome dùng frontend overlay — phải có hit-target proof |
| `CASE-005` | Slider / Gutenberg | [Slider Editor IME Typing Re-Render Cascade](slider/005_SLIDER_EDITOR_IME_TYPING_RERENDER_CASCADE.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | useSelect không return object mới mỗi keystroke — dùng context + memo |
| `CASE-006` | Slider / Gutenberg | [Slider Editor Arrow Preview CSS Cascade](slider/006_SLIDER_EDITOR_ARROW_PREVIEW_CSS_CASCADE.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | Editor decorative control phải thắng `.editor-styles-wrapper button` — verify computed trong iframe |
| `CASE-007` | Core Control | [Button Hover CSS Vars Built Not Emitted](core-control/007_BUTTON_HOVER_CSS_VARS_BUILT_NOT_EMITTED.md) | `PROVEN · FIXED · REGRESSION_GUARDED` | Scoped `var()` cần rule define custom properties trên cùng scope — build array ≠ emit CSS |
| `CASE-008` | Gutenberg / editor assets | [Editor Frame CSS Extracted Not Enqueued](gutenberg/008_EDITOR_FRAME_CSS_EXTRACTED_NOT_ENQUEUED.md) | `PROVEN · FIXED` (source; onsite pending) | Source/build CSS ≠ stylesheet được nạp; chuyển visual owner phải nối đủ asset graph |
| `CASE-009` | Hosting / PHP | [REST save 500 undefined iconv](hosting/009_REST_SAVE_500_UNDEFINED_ICONV.md) | `PROVEN` (host chưa bật `iconv`) | 500 trong `polyfill-mbstring` + `iconv()` + `mb_check_encoding(..., 'ASCII')` là thiếu extension PHP, không phải block có tên trong chuỗi bị kiểm |
| `CASE-010` | Hosting / REST | [REST 403 Cookie check failed](hosting/010_REST_COOKIE_INVALID_NONCE.md) | `PROVEN` | `rest_cookie_invalid_nonce` là nonce `wp_rest` hết hiệu lực, không phải plugin trong URL và không phải cookie trình duyệt hết hạn |
| `CASE-011` | Slider | [Content Container crop and ready height](slider/011_STEP_SLIDER_CONTENT_CONTAINER_CROP_AND_READY_HEIGHT.md) | `PROVEN` (nền ảnh làm sau) | Nền ảnh phủ kín hộp slide và tự giữ focal. Theme không được đổi crop. `is-ready` là việc chiều cao riêng |
| `CASE-012` | Gutenberg / FSE | [Content width bật nhưng header vẫn tràn vì con là Full width](gutenberg/012_CONSTRAINED_LAYOUT_SKIPS_ALIGNFULL.md) | `PROVEN` | Inner blocks use content width bỏ qua con Full width. Con đó nhận margin âm bằng padding ngang của cha. Tư vấn đổi Align của group con sang Wide |

## Guides

| Guide | Mô tả |
|---|---|
| [PITFALLS.md](PITFALLS.md) | Tổng hợp pitfalls layout/slider/editor và agent anti-patterns — đọc trước khi sửa UI |
| [gutenberg-editor-chrome-contract.md](../decisions/gutenberg-editor-chrome-contract.md) | Contract bắt buộc: editor chrome ≠ frontend overlay; appender; useSelect |
| [slider-editor-arrow-preview-1.3.6.md](../decisions/slider-editor-arrow-preview-1.3.6.md) | CASE-006 decision reference: cascade, hook class, contrast, agent rules |
| [gutenberg-plugin-memory-leak-guide.md](gutenberg/gutenberg-plugin-memory-leak-guide.md) | Hướng dẫn debug và reproduce memory leak trong Gutenberg plugin blocks |

## Tìm Case

Tra cứu theo thứ tự:

1. Failure mode tương tự.
2. Layer gây lỗi: HTML, CSS, JavaScript, WordPress registration hoặc deploy.
3. State Delta tương tự.
4. General principle có thể áp dụng lại.

## Quy Tắc Registry

- Mỗi case chính thức phải có đúng một dòng trong bảng `Cases`.
- ID không được tái sử dụng sau khi case bị supersede.
- Chỉ ghi `ONSITE_VERIFIED` sau khi có human evidence.
- Khi một case bị thay thế, giữ nguyên dòng cũ và thêm liên kết tới case mới.


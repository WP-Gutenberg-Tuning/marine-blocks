# Prompt — Từ nghiên cứu JSON, chốt với dev rồi lập plan code

**Opened:** 2026-11-27  
**Human lệnh:** prompt chuyển giao từ nghiên cứu JSON. Chốt điểm còn mở với dev, rồi lập plan chi tiết để code. Sản phẩm là một file plan. Không code trong lượt chốt.

Copy khối `text` dưới.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu (một câu)

Đọc nghiên cứu xuất/nhập JSON của Step Slider, đưa dev chốt điểm còn mở, rồi viết plan code vào `.context/planning/`. Không sửa source trong lượt này. Không commit. Không bump. Không build.

## Đọc trước

`docs/ideations/future-candidate-step-slider-json-export-research.md`

Những điểm báo cáo đã chốt, không hỏi lại:

- Hybrid: attribute slider và từng slide trong object JSON đúng khóa `block.json`. Heading, paragraph, list, button nằm trong `innerContent` là chuỗi Gutenberg serialize. Không phẳng hóa style vào field của step-slider. Không đổi slug theme thành hex.
- Import dùng `wp.blocks.parse` trên `innerContent`. ID ảnh và URL giữ nguyên đến khi người dùng chọn media mới.
- Một nút Export và một nút Import, trong sidebar Marine Blocks, tab Selected block, panel riêng, khi đã resolve được Step Slider (`registerPlugin( 'skvn-marine-design' )`, slot `skvn-marine-design/design`). Không thêm inspector. Không đụng tab Plugin.
- `deep-marine` và `process-strip` đi theo code plugin, không nhét vào file.

## Chốt với dev trước khi viết plan

Chỉ một câu hỏi còn chặn, đưa đúng format này rồi dừng đến khi dev trả lời:

1. Vấn đề: file JSON chỉ có slug `fillPreset` thì preset khách trên site mới rơi về Deep Marine, vì định nghĩa `{ slug, name, fills }` nằm ở option `skvn_marine_blocks_step_fill_presets`, không nằm trong bài.
2. Phương án A — chỉ slug. Import không cần `manage_options`. Site mới thiếu slug thì nền về Deep Marine. Người dùng dựng preset ở tab Plugin.
   Phương án B — file kèm bản sao preset đang dùng và Import ghi option. Nút Import cần `manage_options` và sửa thư viện dùng chung mọi Step Slider.
3. Khuyến nghị của báo cáo: chưa chọn. Không tự chọn trong plan.
4. Bằng chứng: mục 7.3 và mục 10 của file ideations.
5. Dev kiểm: option `skvn_marine_blocks_step_fill_presets` và `skvn_marine_blocks_reserved_step_fill_preset_slugs()`.
6. Đảo ngược được: thêm hoặc bỏ khóa preset trong `schemaVersion` sau vẫn sửa được nếu ghi rõ migrate file cũ.
7. Chưa trả lời thì không viết file plan.

## Sau khi dev chọn

Viết `.context/planning/archived/plugin/step-slider/103_STEP_SLIDER_JSON_EXPORT_IMPLEMENTATION_PLANNING.md`.

Plan code gồm: schema file (có hoặc không khóa preset, đúng lựa chọn), chỗ đặt panel, hàm export đọc attribute và `serialize` inner, hàm import `parse` rồi thay cây slider đang chọn, sanitize JSON, capability, file được sửa, file cấm, test máy và test editor. Không remap ảnh. Không resolve slug thành hex. Không tách `progressColor` trong file export. Hazard WordPress đích cũ hơn để trong mục giới hạn, không thành phạm vi code trừ khi dev vừa chọn thêm.
```

# Step Slider — xuất / nhập JSON (editor)

**Status:** Source đã viết. Chưa build. Chưa runtime PASS. Không gán SemVer. Không thuộc acceptance 1.3.25.

Runbook cho plan `.context/planning/archived/plugin/step-slider/103_STEP_SLIDER_JSON_EXPORT_IMPLEMENTATION_PLANNING.md` mục 11. Chạy sau khi human build plugin. Agent không chạy build trong lượt code.

## Target

- Local: `http://localhost:8080/wp-admin/` — một trang đã lưu có đúng một Step Slider.
- Onsite: trang đã lưu có đúng một Step Slider, nếu local không có nội dung đó.

Không có URL trang cố định trong repo. Human mở trang đang dùng để chỉnh Step Slider.

## Setup

- Build plugin trước (lệnh ở cuối file). Chưa build thì sidebar chưa có panel mới.
- Tài khoản administrator (`manage_options`).
- Tài khoản sửa được bài, không có `manage_options`.
- Trang có một Step Slider đã lưu, ít nhất một step có heading.
- Marine Blocks sidebar (`skvn-marine-design/design`) → tab **Selected block**.
- Panel **Export and import** chỉ gắn khi đã resolve đúng một Step Slider: block đang chọn là step-slider, hoặc là step-slide và cha là step-slider.
- Chọn hai block: panel không gắn. Không có nút Export / Import để bấm (T11).
- Không có nút Export / Import trên tab Plugin. Không có InspectorControls mới.

Ô và hai nút dùng chung. Import tắt khi ô trắng. Bấm Import chỉ hiện câu xác nhận. Chưa bấm **Replace** thì không gọi mạng và không đổi block. **Keep** đóng câu xác nhận.

## Chuỗi cần thấy

Trợ giúp:

`Export copies this Step Slider into the box. Import replaces this Step Slider with the JSON in the box. Image IDs and URLs stay until you choose new media. A guest fill preset is added to the shared library. Undo restores the block and does not remove that preset.`

Xác nhận:

`Replace this Step Slider with the JSON in the box? Undo restores the block. A preset added to the library stays until you delete it in the Plugin tab.`

Nút: `Export`, `Import`, `Replace`, `Keep`.

Câu “saved with the page · supports Undo/Redo” của panel fill preset giữ nguyên.

## Các bước

| ID | Việc | Pass |
|---|---|---|
| T1 | Chọn slider, Export | Ô có JSON. `schema` là `skvn-marine/step-slider-export`. `schemaVersion` là số 1. Đủ khóa attribute đang có trên slider (mục 4.1 của plan). Slide có heading thì `innerContent` chứa comment heading, không chứa wrapper `wp:skvn-marine/step-slide`. Không copy clipboard, không tải file. Notice: `Copied this Step Slider into the box.` |
| T2 | Sửa một chữ trong ô, Import, Replace | Cây slider đổi theo chữ mới. Undo trả lại chữ cũ. Hàng preset (nếu vừa thêm) không mất khi Undo |
| T3 | Slider gán preset khách. Export trên site A, Replace trên site B bằng admin | Thư viện B có hàng mới. Tên trùng thì slug có hậu tố. Slider B trỏ `savedSlug`, không phải slug trong file. Màu tab đúng bộ `fills`, kể cả ô trống. Slider khác trên B không đổi màu. Notice: `Step Slider replaced. The fill preset was added to the library.` |
| T4 | Replace lần hai cùng file, admin | Thêm một hàng nữa. Hàng cũ còn. Delete một hàng trên tab Plugin xóa được. Slider đang trỏ slug đó về Deep Marine |
| T5 | Cùng file, tài khoản không `manage_options` | Cây block đổi. Không hàng mới. Notice: `Step Slider replaced. The fill preset was not added. Only administrators can add presets. This slider keeps the slug from the file. If this site does not have that slug, the background uses Deep Marine.` Nền về Deep Marine nếu site không có slug trong file |
| T6 | File `fillPreset` `deep-marine`, không khóa `preset` | Không gọi thêm preset. Nền Deep Marine. Notice: `Step Slider replaced.` |
| T7 | File có `backgroundImageId` và URL `https` của site khác | Attribute giữ đúng số và URL. Ảnh gãy hoặc trống cho đến khi chọn media mới. ALT trong file không bị viết đè bởi tên file |
| T8 | Heading trong `innerContent` có `textColor` slug và một paragraph có `style.color.text` hex | Sau Replace, comment block giữ slug và giữ hex. Ô màu không bị đổi sang hex của palette site nguồn |
| T9 | `progressColor` trong file là một slug palette | Sau Replace vẫn một chuỗi slug đó. Không có khóa hex riêng |
| T10 | Chọn một step-slide con, Export và Replace | Đích vẫn là slider cha. Các step anh em đi theo file |
| T11 | Chọn hai block | Panel Export and import không hiện. Không bấm được Export hoặc Import |
| T12 | Ô không phải JSON, Import, Replace | Block không đổi. Notice lỗi, không in raw JSON. Câu khi JSON hỏng: `The box does not contain JSON. The Step Slider was not changed.` |

T3 và T7 cần hai site hoặc một site cộng một file dán tay. Không có site thứ hai thì T3 làm trên cùng site: Export, đổi tên preset trong JSON, Replace, thấy hàng mới và slider trỏ slug mới.

Preset `deep-marine` và `process-strip` không có khóa `preset` trong file. Export khi thư viện preset khách chưa tải xong thì không ghi đè ô. Notice: `The preset library is still loading. Export again when it finishes.`

## Evidence human gửi lại

- Ảnh ô JSON sau T1 (thấy `schemaVersion` và một `innerContent`).
- Ảnh notice sau T2, T5 hoặc T12, và sau T3 nếu có admin.
- Ảnh tab Plugin trước và sau Replace có `preset` (hàng mới, hàng cũ còn ở T4).
- T2: ảnh sau Undo, chữ cũ trở lại, hàng preset không bị Undo xóa.
- T5: tên tài khoản không có `manage_options`, và ảnh thư viện không có hàng mới.
- T7: số `backgroundImageId` và URL còn trong block sau Replace.
- T8 / T9: một đoạn comment block sau Replace, còn slug màu và còn `progressColor` là một chuỗi.
- Ghi PASS / FAIL từng ID. Không coi source đã viết là runtime PASS.

## Giới hạn — không tính là fail của lượt này

- `parse` có thể trả `isValid: false` trên WordPress cũ hơn bản đã save heading, list, buttons. Import vẫn ghi cây đã parse.
- Slug màu / cỡ chữ không kèm hex. Site đích thiếu slug thì màu và cỡ chữ không theo.
- `progressColor` một chuỗi. Slug không còn trên palette thì renderer hiện có rơi về `#7ec8e3`.
- ID ảnh thuộc site nguồn. URL tuyệt đối trỏ site nguồn cho đến khi chọn ảnh mới.
- Mỗi lần admin nhập một file có `preset` thì thêm một hàng. Delete trên tab Plugin xóa hàng thừa.
- Undo của bài không xóa hàng preset.

## Build (human chạy, agent không chạy)

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

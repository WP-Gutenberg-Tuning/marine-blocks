# Step Slider — xuất / nhập JSON

**Status:** Source đã viết. Chưa build. Chưa runtime PASS.  
**Recorded:** 2026-11-27.  
**Current giữ:** V1 / 1.3.25. Plan này không thuộc acceptance 1.3.25. Không gán SemVer. Không chuyển current. Không bump. Không build trong lượt lập plan.  
**Nguồn nghiên cứu:** `docs/ideations/future-candidate-step-slider-json-export-research.md`.  
**Preset:** decision `docs/decisions/sliders/step-slider/step-slider-fill-preset-1.3.24.md`. Option `skvn_marine_blocks_step_fill_presets`. Reserved slug trong `skvn_marine_blocks_reserved_step_fill_preset_slugs()`.

Human 2026-11-27 chốt hướng dưới đây để viết plan. Duyệt plan này rồi mới được sửa source.

## Đã đọc

CONVENTION: Chỉ mục đọc, 0.1–0.5, C3.1–C3.2, C7, A8.1–A8.2, B8. Hàng định tuyến: AJAX (không thêm action), người sửa bài không có `manage_options`, dữ liệu dán vào (không upload file). Không đọc hết CONVENTION.

## 1. Việc plan này làm

Một nút Export và một nút Import trong sidebar Marine Blocks, tab Selected block, khi đã resolve đúng một Step Slider. File JSON mô tả slider đó: attribute đúng khóa `block.json`, nội dung heading / paragraph / list / button nằm trong chuỗi Gutenberg serialize. Preset khách đi kèm bộ màu. Import thêm một preset mới vào thư viện, rồi thay cây của slider đang chọn và trỏ `fillPreset` sang slug vừa tạo.

## 2. Đã chốt — không hỏi lại lúc code

- Hybrid. `slider` và `slides[].attributes` chỉ chứa khóa `block.json` của `skvn-marine/step-slider` và `skvn-marine/step-slide`. Không phẳng style của heading, paragraph, list, button vào field của step-slider hay step-slide.
- `innerContent` là chuỗi `serialize` của inner blocks của slide, không gồm wrapper `step-slide`. Import gọi `wp.blocks.parse` trên chuỗi đó.
- ID ảnh và URL giữ nguyên. Không đoán attachment, không tải URL.
- Không resolve slug theme (`fontSize`, `textColor`, `overlayColor`, `progressColor`, `var(--wp--preset--…)`) thành hex.
- `progressColor` vẫn một chuỗi trong file. Không tách slug và hex.
- `deep-marine` và `process-strip` không ghi định nghĩa vào file. Hai slug đó đi theo code plugin.
- Preset khách: file có `preset: { name, fills }` của bộ màu đang gán. Import **thêm** một hàng mới. Không ghi đè hàng trùng slug. `fillPreset` trên bài sau khi nhập là slug server vừa đặt.
- Người không có `manage_options` vẫn nhập được cây block, không thêm được preset.
- Nút Delete trên tab Plugin đã có. Hàng trùng và hàng sót không phải nợ, không làm thêm UI xóa.
- Hazard WordPress đích cũ hơn plugin (`Requires at least: 6.5`) và `isValid: false` sau `parse` nằm ở mục 12. Không thêm code dò phiên bản.

## 3. Năm câu hỏi trước khi code

- **Lưu ở đâu.** Cây slider nằm trong bài viết, như block hiện tại. Bộ màu khách nằm ở option sẵn có `skvn_marine_blocks_step_fill_presets` (`autoload` false). File JSON không lưu trên site. Không option mới, không attribute mới.
- **Ai được ghi.** Thay block: người đang sửa được bài trong block editor. Thêm preset: `manage_options`, kiểm lại trên server trong AJAX hiện có, kèm nonce `skvn_marine_blocks_step_fill_presets`. Ẩn nút không thay cho capability.
- **UI.** Editor bài viết. `registerPlugin( 'skvn-marine-design' )`, slot `skvn-marine-design/design`, tab Selected block. `PanelBody` riêng. Control: `PanelBody`, `Button`, `TextareaControl`, `Notice` của `@wordpress/components`. Không `InspectorControls`. Không tab Plugin.
- **API.** Không route REST mới. Không action AJAX mới. Tạo preset gọi operation `save` đang có với slug rỗng. Lý do lệch C7 / A8.1: đường ghi, nonce, capability và sanitize của thư viện đã nằm ở action đó. Thêm REST tạo một writer thứ hai cho cùng option.
- **Gỡ plugin / tắt JS.** Không hook gỡ mới. Nội dung slider ở lại trong bài. Option preset ở lại theo chính sách sẵn có của module đó. Tắt JS thì không xuất/nhập được. Slider đã lưu vẫn render.

## 4. Schema `schemaVersion` 1

Chuỗi nhận diện: `skvn-marine/step-slider-export`. Chỉ nhận `schemaVersion` số `1`. Thiếu khóa, sai chuỗi, hoặc version khác: từ chối cả lần nhập, không đổi block.

`preset` vắng mặt là hợp lệ. Có mặt thì phải đúng hình ở dưới. Không ghi `preset: null`.

```json
{
  "schema": "skvn-marine/step-slider-export",
  "schemaVersion": 1,
  "slider": {
    "align": "full",
    "heightMode": "viewport",
    "textColumn": "fullscreen",
    "fillPreset": "ocean-steps",
    "progressColor": "#7ec8e3",
    "textAnimation": "slide",
    "autoplay": true,
    "pauseOnHover": true,
    "showPlayButton": true,
    "dwellPreset": "8",
    "loop": true,
    "tabHeight": 54
  },
  "slides": [
    {
      "attributes": {
        "tabLabel": "Sourcing",
        "textPosition": "left",
        "textSurface": false,
        "backgroundImageId": 0,
        "backgroundImageUrl": "",
        "backgroundImageAlt": "",
        "backgroundImageFocalPoint": { "x": 0.5, "y": 0.5 },
        "overlayPreset": "medium",
        "overlayOpacity": 100,
        "backgroundFillMode": "default"
      },
      "innerContent": "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">...</h2>\n<!-- /wp:heading -->"
    }
  ],
  "preset": {
    "name": "Ocean Steps",
    "fills": [ "radial-gradient(...)", "" ]
  }
}
```

Ví dụ trên là preset khách. `deep-marine` và `process-strip` không có khóa `preset`. Khóa attribute nào đang là default vẫn ghi ra file, lấy từ block đang mở, để file tự đọc được.

### 4.1. Allowlist `slider`

Đúng khóa `src/step-slider/block.json`. Khóa lạ bỏ. Khóa có mặt mà sai kiểu hoặc sai enum: từ chối cả file.

| Khóa | Nhận |
|---|---|
| `align` | `wide` hoặc `full` |
| `heightMode` | `viewport`, `tall`, `content` |
| `textColumn` | `fullscreen`, `contained` |
| `fillPreset` | chuỗi slug `^[a-z0-9]+(?:-[a-z0-9]+)*$`, dài 1–80 |
| `progressColor` | chuỗi một dòng, dài 1–200, giữ nguyên. Không tách, không đổi slug thành hex |
| `textAnimation` | `slide`, `rise` |
| `autoplay`, `pauseOnHover`, `showPlayButton`, `loop` | boolean |
| `dwellPreset` | `5`, `8`, `10` |
| `tabHeight` | số hữu hạn. Lúc ghi vào block dùng `clampTabHeight` sẵn có (40–120, mặc định 54) trong `src/step-slider/edit.tsx`. Export ghi số đang lưu |

Khóa vắng mặt lúc nhập: không đưa vào object attribute. `createBlock` dùng default của `block.json`. Không gán `undefined`.

### 4.2. Allowlist `slides[].attributes`

Một file có từ 1 đến 8 slide. 0 slide hoặc hơn 8: từ chối cả file. `8` là `MAX_STEPS` trong `src/step-slider/edit.tsx`.

| Khóa | Nhận |
|---|---|
| `backgroundImageId` | số nguyên ≥ 0. Giữ nguyên. Không đổi theo media của site đích |
| `backgroundImageUrl` | chuỗi rỗng, hoặc URL `http:` / `https:` dài tối đa 2048. Giao thức khác thành chuỗi rỗng. Không tải |
| `backgroundImageAlt` | chuỗi một dòng, tối đa 200. Không sinh ALT mới |
| `backgroundImageFocalPoint` | `{ x, y }`, mỗi số hữu hạn, kẹp 0–1. Sai hình thì bỏ khóa |
| `overlayPreset` | `light`, `medium`, `strong` |
| `overlayOpacity` | số hữu hạn, kẹp 0–100 |
| `overlayColor`, `customOverlayColor` | chuỗi một dòng, tối đa 200, hoặc vắng. Giữ nguyên. Không resolve slug |
| `overlayTextOpacity`, `overlayFarOpacity` | số hữu hạn, kẹp 0–100, hoặc vắng |
| `backgroundFillMode` | `default`, `custom`, `transparent` |
| `backgroundFillColor`, `backgroundFillGradient` | qua `sanitizeSlideFillBackground` trong `src/slide/fill.ts` (hàm đang private — export nó, không viết sanitizer thứ hai). Kết quả rỗng thì lưu chuỗi rỗng |
| `textSurface` | boolean |
| `tabLabel` | chuỗi một dòng, tối đa 80 |
| `textPosition` | `left`, `center`, `right` |

### 4.3. `innerContent`

Chuỗi, tối đa 100_000 ký tự mỗi slide. Cả ô dán tối đa 500_000 ký tự. Vượt: từ chối cả file.

`parse` xong, chỉ giữ block con trực tiếp thuộc `ALLOWED_CONTENT_BLOCKS` trong `src/step-slide/edit.tsx`: `core/heading`, `core/paragraph`, `core/list`, `core/buttons`. Cây bên trong các block đó giữ nguyên (`core/button`, `core/list-item`, list lồng nhau). Không lọc đệ quy.

Ô trống hoặc chỉ khoảng trắng: inner blocks rỗng, hợp lệ. Chuỗi có comment `wp:` mà sau lọc không còn block nào: từ chối cả file, để không nuốt nội dung.

### 4.4. `preset`

Chỉ khi export thấy `fillPreset` là slug khách và snapshot thư viện còn hàng đó.

| Khóa | Nhận |
|---|---|
| `name` | chuỗi một dòng, trim, dài 1–200 |
| `fills` | mảng 1–8 chuỗi. Ô trống giữ nguyên, không nén. Ít nhất một chuỗi khác rỗng trước khi gửi server |

Không đưa `slug` vào object `preset`. Slug nguồn nằm ở `slider.fillPreset`. Server tự đặt slug mới từ `name`.

Export bỏ khóa `preset` khi slug là `deep-marine` hoặc `process-strip`, khi snapshot chưa có hàng đó, hoặc khi người dùng chưa chờ thư viện tải xong — trường hợp cuối không xuất file, báo lỗi, xem mục 6.

Import thấy `preset` trong khi `fillPreset` là reserved: bỏ khóa `preset`, không gọi `save`, nhập cây với slug reserved.

## 5. Hàm

Module thuần `src/design-sidebar/step-slider-transfer.ts`. Không import React. Không gọi AJAX.

- `buildStepSliderExport( slider, presets )` → object schema hoặc lỗi `library-loading` / `not-step-slider`. Đọc `slider.attributes` và `slider.innerBlocks`. Với mỗi `skvn-marine/step-slide`, `attributes` là allowlist, `innerContent` là `serialize( slide.innerBlocks )` từ `@wordpress/blocks`. Bỏ qua inner block không phải step-slide. Nếu không còn slide nào: lỗi, không xuất.
- `readStepSliderExport( text )` → `{ document }` hoặc `{ error, key }`. `JSON.parse`. Sai JSON, sai schema, sai version, sai allowlist, quá dài: lỗi. Không sửa block ở hàm này.

Panel `src/design-sidebar/step-slider-transfer-panel.tsx`:

- `createStepFillPreset( name, fills )` đặt trong `src/design-sidebar/step-fill-presets.tsx`, cạnh `save`. Gọi operation `save` với slug `''`. Đọc `savedSlug` từ response. `savedSlug` phải là chuỗi slug và phải có trong `presets` của chính response đó. Không thì throw. Cache và `notify()` giữ như `save` hiện tại, để tab Plugin và ô chọn preset thấy hàng mới.
- `replaceSelectedStepSlider( clientId, document, fillPreset )` lấy lại block tại thời điểm bấm, cùng kiểu `updateSlider` trong `index.tsx`: đúng một block đang chọn, slider còn tồn tại. `createBlock( 'skvn-marine/step-slide', attrs, innerBlocks )` rồi `createBlock( 'skvn-marine/step-slider', attrs, slides )`. `fillPreset` truyền vào là slug đã quyết (slug mới, hoặc slug trong file). `dispatch( 'core/block-editor' ).replaceBlocks( clientId, [ next ] )` rồi `selectBlock( next.clientId )`. Không `updateBlockAttributes` từng mảnh.

PHP, chỉ nhánh `save` thành công trong `skvn_marine_blocks_step_fill_presets_ajax`:

```php
wp_send_json_success(
	array_merge(
		skvn_marine_blocks_step_fill_presets_snapshot(),
		array( 'savedSlug' => $slug )
	)
);
```

`$slug` là slug vừa ghi, sau `sanitize_title` và hậu tố trùng. Không đổi luật tạo slug. Không đổi `read` / `delete`. Không `wp_ajax_nopriv_`.

## 6. Luồng Export

Bật khi `PostDesignSidebarPanels` đã resolve `slider` (block đang chọn là step-slider, hoặc là step-slide và cha là step-slider) và đúng một client id. Chọn nhiều block: nút tắt.

1. Bấm Export. Đọc lại block tại thời điểm bấm.
2. `fillPreset` là slug khách và snapshot đang tải hoặc chưa có: không ghi đè ô. Notice: `The preset library is still loading. Export again when it finishes.`
3. `buildStepSliderExport`. Thành công: `JSON.stringify( value, null, 2 )` vào ô. Notice: `Copied this Step Slider into the box.`
4. Không gọi clipboard. Không tải file.

## 7. Luồng Import

Ô và nút dùng chung. Nút Import tắt khi ô trắng hoặc khi đang chạy.

Bấm Import hiện bước xác nhận ngay trong panel, cùng kiểu Delete của preset. Chưa xác nhận thì không gọi mạng và không đổi block.

Copy xác nhận:

`Replace this Step Slider with the JSON in the box? Undo restores the block. A preset added to the library stays until you delete it in the Plugin tab.`

Nút: `Replace` và `Keep`.

`Replace` chạy một lượt, nút tắt đến khi xong:

1. Đọc lại selection. Không còn đúng slider lúc mở panel: dừng, notice `Select the Step Slider again, then import.`
2. `readStepSliderExport`. Lỗi: không đổi block. Notice dùng câu cố định theo `error`, không in raw JSON.
3. Có `preset` và `current_user_can` phía client (`canManageOptions` của snapshot, cùng cờ thư viện đang dùng) là false: bỏ qua bước 4. Giữ `slider.fillPreset` trong file.
4. Có `preset`, người dùng có `manage_options`, và slug không phải reserved: `createStepFillPreset`. Lỗi mạng, nonce, trần 50, tên trống, fills bị server loại hết: không `replaceBlocks`. Notice là `message` server đã có, nếu thiếu thì `The preset could not be added. The Step Slider was not changed.`
5. Bước 4 thành công: `fillPreset` ghi vào block là `savedSlug`, không phải slug trong file.
6. `replaceBlocks`. Notice:
   - Vừa thêm preset: `Step Slider replaced. The fill preset was added to the library.`
   - Không thêm vì thiếu quyền, file có `preset`: `Step Slider replaced. The fill preset was not added. Only administrators can add presets. This slider keeps the slug from the file. If this site does not have that slug, the background uses Deep Marine.`
   - Không có `preset` trong file, slug không reserved, và snapshot đã tải không có slug đó: `Step Slider replaced. This site does not have that fill preset, so the background uses Deep Marine.`
   - Còn lại: `Step Slider replaced.`

Mọi chuỗi UI tiếng Anh, text domain `skvn-marine-blocks`.

Panel, kể cả lúc không confirm, có đoạn trợ giúp:

`Export copies this Step Slider into the box. Import replaces this Step Slider with the JSON in the box. Image IDs and URLs stay until you choose new media. A guest fill preset is added to the shared library. Undo restores the block and does not remove that preset.`

Câu “saved with the page · supports Undo/Redo” của panel fill preset giữ nguyên, vì ô chọn preset vẫn chỉ ghi attribute của bài. Không sửa câu đó để nó ôm cả Import.

## 8. File được sửa khi có lệnh code

| File | Việc |
|---|---|
| `wp-content/plugins/skvn-marine-blocks/src/design-sidebar/step-slider-transfer.ts` | Schema, allowlist, build, read |
| `wp-content/plugins/skvn-marine-blocks/src/design-sidebar/step-slider-transfer-panel.tsx` | Panel, confirm, notice, gọi create và replace |
| `wp-content/plugins/skvn-marine-blocks/src/design-sidebar/index.tsx` | Gắn panel khi tab Selected block và `slider` đã resolve |
| `wp-content/plugins/skvn-marine-blocks/src/design-sidebar/step-fill-presets.tsx` | `createStepFillPreset` |
| `wp-content/plugins/skvn-marine-blocks/src/slide/fill.ts` | `export` `sanitizeSlideFillBackground` |
| `wp-content/plugins/skvn-marine-blocks/modules/step-fill-presets/step-fill-presets.php` | `savedSlug` trên response `save` thành công |
| `wp-content/plugins/skvn-marine-blocks/src/design-sidebar/step-slider-transfer.test.ts` | Assert máy cho build/read |
| `wp-content/plugins/skvn-marine-blocks/package.json` | Script `test:unit` gọi `wp-scripts test-unit-js`. Không thêm dependency. `@wordpress/scripts` đã có |
| `docs/testing/step-slider-json-export.md` | Runbook editor, viết cùng lượt code |

Vượt 5 file vì test và runbook đi cùng feature. Không file thứ mười.

## 9. File cấm

- `wp-content/themes/generatepress/**`
- `wp-content/themes/skvn-marine/**`
- `block.json` của step-slider và step-slide. Không attribute mới, không đổi default
- `src/step-slider/edit.tsx`, `save.tsx`, `src/step-slide/edit.tsx`, `save.tsx`, trừ khi lúc code phát hiện allowlist lệch khóa đã ghi ở mục 4 — khi đó dừng và báo, không nới allowlist trong im lặng
- Tab Plugin: không nút Export/Import, không đổi form thư viện. Cache refresh sau `save` là đủ
- `.context/CONVENTION.md`
- Option key, nonce, tên action AJAX
- Metadata version, `AGENTS.md`, `MILESTONES.md`

## 10. Test máy

Chạy từ `wp-content/plugins/skvn-marine-blocks` sau khi cài dependency sẵn có. Không cần site.

`npm run test:unit -- src/design-sidebar/step-slider-transfer.test.ts`

Assert:

- Export slider mặc định không có khóa `preset`. `fillPreset` là `deep-marine`.
- Export `process-strip` không có khóa `preset`.
- Export slug khách kèm `preset.name` và `preset.fills`, ô trống còn trong mảng. `preset` không có `slug`.
- Export slug khách không có trong snapshot thì không có khóa `preset`.
- `innerContent` là chuỗi có `wp:heading`, không có `wp:skvn-marine/step-slide`.
- Read từ chối version `2`, từ chối 9 slide, từ chối `javascript:` ở `backgroundImageUrl` bằng cách ghi nhận URL thành `''` chỉ khi cả file còn hợp lệ ở các khóa khác — URL sai giao thức không từ chối cả file.
- Read từ chối `progressColor` là object.
- Read bỏ khóa lạ, không đưa vào document.
- Read `innerContent` chỉ còn heading khi chuỗi trộn `core/html` ở cấp slide. Chuỗi chỉ có `core/html` thì lỗi.
- `backgroundImageId` `4821` đi qua không đổi.

`php -l wp-content/plugins/skvn-marine-blocks/modules/step-fill-presets/step-fill-presets.php`

Build plugin là việc của human sau lượt code, theo lệnh trong AGENTS.md. Plan này không chạy build.

## 11. Test editor

Runbook sẽ nằm ở `docs/testing/step-slider-json-export.md`. Trang local hoặc onsite có một Step Slider đã lưu, tài khoản admin và một tài khoản sửa bài không có `manage_options`.

| ID | Việc | Pass |
|---|---|---|
| T1 | Chọn slider, Export | Ô có JSON. `schemaVersion` 1. Đủ khóa mục 4.1. Slide có heading thì `innerContent` chứa comment heading |
| T2 | Sửa một chữ trong ô, Replace | Cây slider đổi. Undo trả lại chữ cũ |
| T3 | Slider gán preset khách, Export trên site A, Replace trên site B bằng admin | Thư viện B có hàng mới. Tên trùng thì slug có hậu tố. Slider B trỏ slug mới. Màu tab đúng bộ `fills`, kể cả ô trống. Slider khác trên B không đổi màu |
| T4 | Replace lần hai cùng file, admin | Thêm một hàng nữa. Hàng cũ còn. Delete một hàng trên tab Plugin xóa được, slider đang trỏ slug đó về Deep Marine |
| T5 | Cùng file, tài khoản không `manage_options` | Cây block đổi. Không hàng mới. Notice nói admin mới thêm được preset. Nền về Deep Marine nếu site không có slug trong file |
| T6 | File `fillPreset` `deep-marine`, không khóa `preset` | Không gọi thêm preset. Nền Deep Marine |
| T7 | File có `backgroundImageId` và URL `https` của site khác | Attribute giữ đúng số và URL. Ảnh gãy hoặc trống cho đến khi chọn media mới trong editor. ALT trong file không bị viết đè bởi tên file |
| T8 | Heading trong `innerContent` có `textColor` slug và một paragraph có `style.color.text` hex | Sau Replace, comment block giữ slug và giữ hex. Ô màu không bị đổi sang hex của palette site nguồn |
| T9 | `progressColor` trong file là một slug palette | Sau Replace vẫn một chuỗi slug đó. Không xuất hiện khóa hex riêng |
| T10 | Chọn một step-slide con, Export và Replace | Đích vẫn là slider cha. Cả các step anh em đi theo file |
| T11 | Chọn hai block | Hai nút tắt |
| T12 | Ô không phải JSON, rồi Replace | Block không đổi. Notice lỗi |

T3 và T7 cần hai site hoặc một site cộng một file dán tay. Không có site thứ hai thì T3 làm trên cùng site: Export, đổi tên preset trong JSON, Replace, thấy hàng mới và slider trỏ slug mới.

## 12. Giới hạn — không thành việc code

- WordPress đích cũ hơn bản đã `save()` heading, list, buttons, hoặc cũ hơn plugin: `parse` có thể trả `isValid: false`. Editor hiện phục hồi block của core. Import vẫn ghi cây đã parse. Không bảng “attribute core nào cần WordPress nào”.
- Slug màu và cỡ chữ của theme không có giá trị hex trong file. Site đích thiếu slug thì tên slug tới nơi, màu và cỡ chữ thì không.
- `progressColor` một chuỗi. Slug không còn trên palette đích thì renderer hiện có rơi về `#7ec8e3`. Không sửa renderer trong lượt này.
- ID ảnh thuộc site nguồn. URL tuyệt đối trỏ site nguồn cho đến khi người dùng chọn ảnh mới.
- Mỗi lần admin nhập một file có `preset` thì thêm một hàng. Delete sẵn có để xóa hàng thừa hoặc hàng đã tạo mà `replaceBlocks` không chạy.
- Undo của bài không xóa hàng preset.
- File xuất từ site đích sau T3 mang slug mới, cùng `fills`, khác slug site nguồn.

## 13. Ngoài phạm vi

- Gộp preset theo cùng `fills` để khỏi tạo hàng trùng.
- Operation upsert, ghi đè preset theo slug, đổi preset của mọi slider khác.
- Hộp chọn media trong luồng Import.
- Tách `progressColor` thành hai attribute.
- Export cả trang, export option Theme Design, sửa nút Export draft của tab Plugin.
- Dò phiên bản WordPress đích.
- Bump, commit, build — chỉ khi human ra lệnh riêng sau khi duyệt plan.

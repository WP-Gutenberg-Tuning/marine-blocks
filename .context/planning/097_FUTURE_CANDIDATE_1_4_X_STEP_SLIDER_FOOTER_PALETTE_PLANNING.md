# Step Slider — palette trong footer editor (Future Candidate 1.4.x)

**Status:** `FUTURE_CANDIDATE` — ý tưởng + phản biện. Không implementation, không gán SemVer, không bump metadata, không xếp slot trong hàng 1.4.0 → 1.4.3.  
**Recorded:** 2026-11-26. Human: lưu ý tưởng, vẽ bằng chữ, sang 1.4.x mới xem có nên làm không.  
**Current giữ:** V1 / 1.3.25. Không thuộc acceptance 1.3.25 hay plan 095.  
**Liên quan:** plan [095](archived/plugin/step-slider/095_FUTURE_CANDIDATE_STEP_SLIDER_TEXT_COLUMN_LAYOUT_PLANNING.md) đã dời dòng trạng thái lên dưới hàng tiêu đề, nên footer editor còn trống bên trái **Add step**.

## 1. Ý human nêu

Chỗ dòng trạng thái vừa dời đi đang trống. Đưa nội dung palette vào đó. Đổi các hình chữ nhật thành hình tròn, mỗi hình một màu của từng step.

## 2. Bố cục hiện tại

Dòng trạng thái nằm dưới hàng tiêu đề. Footer chỉ còn nút thêm step, lệch phải.

```text
+------------------------------------------------------------------+
| [#] STEP SLIDER   Autoplay on   Height: Viewport        4 steps |
| Autoplay on · 8 seconds · Loop on · Tab height: 54px            |
|            · Text Column: Contained                              |
+------------------------------------------------------------------+
|                                                                  |
|  dq                                                              |
|  Step copy                                                       |
|  [ LEARN THE PROCESS ]                                           |
|                                                                  |
+------------------------------------------------------------------+
| 01 RAW      | 02 PROCESSING | 03 QUALITY     | 04 STORAGE       |
| MATERIAL    |               | CONTROL        | AND SHIPPING     |
+------------------------------------------------------------------+
|                                                    [ Add step ]  |
+------------------------------------------------------------------+
```

Tab đã là mẫu màu của step. Tab đang chọn đổi nền. Preset Deep Marine có bốn slot gradient, step thứ 5 lấy lại slot 1 (`index % số slot`). Bốn step và bốn ô trong ảnh chỉ trùng số.

## 3. Phác ý tưởng — chưa duyệt

Thẻ preset nằm vào khoảng trống, ô chữ nhật thành hình tròn theo step.

```text
+------------------------------------------------------------------+
| 01 RAW      | 02 PROCESSING | 03 QUALITY     | 04 STORAGE       |
| MATERIAL    |               | CONTROL        | AND SHIPPING     |
+------------------------------------------------------------------+
| palette                                                          |
| Deep Marine              Built-in preset                         |
| ( o ) ( o ) ( o ) ( o )                          [ Add step ]    |
+------------------------------------------------------------------+
```

`o` là hình tròn màu. Trong phác này mỗi vòng là màu một step.

## 4. Phản biện đã nói 2026-11-26

Chưa làm bản này.

- Footer còn một việc: thêm step. Thẻ preset là hồ sơ của cả slider (tên, nhãn built-in, các slot). Hai việc đó không cùng một hàng.
- Bốn ô Deep Marine là slot của preset, không phải bốn màu độc lập. Thêm step thì số vòng và số slot lệch.
- Tab đã cho màu từng step và trạng thái đang chọn. Hàng vòng tròn lặp lại tab.
- Deep Marine là gradient. Ô khoảng 32×48 còn đọc được dải màu. Vòng tròn nhỏ làm các slot sát nhau trông như một màu, và trông như nút chọn một màu.
- Sidebar đã có **Fill preset**. Thẻ này trong canvas, nếu không bấm được, chỉ là bản sao. Nếu bấm được, là control thứ hai.

Nếu lúc 1.4.x chỗ trống vẫn khó chịu, phương án hẹp hơn để đem ra so — chưa chọn:

```text
+------------------------------------------------------------------+
| 01 RAW      | 02 PROCESSING | 03 QUALITY     | 04 STORAGE       |
+------------------------------------------------------------------+
| Deep Marine  [####] [####] [####] [####]         [ Add step ]    |
+------------------------------------------------------------------+
```

`[####]` là ô slot của preset, bo góc, giữ gradient, số ô bằng số slot chứ không bằng số step. Sửa preset vẫn ở sidebar. Màu từng step vẫn ở tab.

## 5. Lúc xem lại

Chỉ mở khi human xếp việc editor chrome của Step Slider vào một version 1.4.x. Câu hỏi lúc đó: có cần dòng tóm tắt preset trong footer không. Hình tròn theo từng step không phải phương án mặc định.

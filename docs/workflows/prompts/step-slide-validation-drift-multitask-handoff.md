# Prompt — Step Slide validation drift: nguồn drift, sửa, ngăn chặn (multitask)

**Opened:** 2026-11-26  
**Human lệnh:** chuyển giao cho multitask agent — điều tra drift từ đâu, sửa thế nào, ngăn chặn thế nào; **ưu tiên docs chính thức framework** (WordPress Block Editor), rồi mới `@wordpress/*` source/npm và repo local.

**Routing:** Audit + đề xuất có evidence; **không** bump milestone, **không** deploy, **không** `npm run build` / lint trừ human lệnh. Fix code chỉ khi kết luận drift đã chốt và human sau đó giao `CODE_NOW` implement.

**Artifacts sẵn có (đọc trước, không lặp lại suy đoán đã ghi):**

- `docs/testing/step-slide-validation-regression-ledger.md`
- `.context/PITFALLS.md` → **DP-22**
- Fix source overlay serialize: commit `470bc97` — `src/step-slide/overlay-preset.ts`, `save.tsx`, `edit.tsx`, `modules/step-slider-render/step-slider-render.php`
- Onsite khi báo lỗi: build **chưa** có `is-overlay-` trong `build/index.ts.js` → deploy lag, không chứng minh fix sai

---

Copy khối `text` dưới sang **Task orchestrator** hoặc từng sub-agent.

```text
Bạn làm việc trong D:\Github\skvn-marine.

## Mục tiêu (một câu)

Xác định **chính xác** drift nào làm `skvn-marine/step-slide` invalid trên content đã publish (minhhaifishery page 877), đối chiếu hành vi **theo tài liệu Block Editor chính thức**, đề xuất sửa tối thiểu + guardrails để không tái diễn (serialize PHP/TS, build/deploy, test).

## Thứ tự đọc repo (bắt buộc)

1. AGENTS.md — protocol, không build tự ý, command responsiveness
2. Ledger: docs/testing/step-slide-validation-regression-ledger.md
3. DP-22: .context/PITFALLS.md
4. Code contract: wp-content/plugins/skvn-marine-blocks/src/step-slide/{overlay-preset.ts,save.tsx,edit.tsx,deprecated.tsx,block.json}
5. PHP render: wp-content/plugins/skvn-marine-blocks/modules/step-slider-render/step-slider-render.php
6. Git bisect đã gợi ý trong ledger: `b80df40` → `457adb3` → `22910f4` → `470bc97` (chỉ `save.tsx` overlay + inner markup)

Convention: L0 + hàng "sửa block đã phát hành" (A5.2, A5.10) khi đụng save/deprecated. Ghi khối "Đã đọc" khi giao kết quả.

## Tài liệu framework — đọc TRƯỚC khi kết luận (bắt buộc cite URL + section)

Ưu tiên **developer.wordpress.org** Block Editor Reference (không blog/third-party):

| Chủ đề | URL chính thức (điểm vào) | Agent phải trả lời |
|--------|---------------------------|-------------------|
| Save vs edit, static serialization | https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/ | Khi nào HTML trong DB phải khớp `save()` byte-level? |
| Deprecation | https://developer.wordpress.org/block-editor/reference-guides/block-api/block-deprecation/ | `deprecated[]` giải quyết parse hay validation? Migration path khi đổi markup? |
| block.json attributes | https://developer.wordpress.org/block-editor/reference-guides/block-api/block-attributes/ | Attribute có trong JSON nhưng không còn trong save markup — ảnh hưởng validation? |
| Validation (overview) | https://developer.wordpress.org/block-editor/getting-started/fundamentals/static-dynamic-rendering/ | Static block invalid → editor UX (InnerBlocks, recovery) |
| Inner blocks | https://developer.wordpress.org/block-editor/how-to-guides/block-tutorial/nested-blocks-inner-blocks/ | "Expected attributes Array(3)… saw Array(2)" — map sang child block attrs / template |

Nếu doc chung thiếu chi tiết: đối chiếu **Gutenberg package** cùng major với project (`@wordpress/blocks`, `@wordpress/block-editor` trong plugin `package.json`) — changelog/release notes trên npm/GitHub **sau khi** đã paraphrase từ handbook. Ghi rõ version đã đọc.

**Cấm** làm premise invariant từ memory; mọi rule phải quote hoặc paraphrase có nguồn.

## Chia multitask (chạy song song, merge cuối)

### Track A — Serialize drift (overlay + wrapper markup)

- **Input:** Console diff trong ledger (save: `style="opacity:1"` + class thiếu `is-overlay-medium` vs DB).
- **Làm:** `git log -p` / `git show` trên `src/step-slide/save.tsx`, `deprecated.tsx`, plans 079/081/086 (chỉ section save/overlay).
- **Deliverable:**
  - Bảng: commit | thay đổi serialize | content DB phase 1 vẫn giữ gì | validation pass/fail theo handbook
  - Một dòng **root cause** có file:line
  - Xác nhận `470bc97` + helper `overlay-preset.ts` có khớp deprecated `saveOverlayPresetClass` khi opacity=100 không (diff logic, không chỉ grep)

### Track B — Framework semantics (validation + deprecated)

- **Input:** DP-22 giả thuyết 1–4.
- **Làm:** Đọc handbook (bảng trên); tóm tắt pipeline: parse blocks → validate current save → khi nào deprecated chạy → khi nào "Attempt Block Recovery".
- **Deliverable:**
  - Flow diagram ngắn (mermaid hoặc bullet) **chỉ** dựa trên doc
  - Trả lời: "Đổi class overlay mà không bump deprecated có đủ không?" — có/không + cite
  - Checklist deploy: sau fix save, editor vẫn cần recovery/save lại không?

### Track C — InnerBlocks "Array(3) vs Array(2)" + autosave 500

- **Input:** Ledger §B, §C; `edit.tsx` template `STEP_SLIDE_TEMPLATE`; `save.tsx` `InnerBlocks.Content`.
- **Làm:**
  - Map message validation tới block con cụ thể (heading/paragraph/buttons) — DevTools hoặc parse sample từ ledger nếu có
  - Tách symptom: overlay invalid **có gây** inner validation cascade không (hypothesis, cần cite framework + evidence)
  - Autosave 500: **không đoán** PHP fatal — liệt kê điều kiện cần human (`debug.log`, response body); ghi nếu invalid blocks đã biết gây REST 500 trên WP version X (chỉ nếu có doc/issue cite được)
- **Deliverable:** P0 human evidence list + P1 code paths nếu tìm thấy trong repo (REST, block parser)

### Track D — Ngăn chặn (prevention)

- **Làm:** Rà `tools/tests/quick-verify-1.3.25.mjs` và đề xuất test **serialization contract** (golden snapshot): given attrs `{ overlayPreset: medium, overlayOpacity: 100 }`, `save()` HTML phải chứa `is-overlay-medium` và **không** `style="opacity:1"`.
- Đề xuất quy trình (không implement trừ lệnh):
  - Pre-merge: assert save output vs fixture từ `deprecated.tsx` / published sample
  - Post-build: grep `build/index.ts.js` for `is-overlay-`
  - Release: deploy checklist pointer tới ledger §Deploy vs code fix
- **Deliverable:** 3–5 guardrails có owner (plugin vs human deploy), file path cụ thể nếu thêm test

## Merge report (một agent tổng hợp)

Format bắt buộc:

1. **Drift map** — overlay | inner attrs | PHP render | build onsite (mỗi dòng: status fixed/pending/won't fix)
2. **Root cause** — ranked, có commit + handbook cite
3. **Fix hiện tại** — `470bc97` đủ chưa; còn gap nào (inner, 500, CSS editor "cắt đôi")
4. **Human actions** — deploy, hard refresh, block recovery, save page, log autosave (copy từ ledger, bổ sung nếu Track C có mới)
5. **Prevention** — test/CI + rule 1–3 cập nhật DP-22 hoặc proposal mới
6. **Không làm** — items ledger §Không thuộc scope cho đến khi validation PASS

## Files được phép sửa (chỉ khi human sau đó giao implement)

- `src/step-slide/*`, `modules/step-slider-render/*`, `tools/tests/*`, `docs/testing/*`, `.context/PITFALLS.md` (pitfall evidence only)

## Files cấm

- `wp-content/themes/generatepress/**`
- Bump `block.json` version / milestone metadata không có lệnh
- Sửa `deprecated.tsx` save snapshots để "khớp save mới" (A5.10 — cấm trong file)

## Agent không được

- Claim runtime PASS onsite
- Retry WSL build khi treo — đưa lệnh cho human:
  source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/skvn-marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
- Commit trừ human lệnh

## Subagent launch hint (Cursor Task)

| Task description | Model hint | Diff |
|------------------|------------|------|
| Track B Framework | explore + WebFetch handbook URLs | branch or uncommitted |
| Track A Git serialize | explore | git log save.tsx |
| Track C Inner + REST | generalPurpose | uncommitted |
| Track D Tests/guards | generalPurpose | quick-verify + step-slide |

Orchestrator đọc cả bốn output; giải quyết mâu thuẫn bằng handbook > package.json version > repo source.
```

---

## Human — sau khi agent xong

- Deploy bundle có `470bc97` + verify Network `index.ts.js`
- Chạy merge report checklist trên page 877
- Gửi lại autosave response / `debug.log` nếu 500 còn
- Lệnh commit docs: chỉ khi human muốn ghi nhận handoff + cập nhật ledger status
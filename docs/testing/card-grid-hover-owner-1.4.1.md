# Runbook — Hover Owner Unification (Option C) — 1.4.1

Ngày tạo: 2026-12-30
Plan: `~/.commandcode/plans/card-grid-hover-owner-unification.md` (mirror `.context/planning/128_VER_1_4_1_HOVER_OWNER_UNIFICATION_EXECUTION_PLAN.md`)
Nghiên cứu: `docs/ideations/cards/marine-blocks-hover-owner-conflict-research-2026-12-30.md`
Trạng thái: **Chưa làm** — source mới implement, chưa build/onsite.

## 0. Mục tiêu kiểm chứng

Một owner cho hover trên Card:
- Grid `lift-border` bật → Grid owns transform (−6px) + border + shadow + transition.
- Grid `none` / ngoài grid → Card `hover-lift` owns transform (−0.35rem, 200ms) bằng pure CSS (không cần view script).
- Editor preview ≡ frontend (mọi case).

## 1. Chuẩn bị

1. Build + lint (human chạy):
   ```bash
   source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
   ```
2. Deploy plugin lên runtime. 4 fixture trang/editor:
   - **F1:** Card `hover-lift` standalone (ngoài grid).
   - **F2:** Grid `hoverPreset = none` chứa Card `hover-lift`.
   - **F3:** Grid `hoverPreset = lift-border` chứa Card `hover-lift` + Card thường + Card editorial + Card fade-up (entrance on-scroll).
   - **F4:** Grid `lift-border` với Card bọc trong `core/group`.

## 2. Kiểm tra

### HOV-01 — Grid owns khi lift-border bật (F3)

Hover Card hover-lift trong F3 (desktop, pointer thật):
- Computed `transform` = `translateY(-6px)` **cả editor canvas lẫn frontend** (mở editor iframe + frontend, DevTools).
- `border-color`, `box-shadow` đổi; transition-property gồm cả 3.

Pass: hai surfaces cùng giá trị; không lệch -5.6px legacy.

### HOV-02 — Card owns ngoài grid / grid none (F1, F2)

Hover F1 và F2:
- Computed transform = `translateY(-0.35rem)` ≈ −5.6px, cả editor lẫn frontend.
- **Không cần class `skvn-motion-active`** trong DOM để có transform (pure CSS) — kiểm DOM editor iframe có `data-skvn-motion="hover-lift"` trên wrapper.

### HOV-03 — Transition một owner (F3)

Computed `transition-property` của Card hover-lift trong F3: gồm `border-color, box-shadow, transform` (grid rule), duration 220ms.
- F1/F2: transition chỉ `box-shadow, transform` 200ms (parity legacy).
- Card fade-up trong F3: entrance animation vẫn 450ms (class `.skvn-motion-ready` còn; grid rule có `:not(.skvn-motion-ready)`).

### HOV-04 — Devices (F1 variant)

Editor: Card hover-lift tắt cả 3 device → DOM `data-skvn-motion-devices=""` → hover frontend/editor không lift (đúng ý), không warning im lặng (help text này ở Motion panel chỉ khi grid owns — devices case ghi ở runbook này là hành vi chấp nhận).
Bật từng device → lift theo MQ: desktop ≥1024, tablet 768–1023, mobile ≤767 (resize canvas iframe để preview từng dải).

### HOV-05 — Reduced-motion (F1, F3)

Emulate `prefers-reduced-motion: reduce`:
- Computed transform khi hover = `none` (cả card rule `:hover { transform: none }` lẫn grid rule reduced-motion).
- Border/shadow vẫn đổi nhưng không animate (`transition: none`).

### HOV-06 — Touch / no-hover (mobile viewport thật hoặc emulate)

Không sticky lift; card tương tác bình thường; tap đi thẳng.

### HOV-07 — Không validation error trên nội dung cũ

Mở editor một trang có Card hover-lift đã lưu từ build trước (hoặc tạo markup legacy bằng code editor): không báo "block contains unexpected content". Save markup không đổi — kiểm serialized markup trước/sau giống nhau.

### HOV-08 — Theme active + theme inactive

- Theme SKVN active: hover owner đúng (F3).
- Tạm deactivate theme (hoặc test trên block theme nếu có): hover vẫn hoạt động (card-chrome standalone). Kiểm tie với theme duplicate `.skvn-card` rules — plugin rule thắng.

### HOV-09 — core/group giữa grid và card (F4)

Hover card trong group: transform −6px (grid descendant selector match), không lift đôi, không lệch editor/frontend.

### HOV-10 — Inspector guard (F3)

Editor: chọn Card trong grid lift-border → Motion panel:
- Option "Hover lift" disabled.
- Help text: "Grid hover (Lift + border) owns hover in this grid. Card hover lift is ignored here."
- Áp cho mọi variant (default/featured/process/pricing/editorial).
- Card ngoài grid / trong grid `none`: option bình thường, không help.

Lưu ý: card đã có `hover-lift` từ trước, sau đó grid bật lift-border → attribute giữ nguyên, chỉ bị ignore ở frontend (tắt grid preset khôi phục). Không tự xóa attr.

### HOV-11 — Entrance + pricing transition (review F4 2027-01-01)

Frontend, grid không bật hover, giảm motion **tắt**: card **pricing** có entrance `fade-up` → khi cuộn tới, card fade + trượt lên trong ~450ms (computed `transition` gồm `opacity 450ms ease-out, transform 450ms ease-out, box-shadow 200ms ease`); hover → shadow đổi trong 200ms. Trước fix, rule pricing transition (0,2,0) trong card-chrome (load sau motion.css) đè transition entrance cùng tier → card hiện tức thì. Giảm motion **bật**: `transition` rỗng.

## 3. Fixtures cần lưu markup

Ghi serialized markup của F1–F4 trước/sau để làm evidence HOV-07.

## 4. Kết quả

| ID | Trạng thái | Evidence |
|---|---|---|
| HOV-01 | Chưa làm |  |
| HOV-02 | Chưa làm |  |
| HOV-03 | Chưa làm |  |
| HOV-04 | Chưa làm |  |
| HOV-05 | Chưa làm |  |
| HOV-06 | Chưa làm |  |
| HOV-07 | Chưa làm |  |
| HOV-08 | Chưa làm |  |
| HOV-09 | Chưa làm |  |
| HOV-10 | Chưa làm |  |
| HOV-11 | Chưa làm |  |

Human PASS/fail + ghi chú là bằng chứng hợp lệ (quy ước đã chốt 1.4.0).

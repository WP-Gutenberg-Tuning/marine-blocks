# Plan — Marine Blocks Card Grid Align Contract

Ngày: 2026-12-25
Phạm vi: Card Grid Normal/Wide/Full contract (full proposal).
Milestone: 1.4.0 (scope addition).
Spec nguồn: `docs/ideations/cards/marine-blocks-card-grid-align-contract-research-proposal-2026-12-25.md`
Plan liên quan: Stage 1 `122_VER_1_4_0_CARD_GRID_STAGE_1_PLAN.md`, Stage 2 `123_VER_1_4_1_CARD_GRID_STAGE_2_PLAN.md`.

## 1. Mục tiêu

Cho `marine-blocks/card-grid` tham gia Normal/Wide/Full như một section block:

- Thêm `supports.align: ["wide", "full"]` (không left/right/center).
- Generic Card Grid mới chèn default `Wide`; grid cũ không bị đổi.
- CSS width contract đúng contentSize/wideSize/full-bleed ở cả editor và frontend.
- Inspector tách width (Normal/Wide/Full) khỏi layout preset (columns per row).
- Chuẩn bị align contract cho Proof Strip Stage 2 và các variation tương lai.

## 2. Files cần sửa

| File | Mục đích |
|---|---|
| `wp-content/plugins/marine-blocks/src/card-grid/block.json` | Thêm `supports.align`, variation default Wide/Narrow |
| `wp-content/plugins/marine-blocks/src/card-grid/edit.tsx` | Nhận `align`, Inspector summary, help nút khi bị giới hạn parent |
| `wp-content/plugins/marine-blocks/src/card-grid/save.tsx` | Đưa `align` vào type; giữ class generation hiện có |
| `wp-content/plugins/marine-blocks/assets/css/card-chrome.css` | Width contract normal/wide/full + alignfull GP reset |
| `docs/testing/card-grid-align-contract-1.4.0.md` (mới) | Runbook onsite/evidence |

Không sửa `themes/generatepress/**`, không đổi plugin identity, không tự gán milestone mới.

## 3. Data model / legacy safety

`src/card-grid/block.json`:

```json
{
  "supports": {
    "html": false,
    "align": ["wide", "full"]
  }
}
```

`align` do core supports tự sinh attribute string; không khai báo enum tay trừ khi TS cần. Không dùng left/right/center — Card Grid là section layout.

Default policy:

- Absent `align` (grid cũ) = legacy = Normal. Không đổi output.
- Không đặt `align` default trong schema vì sẽ kéo grid cũ về Wide khi re-save.
- Generic new insert default Wide qua block variation (`isDefault: true`), không qua schema default.
- Variation Proof Strip Stage 2 đặt `align: "wide"` (đã ghi plan 123 §6); plan này chỉ cung cấp attribute + policy.

## 4. Variation default (full proposal)

Thêm vào `block.json`:

```json
"variations": [
  { "name": "wide", "title": "Card Grid", "isDefault": true, "attributes": { "align": "wide" } },
  { "name": "narrow", "title": "Card Grid (Narrow)", "attributes": { "align": "normal" } }
]
```

Rules:

- `wide` là default → chèn mới ra `alignwide`.
- `narrow` cho bài viết/nhúng cột hẹp, `align: normal`.
- Legacy grid không có variation identity, không bị đổi.
- Phải check inserter LBL-* (plan 119): variation không làm rơi Card Grid khỏi nhóm Marine Layout, không tạo tên trùng gây nhầm.
- Variation Proof Strip/Species/Process không đăng ký ở plan này (Stage 2/future); khi có, chúng đặt `align: "wide"` theo policy này.

## 5. CSS width contract

Hiện trạng `assets/css/card-chrome.css` dòng 18–25 đang set `margin-inline: auto; max-width: var(--skvn-wide-width, 1200px); width: 100%;` — hard cap này sẽ chặn alignwide/alignfull. Sửa như sau:

- Normal (không align hoặc `alignnone`): `width:100%`, không tự cap cứng; parent constrained (contentSize) là owner.
- Wide (`.skvn-card-grid.alignwide`): `max-width: var(--wp--style--global--wide-size, var(--skvn-wide-width, 1200px)); margin-inline: auto;` chỉ làm fallback khi core constrained rule absent; không đè core bằng specificity cao hơn.
- Full (`.skvn-card-grid.alignfull`): bỏ `width:100%`/`max-width` của base để không phá breakout negative-margin; inner content padded theo root-padding tokens và capped wideSize trừ khi thiết kế full-bleed rõ ràng.
- Neutralize GeneratePress alignfull descendant: thêm reset plugin `.skvn-card-grid.alignfull { box-sizing:border-box; margin-left:0; margin-right:0; max-width:none; }` specificity ≥ GP `(0,3,1)` — theo DP-12 và `docs/standards/css-layout-safety-contract.md`. Theme SKVN không nằm trong zip plugin.
- Mobile/tablet: alignwide/alignfull không tràn ngang; gutter ≥ page gutter; `.skvn-card-grid--mobile-*` giữ nguyên.

Specificity trần: layout rule không vượt contract; hover/motion không đụng ở plan này.

## 6. Editor UI

- Toolbar hiện Normal/Wide/Full qua core align control (do supports.align tự thêm).
- Inspector summary (PanelBody `Layout` hoặc dòng help) hiển thị tách biệt:
  - Width: `Normal | Wide | Full`
  - Layout: `4 cards · Layout 4/2/1` (columns per row, không phải width)
- `getCardGridClassName` giữ nguyên các modifier columns/mobile/gap/cardStyle/inset/contentAlign/equalHeights/surface/hover; `align` do `useBlockProps` merge.
- Nếu grid nằm trong Column/Group hẹp, editor help cảnh báo Wide không thể vượt parent trừ khi parent cho breakout (dùng `getBlockRootClientId`/layout info nếu có sẵn; không code hệ thống layout mới).
- Canvas cập nhật width ngay khi đổi Normal/Wide/Full, không cần save.

## 7. Implementation order

1. Đọc `docs/standards/css-layout-safety-contract.md` + `docs/standards/gutenberg-block-extension-css-contract.md` (bắt buộc trước CSS layout).
2. Thêm `supports.align` + `variations` vào `block.json`.
3. Cập nhật type `align` trong `edit.tsx` / `save.tsx`; thêm Inspector summary + help.
4. Sửa CSS width contract trong `card-chrome.css`; thêm alignfull GP reset.
5. Tạo runbook `docs/testing/card-grid-align-contract-1.4.0.md`.
6. Build + PHP lint theo workflow hiện tại (human chạy).
7. Onsite verify theo runbook, gồm Home proof strip comparison và classic/block theme.

## 8. Verification / acceptance

Runbook ghi exact setup, steps, expected, pass/fail, evidence.

| ID | Nhóm | Kiểm tra | Evidence |
|---|---|---|---|
| AC-UI-01 | Editor UX | Toolbar có Normal/Wide/Full; insert mới default Wide | Editor screenshots |
| AC-UI-02 | Editor UX | Đổi Normal/Wide/Full canvas đổi ngay, không save | Editor capture |
| AC-UI-03 | Editor UX | Inspector summary tách width khỏi layout preset (cards per row) | Editor screenshots |
| AC-UI-04 | Editor UX | Grid trong Column/Group hẹp có help giới hạn width | Editor capture |
| AC-UX-01 | Block UI | New insert Wide ≈ wideSize (~1100–1200px) desktop | Frontend measure |
| AC-UX-02 | Block UI | Switch Wide→Normal thu về contentSize; Normal→Full breakout không tràn | Frontend measure |
| AC-UX-03 | Block UI | Legacy grid width giữ nguyên tới khi user đổi align | Before/after |
| AC-TECH-01 | Technical | alignwide/alignfull class lưu đúng, content Card không đổi | Saved markup fixtures |
| AC-TECH-02 | Technical | CSS không hard cap chặn wide; không double-wide khi nested Group alignwide | Computed style |
| AC-TECH-03 | Technical | Mobile/tablet không horizontal scroll, gutter giữ | Viewport evidence |
| AC-TECH-04 | Technical | Classic theme (SKVN/GeneratePress) alignwide honored; alignfull GP reset hoạt động | DevTools |
| AC-TECH-05 | Technical | Block theme (Wave Tuning) dùng core layout wideSize | DevTools |
| AC-TECH-06 | Technical | Fixtures legacy/current/nested Group/narrow Column | Fixture markup |

## 9. Out of scope

- Variation Proof Strip/Species/Process (Stage 2/future).
- `align` left/right/center.
- Thay Proof Strip Tailwind trên Minh Hai Home (sau khi align + Stage 2 ổn).
- Responsive profile/auto-fit, card-count controller, layout preset library.
- CSS class rename `.skvn-card-grid` → `.marine-card*`.

## Addendum 2026-12-25 — Decisions applied

Các quyết định áp thẳng, human chỉ phản đối nếu muốn đổi.

### D1. Default Wide qua variation, không schema default

Generic default `Wide` dùng block variation `isDefault`, không đặt `align` default trong schema để legacy grid không bị re-save sang Wide.

### D2. Width owner

Parent constrained layout là owner của Normal; core alignwide/alignfull là owner của Wide/Full. Plugin CSS chỉ fallback + GP reset, không đè core bằng specificity cao hơn.

### D3. Proof Strip align policy

Stage 2 Proof Strip variation (plan 123 §6) phải đặt `align: "wide"`. Plan này không đăng ký variation đó; chỉ chuẩn bị `supports.align` và policy.

### D4. Inserter regression gate

Thêm variation phải check LBL-* (plan 119) trước khi coi PASS: Card Grid vẫn thuộc Marine Layout, không tên trùng gây nhầm.

## Implementation log 2026-12-25

- `src/card-grid/block.json`: thêm `supports.align: ["wide","full"]`; variation `wide` (`isDefault`, `align:"wide"`) + `narrow` (không `align` → normal). Narrow không dùng giá trị `align:"normal"` vì core không có enum đó.
- `src/card-grid/edit.tsx`: thêm `align` vào type; Inspector `Layout` có dòng Summary `Width · Desktop N · Mobile M`, help ghi rõ width do toolbar, columns là cards per row.
- `src/card-grid/save.tsx`: thêm `align` vào type; `useBlockProps.save` tự merge class `alignwide`/`alignfull`.
- `assets/css/card-chrome.css`: tách cap width về `:not(.alignwide):not(.alignfull)` để giữ legacy; thêm `.skvn-card-grid.alignwide` (dùng `--wp--style--global--wide-size` fallback `--skvn-wide-width`); thêm GP reset `.skvn-card-grid.alignfull` specificity ≥ `(0,3,1)`.
- Runbook: `docs/testing/card-grid-align-contract-1.4.0.md`.
- Chưa chạy `npm run build` / `php -l`; human chạy lệnh build theo workflow. Acceptance AC-* vẫn Chưa làm cho tới khi onsite evidence thu thập.

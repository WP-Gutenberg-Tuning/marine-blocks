# Agent workflow — Hotfix editor crash không được đổi UI chrome đã ship

**Status:** ACTIVE — cải tiến workflow (human 2026-11-25)  
**Case study:** Marine Blocks sidebar tab icon shift + dashicon “cây bút” (`22370c2` / DP-20)  
**Đọc kèm:** `AGENTS.md` § Agent response routing; `.context/PITFALLS.md` **AP-16**, **DP-20**; plan [080](.context/planning/080_FUTURE_CANDIDATE_MARINE_BLOCKS_SIDEBAR_ICON_STATES_PLANNING.md); `docs/testing/marine-blocks-sidebar-icon-states.md` (nếu có)

---

## 1. Tóm tắt

| | |
|---|---|
| **Triệu chứng human** | Tab Marine Blocks từ logo 24×24 → dashicon giống cây bút; mở sidebar icon nhảy (shift). |
| **Commit gây regression** | `22370c2` — `fix(editor): block Options React #130 on vipafood` (2026-11-24). |
| **Dòng gây regression** | `icon = isOpen && iconUrl ? MarineBlocksSidebarIcon : 'admin-customizer'` |
| **Trước đó (đúng)** | `42fecd2` + parent: `iconUrl ? MarineBlocksSidebarIcon : 'admin-customizer'` (luôn brand khi có URL). |
| **Sửa source** | 2026-11-25 — gỡ `isOpen &&` trên `icon`; giữ lazy `PostDesignSidebarPanels` + `useThemeDesign` trên shell. |

---

## 2. Vì sao agent làm vậy (không phải “lỗi ngây thơ”)

1. **Pressure onsite:** vipafood, bấm block ⋮ → React **#130**; bisect gợi ý plugin Marine design sidebar.
2. **Giả thuyết:** `MarineBlocksSidebarIcon` + hooks sidebar re-render mỗi lần editor update → có thể góp phần #130 khi mở menu.
3. **Workaround nhanh:** Chỉ mount custom icon khi `getActiveGeneralSidebarName() === 'skvn-marine-design/design'` — còn lại string dashicon (không component).
4. **Cùng lượt đúng:** Lazy children sidebar (`isOpen ? <Panels /> : null`) — tách mount nặng khỏi shell; ghi DP-20.

**Điểm lệch:** Agent **gộp** “giảm hook khi đóng” với **surface user nhìn 100% thời gian** (tab pin khi sidebar đóng). Tab đóng = trạng thái mặc định; đổi icon ở đó = regression UX rõ, không có acceptance.

---

## 3. Cơ chế kỹ thuật (tại sao human thấy shift)

```text
Sidebar đóng  →  PluginSidebar prop icon = 'admin-customizer'  →  Dashicon metrics (WP core)
Sidebar mở   →  icon = MarineBlocksSidebarIcon  →  <span 24×24> + 3× <img absolute>
```

- Hai **loại** icon khác bounding box / baseline trên rail editor.
- Toggle mở/đóng = **swap prop type** (string vs component) — layout jump.
- Plan 080 CSS (hover/selected) chỉ áp khi custom component mount — đóng = không có `.skvn-marine-sidebar-icon`.

`useSelect` trong icon **không** cần gate `isOpen` để an toàn #130 nếu đã lazy panel và tách `useEntityProp` product (DP-20 các case khác).

---

## 4. Phân rã fix đúng (giữ DP-20, bỏ regression)

| Mức | Giữ sau DP-20? | Ghi chú |
|-----|----------------|---------|
| Lazy `PostDesignSidebarPanels` | Có | Giảm work khi đóng |
| `useThemeDesign` trên shell (draft) | Có | Product requirement |
| `useEntityProp` chỉ trong shell `postType === product` | Có | #130 page/post |
| Runtime wrappers (`plugin-sidebar.tsx`, asset.php) | Có | Deploy gap |
| **`isOpen &&` trên `icon`** | **Không** — rollback | Chrome đã ship plan 080 |

**Invariant mới (đề xuất workflow):** Hotfix crash **không đổi** prop user-visible (icon, label, vị trí tab) trừ khi human approve hoặc có test ISB-* / screenshot trước-sau.

---

## 5. Cải tiến workflow cho Agent (đề xuất)

### 5.1 Trước khi sửa (ASK nội bộ hoặc ghi 3 dòng trong reply)

1. **Surface map:** Human mô tả UI nào? (block ⋮ ≠ sidebar tab ≠ document panel) — xem bảng surface DP-20.
2. **Baseline:** `git show parent:path` hoặc plan acceptance — chrome trước commit là gì?
3. **Hypothesis tier:** “giảm re-render” ≠ đã chứng minh component X là #130 — cần bisect/unregisterPlugin.

### 5.2 Khi implement hotfix

- Tách **crash fix** (mount guard, wrapper resolve-at-render) khỏi **de-mount chrome** (icon, title).
- Nếu phải tạm tắt feature: prefer `return null` **cả plugin** với feature flag, không half-state icon khác hẳn.
- Mọi thay đổi `PluginSidebar` `icon` / `title` → grep plan 080 + runbook icon states.

### 5.3 Sau implement (trước “xong”)

| Check | Cách |
|-------|------|
| Tab sidebar **đóng** | Cùng icon/label như commit feature gốc? |
| Mở/đóng 3 lần | Không swap dashicon ↔ img? |
| Block ⋮ | Vẫn test #130 (human hoặc bisect script DP-20) |
| Commit message | Ghi **trade-off** nếu cố ý đổi chrome |

### 5.4 Pitfall doc

- Ghi **AP-*** nếu lỗi quy trình agent; cập nhật **DP-*** với `[CORRECTED]` trên phần Fixed sai, không xóa dòng cũ.

---

## 6. Acceptance tối thiểu (editor chrome)

Gắn vào mọi task “fix React #130 / sidebar / PluginSidebar”:

- [ ] **ISB-CHROME-01:** Sidebar đóng — tab Marine Blocks = `marine-blocks.svg` (hoặc baseline plan), không `admin-customizer` khi `iconUrl` có.
- [ ] **ISB-CHROME-02:** Hover/selected theo plan 080 không regress.
- [ ] **ISB-CHROME-03:** Block ⋮ không #130 (page + product nếu trong scope).
- [ ] **ISB-CHROME-04:** Theme Design draft giữ khi đóng sidebar (regression DP-20 gốc).

---

## 7. Evidence index

| Artifact | Vai trò |
|----------|---------|
| Commit `22370c2` | Introduce `isOpen &&` on icon |
| Commit `42fecd2` | Plan 080 hover/selected + always custom icon |
| `src/design-sidebar/index.tsx` | Owner icon prop |
| `docs/workflows/agent-ui-layout-collaboration-method.md` | State Delta / prove onsite — áp dụng tương tự cho **editor chrome** |

---

## Changelog

| Date | Note |
|------|------|
| 2026-11-25 | Tạo từ human review icon shift sau DP-20; source revert `isOpen` gate on icon |
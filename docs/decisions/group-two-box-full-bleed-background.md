# Group — hai hộp: nền tràn ngang, content giữ max-width

**Date:** 2026-12-03  
**Status:** ACTIVE  
**Milestone:** V1 / 1.4.0 (recipe + pattern; không đổi Marine Blocks core)  
**Supersedes (phần product hóa):** chỉ mục “island pattern deferred” trong `docs/testing/group-island-width-1.3.20.md` §3.3 — pattern theme thay cho chờ island block.

> **Tóm tắt:** Màu nền Core Group luôn tô **đúng hộp của block**. Muốn nền chạm hai mép canvas mà chữ/grid vẫn 1200px → **hai hộp**: hộp ngoài `alignfull` (paint), hộp trong `layout: constrained` + measure 1200px (hoặc con `alignwide`). Không dùng plugin “canvas color”, không `100vw` bleed.

**Human 2026-12-03 — chốt phương án B (Core / pattern):** Không làm Wide một block + pseudo bleed (A) và không mở attribute `bleedBackground` (C). Sản phẩm = pattern + recipe §4; toolbar **Full** cho hộp có nền, measure 1200px qua constrained / Wide con. So sánh wp.org: [Layout (`theme.json`)](https://developer.wordpress.org/themes/global-settings-and-styles/settings/layout/), [Pattern structure](https://developer.wordpress.org/news/2024/03/pattern-design-tips-and-tricks-for-developers/), [Group + inner content width](https://learn.wordpress.org/lesson/designing-with-the-group-block/).

**GeneratePress:** stack hiện tại vẫn GP + child — mục §3.3 chỉ tham chiếu lịch sử. Human chuẩn bị **bỏ GP** hoặc **root theme khác**; khi đổi, bỏ/neutralize từng bước rule GP-specific trong `style.css` (`.alignfull` reset), không sửa `themes/generatepress/**`.

---

## 1. Vấn đề

Human đã căn đúng chữ/card trong band (~1200px) nhưng nền palette (`has-skvn-sky-50-background-color`) chỉ phủ hộp **Wide** — hai gutter trắng hai bên.

Class như:

```text
wp-block-group alignwide … is-layout-constrained
```

→ hộp block tối đa `--skvn-wide-width` (1200px). Rule `.has-skvn-sky-50-background-color` chỉ gán `background-color` (preset theme.json); **không** đổi width. Lỗi gán nhầm cho plugin đã ghi pitfall **DP-24** (`.context/PITFALLS.md`).

---

## 2. Mô hình hai hộp (two-box)

```text
┌─────────────────────────────────────────────────────────────── canvas / entry-content
│  HỘP NGOÀI — core/group, alignfull, background, padding dọc
│  width: 100% SKVN canvas (không phải 100vw)
│  ┌──────────────────────────────── 1200px (measure) ────────────────────────────┐
│  │ HỘP TRONG — constrained layout (+ alignwide cho block cần wideSize)        │
│  │ heading, paragraph, category grid, collection…                             │
│  └─────────────────────────────────────────────────────────────────────────────┘
└───────────────────────────────────────────────────────────────
```

| Tầng | Owner | Alignment / layout | Nền | Measure nội dung |
|------|--------|-------------------|-----|------------------|
| Ngoài | `core/group` | **Full** | Core background / gradient | 100% canvas |
| Trong | Con của Group | **Constrained** (mặc định) hoặc **Wide** từng block | Không bắt buộc | `contentSize` 760px (chữ) hoặc override 1200px; grid → **Wide** hoặc band `contentSize: 1200px` |

**Luật bất biến (mọi theme):** background = box của element đó. Không có “kéo màu ra ngoài box” trừ thêm pseudo-element / layer thứ hai — SKVN **không** dùng hack đó cho band marketing; dùng đúng hộp ngoài Full.

Contract width SKVN: `docs/standards/css-layout-safety-contract.md` (Container Nesting, island recipe).

---

## 3. Tham chiếu theme / page builder (đọc 2026-12-03)

Các nguồn dưới đây là **cùng mô hình hai tầng**, khác tên control và default.

### 3.1 Elementor — Container / Section (Boxed)

| Nguồn | Ghi chú |
|-------|---------|
| Elementor Help — *Define container layout* (Layout → Content Width) | Đọc trước đây cho `docs/testing/group-island-width-1.3.20.md` §4.2 |
| Elementor source `assets/dev/scss/frontend/_container.scss` (nhánh `main`) | Box ngoài `width: var(--width)` (thường 100%); `.e-con-inner` `max-width: var(--content-width)` |

**Boxed (default):** container ngoài chiếm full available width (parent = viewport → nền tràn); **content width** nằm ở **element con** (`.e-con-inner`), không đổi width container.

**Full Width + Width 1200:** nền **cũng** dừng 1200px — tương đương Gutenberg Group **Wide**, không phải island hai hộp.

**Stretch Section** (Section legacy): ép section full page width — tương đương vai trò **alignfull** trên canvas đủ rộng.

### 3.2 WordPress Core — Block themes & `layout.php`

| Nguồn | Ghi chú |
|-------|---------|
| `wp-includes/block-supports/layout.php` (~353–366, ~586–608) | Constrained: con không align → `max-width: contentSize`; `.alignwide` → `wideSize`; `.alignfull` trong group → `max-width: none` |
| Block themes **Twenty Twenty-Four**, **Twenty Twenty-Five** (`theme.json` `contentSize` / `wideSize`) | Pattern section thường: Group alignfull + inner constrained — cùng geometry, token khác SKVN |

Core **không** tách “background layer”; Full Group + constrained children là bản native của “Boxed”.

### 3.3 GeneratePress (transitional — không mở rộng)

| File (runtime site) | Rule | Ý nghĩa |
|---------------------|------|---------|
| `generatepress/assets/css/main.css` ~475–480 | `.no-sidebar .entry-content .alignfull { margin-left: calc(-100vw/2 + 100%/2); max-width: 100vw; }` | Bleed bằng **viewport math** — **không** làm chuẩn SKVN |
| Cùng file ~1292–1296 | `.full-width-content .entry-content .alignwide { margin-left: 0; max-width: unset; }` | Wide không escape container |

SKVN **không** copy GP `100vw` bleed: scrollbar + contract A9 (`docs/standards/css-layout-safety-contract.md`). Trên canvas: `body.skvn-full-width-canvas … .alignfull` → `width: 100%; margin: 0` (chồng lên GP tạm thời).

**Hướng human 2026-12-03:** GP là nợ triển khai, không phải pattern đích. Sau khi đổi parent/FSE theme: xóa phụ thuộc GP margin bleed; island chỉ còn Core B + `theme.json` layout. Audit nested +80px cũ: `docs/decisions/group-island-windpress-stopgap-1.3.20.md`.

### 3.4 SKVN Marine child theme

| Artifact | Vai trò |
|----------|---------|
| `theme.json` — `contentSize` 760px, `wideSize` 1200px | Measure global; chữ mặc định 760 trong band |
| `style.css` — `.skvn-full-width-canvas .entry-content > *` / `> .alignwide` / `.alignfull` | Clamp top-level; Full → 100% canvas |
| `assets/css/full-width-canvas-editor.css` | Mirror canvas trong editor. Direct child là `.wp-block[data-align]` (không phải `.alignfull`). Full root bù `padding-left: 64px`; Group bên trong `width: 100%` để nền phủ wrapper. Measure 1200px vẫn do `layout.contentSize`, không do file này |
| Page meta `_skvn_full_width_canvas` | Precheck: Full chỉ tràn tới biên entry-content |

### 3.5 Đã loại bỏ — không dùng cho bài toán này

- Plugin **Group Canvas Color** (plan 111, decision canvas color) — đã drop 2026-12-03; paint thuộc core Group + alignment.
- WindPress stopgap `.skvn-island-group` — DORMANT (`docs/decisions/group-island-windpress-stopgap-1.3.20.md`).

---

## 4. Recipe editor (thủ công)

1. **Trang:** bật Full width canvas (Page display).
2. **Group** (hộp ngoài): toolbar → **Full**; Background = palette (vd. SKVN Sky 50); padding dọc theo design.
3. **Layout Group:** giữ **Constrained**.
4. **Nội dung** (hộp trong) — chọn một:
   - **A — Band grid 1200 một lần:** trong Code editor / pattern, set  
     `"layout":{"type":"constrained","contentSize":"1200px","wideSize":"1200px"}`  
     trên cùng Group Full → mọi con không align đều 1200px.
   - **B — Hai measure:** heading/paragraph mặc định 760; Category Grid / Collection → toolbar **Wide** hoặc sidebar Content width Wide.
5. **Đánh giá nền tràn:** ưu tiên **frontend / Preview**, không chỉ editor iframe (offset 64px — `full-width-canvas-editor.css`).

---

## 5. Product hóa theme — pattern

| Pattern | Slug | Mô tả |
|---------|------|--------|
| SKVN Section Band (wide content) | `skvn-marine/section-band-wide-content` | Group `alignfull`, `backgroundColor` sky-50, `layout.constrained` + `contentSize`/`wideSize` **1200px**, placeholder heading + paragraph |

File: `wp-content/themes/skvn-marine/patterns/section-band-wide-content.php`.

Chèn pattern → thêm block plugin (Category Grid, …) **bên trong** Group; không bọc thêm Group Wide bên ngoài.

---

## 6. Acceptance (human)

- [ ] Frontend: nền sky chạm hai mép vùng canvas (body `skvn-full-width-canvas`).
- [ ] Heading + grid vẫn ~1200px canh giữa; không grid nhô +80px (nested GP bleed — xem runbook island nếu tái hiện).
- [ ] DevTools: Group ngoài có `alignfull`; **không** chỉ `alignwide` nếu cần nền tràn.
- [ ] `document.documentElement.scrollWidth <= clientWidth` (không scroll ngang do layout).

Runbook geometry cũ vẫn dùng được: `docs/testing/group-island-width-1.3.20.md` §3, §5.

---

## 7. Tension / không làm

| Không | Lý do |
|-------|--------|
| **A** — Group **Wide** + `::before` nền full | Ngoài layout API Core; tech debt cao; human đã bác 2026-12-03 |
| **C** — Wide + class/attr bleed tùy biến | Extension SKVN, không pattern wp.org; chỉ xem lại nếu Core không đủ sau đổi theme |
| Một Group **Wide** kỳ vọng nền tràn | Semantics Core: wide = `wideSize` box; nền full = **Full** (hoặc pattern §5) |
| Theme CSS ép mọi con trong Group = 1200px | Phá one-owner; core constrained đã có |
| `100vw` / `-50vw` trên band | CSS layout safety |
| Sửa `themes/generatepress/**` | AGENTS boundary |
| Canvas color plugin | Đã loại bỏ; alignment đủ |

---

## 8. Liên kết

- `docs/testing/group-island-width-1.3.20.md` — đo ảnh, Elementor đối chiếu, troubleshooting align
- `docs/standards/css-layout-safety-contract.md` — Gutenberg width contract
- `.context/PITFALLS.md` — DP-24
- `wp-content/themes/skvn-marine/assets/css/full-width-canvas-editor.css` — editor mirror
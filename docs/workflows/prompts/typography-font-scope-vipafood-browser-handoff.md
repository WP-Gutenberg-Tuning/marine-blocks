# Prompt — Typography scope + Hero slider font (browser agent — Vipafood home)

Ngày: **2026-11-25**. Human copy khối `text` bên dưới cho agent có **browser automation** (Cursor IDE Browser MCP / CDP).  
Mode: **điều tra + báo cáo evidence** — không sửa source, không đổi Customizer onsite, không deploy trừ khi human nói `fix` / `implement` sau khi có root cause chốt.

Bối cảnh: Customizer **Instrument Serif**, scope **H1 – H3**. Human thấy trên trang chủ Vipafood: H1 trong Hero Slider ≠ serif preset; H4/subtitle core vẫn serif. Repo đã có fix theme (`4d93e93`) + fix slider P1 **chưa chắc đã deploy onsite** + preset mới `instrument-be-vietnam` **chỉ trong source local**.

**URL mặc định:** https://vipafood.com/home/

```text
Bạn làm việc trên máy human. Repo source (đối chiếu khi cần): D:\Github\skvn-marine.

## Nhiệm vụ

Điều tra **end-to-end typography preset + heading scope** trên https://vipafood.com/home/ (và section “Why Choose Us” hoặc block Heading tương đương nếu DOM khác tên).

Trả lời ba câu hỏi product (bằng DevTools / CDP, không đoán):

1. **Hero H1 slider** — `font-family` computed khớp preset heading (Instrument Serif) hay bị rule plugin (Inter / sans)?
2. **H4 hoặc subtitle trông như heading** — tag thật là gì; rule nào thắng (Customizer tag scope vs `has-skvn-heading-font-family` vs theme.json cũ)?
3. **Deploy gap** — CSS onsite có dấu hiệu đã có fix repo (không Inter trong bundle slider, inline `skvn-font-preset` có `h4…{…skvn-font-body}`) hay vẫn build cũ?

Kết quả bắt buộc:

1. Cập nhật hoặc tạo `docs/testing/typography-vipafood-home-font-scope-investigation.md` (evidence ledger).
2. Reply human: bảng **RC-A / RC-B / RC-C** (plan 094) với status `confirmed | likely | ruled_out` + screenshot hoặc JSON computed.
3. Ghi rõ **onsite vs repo**: commit/deploy cần để khớp expected (theme only / plugin build / cả hai / chỉ content re-save).
4. Không implement code trong lượt này trừ human lệnh rõ.

## Đọc trước (selective — không đọc hết repo)

- d:\Github\skvn-marine\.agents\skills\ui-debug\SKILL.md — State Delta.
- d:\Github\skvn-marine\.context\planning\094_HEADING_FONT_SCOPE_SLIDER_INHERIT_COMPREHENSIVE_REPAIR_PLAN.md — RC-A/B, Phase 0 E0-1..E0-3.
- d:\Github\skvn-marine\docs\testing\typography-scope-isolation-1.3.6.md — HS-01, SL-FONT-01.
- d:\Github\skvn-marine\docs\decisions\typography-scope-and-font-loading.md — scope contract.
- Khi cần đối chiếu source đã sửa local (có thể chưa lên prod):
  - wp-content/themes/skvn-marine/inc/customizer.php — tag scope + preset list (gồm `instrument-be-vietnam`).
  - wp-content/plugins/skvn-marine-blocks/src/slider/style.css — đã gỡ Inter/@import (kiểm built CSS onsite).

AGENTS.md: không sửa themes/generatepress/**. Không đăng nhập wp-admin trên production nếu human không cho credential — frontend-only vẫn đủ cho HS-01 / SL-FONT-01.

## Giả thuyết (map plan 094)

| ID | Giả thuyết | Cách bác/chốt |
|----|------------|----------------|
| RC-A | Plugin hero rule hoặc `.skvn-slider { Inter }` vẫn trên prod | Computed hero H1; Network/CSS tìm `skvn-marine-blocks` + grep response `Inter` / `.skvn-slider--hero` font-family |
| RC-B1 | H4 block lưu `fontFamily: skvn-heading` / class `has-*-heading*` | Elements panel: tag + classes; computed vs sibling H1 |
| RC-B3 | Theme fix 091 chưa deploy / cache | View source: inline handle `skvn-font-preset` có rule `h4,h5,h6{font-family:var(--skvn-font-body)}`? |
| RC-B4 | “H4” thực ra là h2/h3 + style nhỏ | Tag name + level trong class `h4` / `wp-block-heading` |
| RC-C | Perception: sau fix theme, slider lệch rõ hơn | So sánh hero H1 vs core H1 cùng preset (document cả hai) |
| DEP-1 | Chỉ theme deployed, plugin chưa rebuild | Hero vẫn Inter; core H1 đúng serif |
| DEP-2 | Chưa deploy gì | Cả hai lệch như mô tả human |

## Browser workflow

### A. Chuẩn bị

1. `browser_tabs` list → navigate https://vipafood.com/home/
2. Hard reload (ghi cache limitation nếu không empty cache).
3. Snapshot + screenshot full viewport hero + section heading phía dưới.

### B. Chọn elements (human-readable + CDP)

Ưu tiên selectors:

- Hero: `.skvn-slider--hero h1.wp-block-heading` hoặc `.skvn-slider--hero .wp-block-heading` đầu tiên.
- Core: section “Why Choose Us” (hoặc) `main h1`, `main h4` — ghi text content để audit lại.

Snippet **copy JSON vào ledger** (CDP `Runtime.evaluate`):

```js
(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return { sel, missing: true };
    const cs = getComputedStyle(el);
    const rules = [];
    try {
      for (const sheet of Array.from(document.styleSheets)) {
        let cssRules;
        try { cssRules = sheet.cssRules; } catch { continue; }
        if (!cssRules) continue;
        for (const rule of Array.from(cssRules)) {
          if (rule.selectorText && el.matches(rule.selectorText.split(',')[0].trim())) {
            const ff = rule.style?.fontFamily;
            if (ff) rules.push({ selector: rule.selectorText.slice(0, 120), fontFamily: ff, href: sheet.href || 'inline' });
          }
        }
      }
    } catch (e) { rules.push({ error: String(e) }); }
    return {
      sel,
      tag: el.tagName,
      className: el.className,
      text: el.textContent?.trim().slice(0, 80),
      computedFontFamily: cs.fontFamily,
      computedFontSize: cs.fontSize,
      matchingRulesWithFontFamily: rules.slice(0, 15),
    };
  };
  return {
    url: location.href,
    heroH1: pick('.skvn-slider--hero h1.wp-block-heading') ?? pick('.skvn-slider--hero .wp-block-heading'),
    coreH1: pick('main h1.wp-block-heading') ?? pick('main h1'),
    coreH4: pick('main h4.wp-block-heading') ?? pick('main .wp-block-heading.has-large-font-size'),
    bodyFont: pick('main p'),
    presetInline: !!document.querySelector('style#skvn-font-preset-inline-css, link#skvn-font-preset-css'),
    inlineHasH4BodyRule: (() => {
      const nodes = Array.from(document.querySelectorAll('style, link[rel=stylesheet]'));
      const text = nodes.map(n => n.textContent || '').join('\n');
      return /h4[^{]*\{[^}]*skvn-font-body|h4,h5,h6/.test(text);
    })(),
  };
})();
```

**Lưu ý:** cross-origin stylesheet có thể không đọc được `cssRules` — khi đó dùng Computed + Network fetch URL `build/style-view*.css` hoặc `skvn-gfonts-*`.

### C. Network

1. Filter `fonts.googleapis.com` — families loaded (Instrument only vs Inter vs Be Vietnam).
2. Filter `skvn-marine-blocks` CSS — tải file build; search `Inter` và `font-family` trong `.skvn-slider--hero`.
3. Ghi version/query `ver=` trên asset (filemtime) nếu có — so với local build.

### D. View source / inline theme

Tìm:

- `skvn-font-preset` inline CSS với `body:not(.wp-admin)` và `h4,h5,h6{font-family:var(--skvn-font-body)}` (sau fix 091).
- `--skvn-font-heading` / `--skvn-font-body` trên `body:not(.wp-admin)`.

### E. Acceptance mapping (PASS/FAIL)

| Test ID | PASS khi |
|---------|----------|
| SL-FONT-01 | Hero H1 computed ≈ core H1 (cùng serif stack khi preset Instrument + scope H1–H3) |
| HS-01 | H4 computed ≈ body stack (Be Vietnam / system-ui), không Instrument |

### F. Optional — preset mới (chỉ local repo)

`instrument-be-vietnam` **không** test FAIL nếu không có trong Customizer onsite — ghi **N/A deploy**. Nếu human bật sau deploy: heading serif + body Be Vietnam Pro.

## Output template (file investigation)

```markdown
# Typography — vipafood.com/home — Investigation

**Date:** YYYY-MM-DD  
**URL:** https://vipafood.com/home/  
**Assumed Customizer:** Instrument Serif, scope H1–H3 (verify via computed if possible — else human confirm)

## State
- Browser / logged in: …
- Cache: hard reload / normal

## Findings
### Hero H1
- Element: …
- Computed font-family: …
- Winning rule (evidence): …

### Core H1
…

### H4 / subtitle
- Tag + classes: …
- Computed: …
- RC-B1: confirmed|ruled_out — …

## Deploy vs repo
| Artifact | Onsite | Expected after full fix |
|----------|--------|-------------------------|

## Recommendations (no code in this task)
1. …
```

## Self-check agent

- [ ] Không assert root cause không có computed/network
- [ ] Phân biệt content (saved block typography) vs code (CSS/plugin)
- [ ] Không đụng production settings
- [ ] Đã ghi file `docs/testing/typography-vipafood-home-font-scope-investigation.md`
```

---

## Copy ngắn (chỉ paste vào chat agent khác)

```
Điều tra typography trên https://vipafood.com/home/ theo handoff:
docs/workflows/prompts/typography-font-scope-vipafood-browser-handoff.md

Đọc full khối ```text``` trong file đó. Dùng browser MCP + CDP. Ghi evidence vào
docs/testing/typography-vipafood-home-font-scope-investigation.md. Không code.
```
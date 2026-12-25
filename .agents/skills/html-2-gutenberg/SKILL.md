---
name: html-2-gutenberg
description: Translate HTML/CSS artifacts, Tailwind mockups, or layout screenshots into paste-safe Gutenberg markup for SKVN Marine. Use when converting external HTML into WordPress block comments, choosing skvn-* classes or an existing skvn-marine block, mapping colors to theme tokens, or separating editable content from theme/plugin CSS and motion.
---

# HTML-2-Gutenberg

Convert the artifact into editable Gutenberg content. Do not paste raw `<style>`, `<script>`, canvas, decorative SVG, base64 or `data:` images, or a Tailwind-only class string into page content.

## Current contract

Naming stays as-is while the 1.4.0 Marine Blocks migration is in progress. Do not emit `marine-blocks/*` and do not rename prefixes in markup or saved content.

| Owner | Keeps |
|---|---|
| Theme `skvn-marine` | Site visual system: `--skvn-*` tokens, `theme.json`, `style.css`, block styles, patterns, shared animation runtime. PHP `skvn_marine_`. |
| Plugin `skvn-marine-blocks` | Custom blocks `skvn-marine/*` and the CSS/runtime those blocks need without the theme. PHP `skvn_marine_blocks_`. |
| Core blocks | Editable copy: group, columns, heading, paragraph, buttons, image, list. |
| WindPress | Optional enhancer for a core surface that already uses it. Not the production contract of a translation. `inc/windpress.php` is an empty hook — do not invent WindPress config here. |

One surface, one style owner. A plugin block's width fix ships in plugin CSS (`width: 100%; margin: 0` on its own box). Do not put that fix only in the theme, and do not add a second viewport escape.

Brand profile is active: `docs/decisions/brand-profile-theme-tokens.md`. Map artifact color to those aliases. There is no `--skvn-color-navy` (use `--skvn-color-dark` / `--skvn-color-blue-950`). `--skvn-content-width` is 760px. `--skvn-wide-width` is 1200px. Primary CTA stays blue. Gold is a premium cue, not a page background.

These older sentences are wrong if you meet them in `docs/standards/site-branding-guideline.md` or `docs/workflows/html-2-gutenberg-workflow.md`: "brand tokens are deferred to 0.7.0", and "never invent `skvn-card-grid`". Token names come from the brand-profile decision. Whether a class exists comes from a fresh scan. `skvn-marine/card-grid` and `.skvn-card-grid` are implemented today.

## Read, then scan

1. This skill.
2. The token table in `docs/decisions/brand-profile-theme-tokens.md`.
3. `docs/standards/css-layout-safety-contract.md` when the section is full-bleed, wide, or a colored band with nested blocks.
4. `docs/workflows/step-slider-demo-usage.md` when the section is a stepped process.

Do not pick a layout class from memory. Scan before markup:

- `wp-content/themes/skvn-marine/style.css` for `.skvn-` and `--skvn-`
- `theme.json` palette, `contentSize`, `wideSize`
- `inc/block-styles.php`
- `patterns/*.php`
- `wp-content/plugins/skvn-marine-blocks/src/*/block.json` and that block's CSS

Write `css_source_scan` first: classes found, classes missing, block or pattern reused.

## Which block

| Section | Use |
|---|---|
| How it works: 3–6 named steps, the active step fills one frame | `skvn-marine/step-slider` + `skvn-marine/step-slide`. Inner copy is heading, paragraph, list, buttons. The step image is the slide background, not `core/image`. Do not nest columns, group, form, or another slider. UI strings on the block stay English. |
| Banner, one message, one CTA | `skvn-marine/slider` (hero preset), or a static `skvn-translated-hero` group if nothing moves |
| Feature panels that open sideways | `skvn-marine/feature-showcase` |
| Tab label + media-panel tour | No block. Plan 087 is not started. Do not substitute Step Slider. |
| Repeated static cards | `skvn-marine/card` + `skvn-marine/card-grid` for product-style cards with CTA and photo treatments. For landing “feature tile” sections (icon + title + copy, no CTA), prefer theme pattern `why-choose-us.php`: `core/group` + `.skvn-why-grid` / `.skvn-why-card` — no plugin blocks. Otherwise `core/columns` + `.skvn-card` |
| Live products or categories | `skvn-marine/product-collection` or `skvn-marine/product-category-grid`. Save query attributes only. Do not paste product snapshots. |
| Live posts | `skvn-marine/post-collection` |
| FAQ / disclosure | `skvn-marine/accordion` |
| Vertical gap that changes by breakpoint | `skvn-marine/responsive-spacer` |
| Quote form | Existing quote pattern + CF7 shortcode (`skvn-form`, `skvn-quote-form`, `skvn-button`, `skvn-button--primary`). Do not write a form handler. |
| Intro, split, KPI, trust, newsletter | Closest theme pattern, then scanned `skvn-translated-*`, `skvn-section__*`, `skvn-kpi-strip*` |

Patterns to check before inventing structure: `section-intro.php`, `trust-strip.php`, `why-choose-us.php`, `newsletter-band.php`, `card-grid-test.php`, `woo-product-grid.php`, `woo-category-strip.php`, `request-quote-page.php`, `b2b-seafood-feature-showcase.php`, `artifact-exporter-test.php`. Change copy, links, images, and counts. Do not rename working classes. Theme patterns that must work with theme CSS only should use core blocks (see `trust-strip`, `why-choose-us`); plugin blocks belong in patterns that target card/collection/slider behavior.

A new `skvn-*` family is allowed only when the scan has nothing close and the same task adds the CSS to the owner (theme for site chrome, plugin for that block). Otherwise use `core/group` or `core/columns` and list the wished-for class under `missing_theme_classes`. A missing class must not be the only reason a grid, width, or sticky position works.

## Layout

- Plain top-level block → content width. `alignwide` → wide width. `alignfull` → 100% of the page canvas.
- Colored band: outer group is `alignfull`; content inside stays constrained. `alignwide` is a floating card, not a background that should touch the viewport edges.
- Do not add `100vw`, negative `50vw` margins, or `overflow-x: hidden` to fake full bleed.
- New heading CSS includes `overflow-wrap: break-word`. Base rule first, then the media query.

## Editorial

- Use a real media URL when one is known. Use a placeholder only when no asset exists, and say so in `assets_needed`.
- Image blocks have an opening comment, `<figure>`, `<img>` with `src` and `alt`, and a closing comment. Never a self-closing `wp:image`. Never `src="data:`.
- Do not overwrite an existing ALT. Do not add a caption the artifact does not have. Upload ALT fill lives in plugin SEO settings and only fills an empty ALT.
- Eyebrow is a paragraph unless the scan shows the flex/dot variant.
- Do not add a class on the value heading inside `.skvn-kpi-strip__item`. Theme CSS targets the `h3`.
- An outer page wrapper is a `core/group` with a block comment, not a bare `<div>`.
- Page copy may follow the artifact language. Do not add Vietnamese strings to plugin UI.
- A product quote CTA stays visible on small screens. Do not hide it until hover.

## Motion

Keep motion in the contract unless the task implements runtime. State trigger, from, to, duration, easing, stagger, reduced-motion fallback, and editor behavior. Editor content stays visible; do not use `opacity: 0` on something being edited. Slider preview in the editor is stacked; do not run Swiper autoplay there. Theme motion uses the shared runtime. A plugin block uses that block's own runtime.

## Output

When the user wants paste-ready markup, lead with `gutenberg_markup` and keep the rest short. A formal translation also includes:

```text
css_source_scan
brand_source_scan
brand_mapping
brand_mismatch
token_changes_needed
required_classes
missing_theme_classes
theme_or_plugin_css_contract
animation_contract
assets_needed
not_translated
risks
```

In block-comment JSON, dashes are literal characters: `"className":"skvn-button--primary"`. Do not write `\u002d`.

There is no `tools/html-2-gutenberg/translate.mjs`. Do the translation in the agent.

## Checklist

- [ ] Scan finished before any layout class was chosen
- [ ] Matching block or pattern reused
- [ ] Colors mapped to brand-profile tokens, not raw hex or Tailwind utilities
- [ ] No `<style>`, `<script>`, `data:` image, or self-closing image block
- [ ] `className` dashes are literal
- [ ] One width owner; no `100vw` bleed
- [ ] Copy and CTA remain editable
- [ ] GeneratePress parent not edited
- [ ] Markup still uses `skvn-marine` / `skvn-*`

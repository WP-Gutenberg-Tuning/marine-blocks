# Marine Blocks

**Marine Blocks** is a WordPress Gutenberg block plugin for building fast,
conversion-focused B2B websites — product catalogs, quote funnels, and rich
storytelling pages — without touching code. It ships as a standalone plugin
with its own styling and runtime, so it works independently of any specific
theme.

This repository is the source of truth for Marine Blocks and its companion
child theme, **SKVN Marine** (a GeneratePress child theme used on our own
production sites). The theme is secondary here; the plugin is the product.

> This repository is **not** a full WordPress runtime installation.

---

## Why Marine Blocks

Building a B2B export/catalog site with stock Gutenberg means fighting the
editor: sliders that break, no product query blocks, no design controls for
marketers, and styling locked inside a theme. Marine Blocks solves that:

- **Purpose-built block suite** — sliders, dynamic product/post collections,
  category grids, showcases, and layout blocks, all edited natively in
  Gutenberg (InnerBlocks, real attributes, no page-builder lock-in).
- **Design controls for marketers** — a dedicated design sidebar exposes
  typography, color, spacing, and layout controls per block and per page, so
  content teams never need raw CSS, class names, or hex values.
- **WooCommerce-native, no lock-in** — collection blocks query through native
  WordPress/WooCommerce APIs and store only attributes, never HTML snapshots.
  If WooCommerce is inactive, blocks degrade gracefully instead of fataling.
- **Works with any theme** — plugin-owned CSS keeps blocks correct even if the
  theme changes; the theme stays the owner of site-wide canvas and tokens.

---

## What the Plugin Does

### Slider family

- **Slider** with Hero, Product Showcase, and Card Carousel presets — dynamic
  PHP rendering, one InnerBlocks tree, governed autoplay (`5/7/9/12s`), arrow
  and pagination controls (visibility, style, position), keyboard navigation,
  and a redesigned editor stage that never runs autoplay inside the editor.
- **Step Slider** — a fullscreen, tab-navigated slider for sequential
  process/timeline storytelling with per-step progress and motion presets.
- **Parallax** — translate + scale depth on background layers with governed
  intensity presets and safe `prefers-reduced-motion` fallbacks.

### Dynamic collections

- **Product Grid / Product Carousel** and **Post Grid / Post Carousel** —
  dynamic blocks with query controls (category/tag multi-select, item limits,
  responsive presets), styled cards, badge behavior, image fallbacks, and
  **Request a Quote** CTAs that preserve product context in the URL.
- **Product Category Grid** — pick product categories, render a responsive
  grid with optional descriptions/counts, and edit category thumbnail and
  description inline from the block, with conflict-safe saving.

### Design & editor controls

- **Design sidebar** — plugin tabs, selection-aware controls, and theme design
  group (typography, fonts, brand colors) for supported blocks and pages.
- **Product page design controls** and **PDP related-card profile & chips** —
  related product cards with grouped specs, chips, and copy-card support.
- **Core Controls** — opt-in enhancements for core blocks, including
  **Button Hover Colors** with animation presets (Rise, Fade, Pop, Slide,
  Wipe, Bounce, easing options) and block copy/paste utilities.

### Settings modules

- Footer page settings (render a chosen page as the site footer, GeneratePress
  compatible), header settings, preloader, image upload SEO (auto title/alt
  with optional prefix), sidebar/blog content, and typography settings.

### Accessibility & motion policy

Every animation and carousel respects `prefers-reduced-motion`, autoplay
exposes pause controls, and the editor never hides content behind `opacity: 0`.

---

## Repository Layout

```text
wp-content/plugins/marine-blocks/     Marine Blocks plugin (the product)
wp-content/themes/skvn-marine/        SKVN Marine child theme (companion)
.context/                             AI working memory (milestones, plans, tensions)
docs/                                 Decisions, standards, workflows, test plans
tests/  tools/                        Automated checks and dev tooling
AGENTS.md                             Mandatory protocol for AI agents
```

Core rule:

```text
If changing the theme would make a feature disappear, the feature belongs in the plugin.
```

The repo must never contain WordPress core, external plugins, uploads, caches,
credentials, or machine-local environment files — those belong to the separate
WordPress runtime (configured in git-ignored `.local/ENVIRONMENT.md`).

---

## Development

Theme PHP syntax check:

```bash
php -l wp-content/themes/skvn-marine/functions.php
```

Plugin build + PHP lint (combined, run after any plugin change):

```bash
source /home/shinkuro/.nvm/nvm.sh && nvm use 20 && cd /mnt/d/Github/skvn-marine/wp-content/plugins/marine-blocks && npm run build && find modules/ -name "*.php" -exec php -l {} \;
```

Context consistency:

```bash
context-gen check-consistency .
```

The current milestone and acceptance state are tracked in `.context/MILESTONES.md` — do not assume them from this README.

For AI agents: read `AGENTS.md` before any work, follow the context loading
protocol, and never edit the GeneratePress parent theme.

---

## Documentation Map

```text
docs/decisions/   Approved or working project decisions (start at docs/decisions/README.md)
  |- reports/     Technical references and implementation logs
  |- archives/    Superseded / closed decisions
docs/standards/   Coding, AI, and security standards
docs/workflows/   Development, deployment, QA, and context workflows
docs/testing/     Test plans and verification notes
docs/explain/     Simplified explanations for review
docs/artifacts/   Visual/static artifacts for review
docs/releases/    Release notes per published version
```

Important context files: `.context/GLOBAL.md`, `.context/MILESTONES.md`,
`.context/TENSIONS_OPEN.md`, `.context/TENSIONS_ACTIVE.md`,
`.context/modules/`, `.context/planning/`.

---

## Release Notes

Release notes for each published version live in `docs/releases/`
(see [docs/releases/1.4.0.md](docs/releases/1.4.0.md) for the current release).

---

## License

See `LICENSE`.

# CSS Layout Safety Contract

> Mandatory guardrail for agents changing layout CSS in SKVN Marine.

## Core Principle

Layout width must have one owner.

Before writing width, margin, overflow, positioning, or alignment CSS, identify:

1. The element that owns the page canvas.
2. The element that owns content width.
3. The element that owns component layout.

Do not make a component escape its container until the owning canvas has been
inspected.

Plugin blocks that opt into Gutenberg `alignfull` also own **their own used
width** relative to the parent: `width: 100%`, `margin: 0`, specificity at
least GeneratePress inline `(0,3,1)`. That rule lives in the **plugin** CSS
so the block remains correct without `skvn-marine`. It is not a second
viewport-escape (`100vw` / `-50vw`). Theme canvas adapter still owns every
`.alignfull` on SKVN pages. See GLOBAL A13 and
`docs/decisions/canvas-alignment-and-generatepress-exit.md` (amendment 2026-11-19).

## Gutenberg Width Contract

```text
Top-level block without alignment -> --skvn-content-width
Top-level .alignwide             -> --skvn-wide-width
Top-level .alignfull             -> 100% of the SKVN page canvas
Inner component/grid             -> constrained inside its outer surface
```

When the SKVN canvas is already full width, use:

```css
.skvn-canvas .entry-content > .alignfull {
	box-sizing: border-box;
	margin-inline: 0;
	max-width: none;
	width: 100%;
}
```

## Container Nesting — Two-Step Width

The width contract above applies to the direct children of the content wrapper
only. When a block is nested inside a container (core Group, column, pattern
surface), ownership changes:

- A plain container becomes the direct child and is clamped to
  `--skvn-content-width` (760px); everything inside follows.
- Gutenberg constrained layout re-applies the contract to container children
  that carry alignment classes (`> .alignwide`, `> .alignfull`).
- Blocks without alignment support stay at content width inside any container.
- Container queries flip layout silently at their breakpoints (collection
  grids at `max-width: 760px`, category grid at `min-width: 880px`), so a
  nested block can drop to tablet layout with no warning when an ancestor
  loses width.

Required recipe for an island surface (a container with background holding
wide blocks):

1. Align the container itself to **Full**, not Wide. A background paints the
   block's own box, so a Wide container stops the background at
   `--skvn-wide-width` and leaves white gutters; Full is what makes the
   background bleed to both page edges. Wide is only correct when the surface
   is supposed to be a floating card.
2. Constrain the content inside — Gutenberg constrained layout gives
   unaligned children `contentSize` (760px); align the nested block Wide for
   `wideSize` (1200px) — Content width control for Product/Post Collection,
   toolbar align for Category Grid, Slider, Feature Showcase.
3. The page must own a full-width canvas. Without it, `alignfull` only reaches
   the GeneratePress content box and the background still looks boxed.

This two-step recipe is the mechanical equivalent of Elementor's **Boxed**
content width (outer box stretches to the available width, inner content is
boxed). Elementor does not give the background superpowers either: its
`Full Width` + Width 1200 stops the background at 1200px, exactly like an
`alignwide` block here. A "background only wraps its own width" report is
therefore usually an alignment/default mismatch, not a paint bug — compare
with Elementor before treating it as one. SKVN's `contentSize` is a reading
measure (760px) while Elementor's Site Settings content width is a layout
measure (~1140–1200px), so an island holding grids needs the Wide measure, not
760. Elementor-reference rebuttal:
`docs/testing/group-island-width-1.3.20.md` §4.

Do not re-implement width propagation for grandchildren in theme CSS to force a
measure on a band. Gutenberg's constrained layout already owns inside-container
layout; duplicating it breaks the one-owner rule. Productize the band as a
pattern or style variation instead (island pattern deferred to 1.4.x — see
PITFALLS DP-07, recipe/verification: `docs/testing/group-island-width-1.3.20.md`).

Human 2026-11-12: until that island group exists, site WindPress may carry a
scoped class on the Groups used as temporary islands. Direct children take the
Group width and the Group background covers them. Do not clip with
`overflow`. Remove the class when the island group owns the box. Decision:
`docs/decisions/group-island-windpress-stopgap-1.3.20.md`.

## Viewport Unit Rule

Do not use the following as a default full-width technique:

```css
width: 100vw;
max-width: 100vw;
margin-left: calc(50% - 50vw);
margin-right: calc(50% - 50vw);
```

On browsers with a classic vertical scrollbar, `100vw` can be wider than
`document.documentElement.clientWidth`. This creates horizontal overflow,
negative geometry, clipped edges, or footer drift.

Viewport width units are allowed only when all conditions are met:

- The element intentionally tracks the viewport rather than its page canvas.
- Its ancestors and GeneratePress/Gutenberg alignment rules were inspected.
- The implementation is tested with a visible vertical scrollbar.
- Geometry proves `left >= 0` and `right <= clientWidth`.
- The reason is documented beside the rule or in the related decision doc.

Prefer `width: 100%`, `max-width`, container queries, grid, or flex sizing for
normal sections and components.

## Alignment Ownership

Before changing `.alignfull` or `.alignwide`, search all layout owners:

```bash
rg -n "alignfull|alignwide|100vw|50vw|overflow-x" \
  wp-content/themes/skvn-marine \
  wp-content/plugins/skvn-marine-blocks
```

If the task depends on GeneratePress runtime behavior, inspect its loaded CSS
or runtime copy separately. GeneratePress parent files are read-only. Override
them narrowly from the SKVN child theme using a selector scoped to the SKVN
canvas or footer state — **and**, for a plugin block that uses `alignfull`,
from that block's plugin CSS so zip plugin does not depend on theme deploy.

Do not let Gutenberg, GeneratePress, an SKVN page template, and a component
class independently calculate the same width. Theme canvas + plugin block-box
reset may both set `width: 100%; margin: 0` on `.alignfull`; they must not
disagree on geometry.

## Block gap is not root padding

The same spacing token often feeds two different properties. A 32px gap does
not say which one. On Ipsum and Wave Tuning, preset spacing 40 is
`clamp(24px, 2.33vw, 32px)`, so a 1920px viewport computes **32px**. Read
`margin-top` and `padding-top` separately before advising a fix.

Core global styles for a constrained layout:

```css
:root { --wp--style--block-gap: var(--wp--preset--spacing--40); }
:root :where(.is-layout-constrained) > * {
  margin-block-start: var(--wp--preset--spacing--40);
  margin-block-end: 0;
}
:root :where(.is-layout-constrained) > :first-child {
  margin-block-start: 0;
}
```

`:where()` adds no specificity. `:first-child` is `(0,1,1)` and beats `> *`
at `(0,0,1)` even though the star rule is later in the sheet.

When a hero sits about 32px below the block above it:

1. The element with `margin-top: 32px` is usually **not** the slider. It is
   the second child of an `is-layout-constrained` parent. On a page template
   that is `.entry-content` (Post Content) after a group that holds the post
   title. The slider is the first child of `.entry-content`, so its own
   `margin-block-start` is 0.
2. Horizontal `alignfull` rules do not clear it. `.has-global-padding > .alignfull`
   and a container rule such as
   `.wp-container-core-group-is-layout-… > .alignfull { margin-left; margin-right }`
   set only the inline margins. The block gap stays.
3. Inline `padding: 0` on `<main>` does not remove it. That padding wins over
   `.has-global-padding` on `<main>` only. The next sibling still receives the
   block gap. A left/right inset of the same 32px is a different use of
   spacing 40: padding from `--wp--style--root--padding-left/right` on
   `.has-global-padding`, cancelled for a direct `.alignfull` child by a
   negative margin of that same variable.

Do not “fix” this with `margin-top: 0` on the slider. The slider does not own
the margin. To close the gap, set that group’s block spacing in the template,
or set the Post Content block’s top margin to 0.

Observed 2026-12-10 on `https://toihoc.whyschools.org/` (WordPress 7.2, Ipsum
+ Wave Tuning). Case notes:
`docs/testing/WAVETUNING-004-toihoc-homepage-defects-report-2026-12-10.md` §4.

## Overflow Rule

`overflow-x: hidden` or `overflow-x: clip` is not a width fix.

It may be used for intentional visual clipping after geometry is correct. It
must not be used to hide a block whose bounding box exceeds the page canvas.

## Required Geometry Check

For layout CSS that affects width, alignment, footer, header, grids, absolute
positioning, or viewport units, verify:

```javascript
const selectors = [
	'.entry-content',
	'.entry-content > .alignfull',
	'.entry-content > .alignwide',
	'.site-footer',
	'.skvn-footer-page',
];

({
	clientWidth: document.documentElement.clientWidth,
	scrollWidth: document.documentElement.scrollWidth,
	boxes: selectors.map((selector) => {
		const element = document.querySelector(selector);
		return [selector, element && element.getBoundingClientRect()];
	}),
});
```

Pass criteria:

- `scrollWidth <= clientWidth`.
- Full-width surfaces have no negative left edge.
- Their right edge does not exceed `clientWidth`.
- Normal, wide, and full blocks remain visibly distinct.
- The result passes at desktop, tablet, and mobile widths.
- At least one desktop check has enough page height to show a vertical
  scrollbar.

## Agent Decision Tree

```text
Need a full-width section?
|
+- Is the current SKVN canvas already full width?
|  +- Yes -> use width: 100%; reset inherited alignfull margins if needed.
|  +- No  -> inspect the owning wrapper and existing GP/Gutenberg rules.
|
+- Is the component itself responsible for page width?
|  +- No, SKVN canvas / core Cover/Group -> fix the theme canvas adapter.
|  +- Plugin block using alignfull -> plugin CSS must also reset GP bleed
|     on that block (width:100%; margin:0; spec ≥ 0,3,1). Do not leave
|     that reset only in theme style.css.
|
+- Is the complaint a gap above the block, not a side inset?
|  +- margin-top matches block gap (spacing 40) and the block is not
|  |  :first-child of a constrained parent -> see "Block gap is not root padding".
|  |  Do not zero the slider margin.
|  +- padding-left/right matches root padding -> alignfull breakout, not block gap.
|
+- Are viewport units still necessary?
   +- No  -> do not use them.
   +- Yes -> document rationale and prove geometry with a scrollbar present.
```

## Pre-Submit Audit

Run:

```bash
rg -n "100vw|50vw|100dvw|100svw|100lvw|overflow-x" \
  wp-content/themes/skvn-marine \
  wp-content/plugins/skvn-marine-blocks
```

Every new match must be explained by the task. Existing matches in the affected
layout path must be inspected rather than assumed safe.

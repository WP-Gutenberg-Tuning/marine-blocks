import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve( import.meta.dirname, '..' );
const canvasPhp = readFileSync(
	resolve(
		root,
		'wp-content/plugins/marine-blocks/modules/core-control/features/group-canvas.php',
	),
	'utf8',
);

// --- Source asserts -------------------------------------------------------

assert.match(
	canvasPhp,
	/wp_add_inline_style\s*\(\s*['"]marine-blocks-core-group-canvas['"]/,
	'group-canvas.php must emit frontend CSS via wp_add_inline_style on marine-blocks-core-group-canvas',
);

assert.match(
	canvasPhp,
	/wp_register_style\s*\(\s*['"]marine-blocks-core-group-canvas['"],\s*false/,
	'group-canvas.php must register the handle without a bundle file URL',
);

assert.match(
	canvasPhp,
	/skvn-marine-style/,
	'group-canvas.php must depend on the theme skvn-marine-style handle for cascade order',
);

assert.doesNotMatch(
	canvasPhp,
	/100vw|50vw|100dvw|100svw|100lvw/,
	'group-canvas.php must not use viewport width units as a layout technique',
);

assert.doesNotMatch(
	canvasPhp,
	/overflow-x/,
	'group-canvas.php must not hide geometry with overflow-x',
);

assert.match(
	canvasPhp,
	/wp_get_global_settings/,
	'group-canvas.php must read the palette from theme.json settings at render time',
);

// --- Mock transform (mirrors marine_blocks_render_group_canvas_color) -----

const MARKER = 'has-marine-blocks-canvas-color';
const PALETTE = [
	'skvn-blue-950',
	'skvn-blue-900',
	'skvn-blue-700',
	'skvn-mint-100',
	'skvn-gold-300',
	'skvn-teal-600',
	'skvn-sky-50',
	'skvn-slate-700',
	'skvn-slate-900',
	'skvn-white',
];

function sanitizeSlug( value ) {
	const slug = String( value ?? '' ).trim().toLowerCase();
	return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test( slug ) ? slug : '';
}

function renderGroupCanvas( blockContent, attrs ) {
	const raw =
		attrs && typeof attrs.marineBlocksCanvasColor === 'string'
			? attrs.marineBlocksCanvasColor
			: '';
	const slug = sanitizeSlug( raw );
	if ( ! slug || ! PALETTE.includes( slug ) ) {
		return blockContent;
	}

	const cssVar = `--marine-blocks-canvas-color:var(--wp--preset--color--${ slug });`;
	return blockContent.replace(
		/(<div\s+class="([^"]*wp-block-group[^"]*)")(\s+style="([^"]*)")?/i,
		( _match, open, classes, _styleOpen, existingStyle = '' ) => {
			if (
				new RegExp( `(^|\\s)${ MARKER }(\\s|$)` ).test( classes )
			) {
				return _match;
			}
			let nextClasses = classes;
			nextClasses += ` ${ MARKER }`;
			let merged = existingStyle;
			if ( merged !== '' && ! merged.trimEnd().endsWith( ';' ) ) {
				merged += ';';
			}
			merged += cssVar;
			return `<div class="${ nextClasses }" style="${ merged }"`;
		},
	);
}

// Valid slug: class + var on the same .wp-block-group element.
const plain = '<div class="wp-block-group is-layout-constrained">…</div>';
const rendered = renderGroupCanvas( plain, { marineBlocksCanvasColor: 'skvn-sky-50' } );
assert.match( rendered, /class="wp-block-group is-layout-constrained has-marine-blocks-canvas-color"/ );
assert.match( rendered, /style="--marine-blocks-canvas-color:var\(--wp--preset--color--skvn-sky-50\);"/ );
assert.match(
	rendered,
	/class="[^"]*has-marine-blocks-canvas-color[^"]*" style="--marine-blocks-canvas-color/,
	'class and CSS variable must sit on the same .wp-block-group element',
);

// Existing inline style is merged, not replaced.
const withStyle =
	'<div class="wp-block-group has-background" style="background:var(--wp--preset--color--skvn-blue-900)">';
const merged = renderGroupCanvas( withStyle, { marineBlocksCanvasColor: 'skvn-gold-300' } );
assert.match( merged, /style="background:var\(--wp--preset--color--skvn-blue-900\);--marine-blocks-canvas-color:var\(--wp--preset--color--skvn-gold-300\);"/ );
assert.match( merged, /has-marine-blocks-canvas-color/ );

// Empty attribute: HTML unchanged, no marker, no var.
assert.equal( renderGroupCanvas( plain, {} ), plain );
assert.equal( renderGroupCanvas( plain, { marineBlocksCanvasColor: '' } ), plain );

// Invalid slug (not in palette / weird value): HTML unchanged.
assert.equal(
	renderGroupCanvas( plain, { marineBlocksCanvasColor: 'not-a-palette-slug' } ),
	plain,
);
assert.equal(
	renderGroupCanvas( plain, { marineBlocksCanvasColor: 'skvn-sky-50"><script>' } ),
	plain,
);

// Nested groups: only the first opening .wp-block-group of this block is
// transformed (the outer group's own div).
const nested =
	'<div class="wp-block-group is-layout-flow"><div class="wp-block-group is-layout-constrained">inner</div></div>';
const nestedRendered = renderGroupCanvas( nested, {
	marineBlocksCanvasColor: 'skvn-mint-100',
} );
const marked = nestedRendered.match( /class="([^"]*)"/g );
assert.match( nestedRendered, /class="wp-block-group is-layout-flow has-marine-blocks-canvas-color"/ );
assert.ok( ! nestedRendered.match( /class="wp-block-group is-layout-constrained has-marine-blocks-canvas-color"/ ) );

// Idempotent: rendering twice does not duplicate the marker or the var.
const twice = renderGroupCanvas( rendered, { marineBlocksCanvasColor: 'skvn-sky-50' } );
assert.equal( ( twice.match( new RegExp( MARKER, 'g' ) ) || [] ).length, 1 );
assert.equal(
	( twice.match( /--marine-blocks-canvas-color:var\(/g ) || [] ).length,
	1,
);

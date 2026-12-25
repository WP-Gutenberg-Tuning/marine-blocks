/**
 * Fast source/build gate for milestone 1.3.25 — no WordPress runtime.
 * Run: node tools/tests/quick-verify-1.3.25.mjs
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve( import.meta.dirname, '../..' );
const plugin = resolve( root, 'wp-content/plugins/marine-blocks' );
const themeCustomizer = resolve( root, 'wp-content/themes/skvn-marine/inc/customizer.php' );

const ds = readFileSync( resolve( plugin, 'src/design-sidebar/index.tsx' ), 'utf8' );
assert.doesNotMatch(
	ds,
	/isOpen\s*&&\s*(?:typeof\s+)?iconUrl/,
	'AP-16: sidebar icon must not be gated by isOpen',
);
assert.match( ds, /MarineBlocksSidebarIcon/, 'branded sidebar icon component present' );

const slider = readFileSync( resolve( plugin, 'src/slider/style.css' ), 'utf8' );
assert.doesNotMatch( slider, /font-family:\s*["']?Inter/i, 'Plan 094: no Inter font-family in slider source' );
assert.doesNotMatch(
	slider,
	/fonts\.googleapis\.com[^"'\n]*Inter/i,
	'Plan 094: no Inter Google Fonts import in slider source',
);

const builtSlider = resolve( plugin, 'build/style-view.ts.css' );
assert.ok( existsSync( builtSlider ), 'build/style-view.ts.css exists — run npm run build in plugin' );
const built = readFileSync( builtSlider, 'utf8' );
assert.doesNotMatch( built, /font-family:[^;]*Inter/i, 'built slider CSS must not set Inter' );
assert.match(
	built,
	/\.wp-block-skvn-marine-slider\.skvn-slider\.alignfull[\s\S]*margin-left:\s*0/,
	'WP1: alignfull reset margin-left 0 in built slider CSS',
);

const builtEditor = resolve( plugin, 'build/index.ts.js' );
assert.ok( existsSync( builtEditor ), 'build/index.ts.js exists — run npm run build in plugin' );
assert.match(
	readFileSync( builtEditor, 'utf8' ),
	/is-overlay-/,
	'step-slide: built editor bundle contains is-overlay-',
);

const custom = readFileSync( themeCustomizer, 'utf8' );
assert.match( custom, /instrument-be-vietnam/, 'font preset instrument-be-vietnam' );
assert.match( custom, /skvn_marine_scoped_slider_hero_heading_selector/, 'theme hero heading specificity shim' );

const hover = readFileSync( resolve( plugin, 'src/core-controls/button-hover/style.css' ), 'utf8' );
assert.match( hover, /\.wp-block\.has-skvn-button-hover/, 'WP6 editor marker selector' );
assert.match( hover, /!important/, 'WP6 hover cascade uses !important on color/background' );

for ( const rel of [
	'assets/css/card-chrome.css',
	'assets/css/accordion.css',
	'assets/css/design-sidebar.css',
	'assets/icons/marine-blocks.svg',
	'assets/icons/marine-blocks-hover.svg',
	'assets/icons/marine-blocks-selected.svg',
] ) {
	assert.ok( existsSync( resolve( plugin, rel ) ), `Deploy asset exists: ${ rel }` );
}

const sidebarIcon = readFileSync( resolve( plugin, 'src/design-sidebar/sidebar-icon.tsx' ), 'utf8' );
assert.doesNotMatch(
	sidebarIcon,
	/style=\{\s*IMG_(BASE|OVERLAY)/,
	'sidebar icon: no inline img styles (plan 080 CSS owns 3 stages)',
);
assert.match(
	readFileSync( resolve( plugin, 'assets/css/design-sidebar.css' ), 'utf8' ),
	/skvn-marine-sidebar-icon__img--hover[\s\S]*display:\s*none/,
	'design-sidebar.css: hover layer hidden by default',
);

const headingPhp = readFileSync(
	resolve( plugin, 'modules/core-control/features/post-heading-numbers.php' ),
	'utf8',
);
assert.match(
	headingPhp,
	/wp_add_inline_style\s*\(\s*['"]skvn-heading-number['"]/,
	'WP4: heading numbers via wp_add_inline_style on skvn-heading-number',
);
assert.doesNotMatch(
	headingPhp,
	/<style\s+id=["']skvn-heading-number["']/,
	'WP4: no raw skvn-heading-number style tag in wp_head path',
);

function selectControlValue( value, options, fallback ) {
	if ( value && options.some( ( o ) => o.value === value ) ) {
		return value;
	}
	if ( options.some( ( o ) => o.value === fallback ) ) {
		return fallback;
	}
	return options[ 0 ] ? options[ 0 ].value : '';
}

const opts = [ { value: 'newest' }, { value: 'oldest' } ];
assert.equal( selectControlValue( undefined, opts, 'newest' ), 'newest', 'T-W3 case 1 default' );
assert.equal( selectControlValue( 'oldest', opts, 'newest' ), 'oldest', 'T-W3 case 2 valid saved' );
assert.equal( selectControlValue( 'bogus', opts, 'newest' ), 'newest', 'T-W3 case 3 invalid fallback' );

console.log( 'quick-verify-1.3.25.mjs: ok' );
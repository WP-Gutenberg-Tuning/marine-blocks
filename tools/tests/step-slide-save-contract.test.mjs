// Save-contract guard for step-slide overlay at opacity 100.
// Executes overlay-preset.ts only. Does not execute deprecated.tsx (JSX).
// Does not prove onsite deploy or editor validation PASS.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';
import test from 'node:test';

const pluginSrc = new URL(
	'../../wp-content/plugins/skvn-marine-blocks/src/step-slide/',
	import.meta.url,
);
const presetSource = stripTypeScriptTypes(
	readFileSync( new URL( 'overlay-preset.ts', pluginSrc ), 'utf8' ),
).replace( /^export\s/gm, '' );
const { stepSlideOverlayClassName, stepSlideOverlayStyle } = vm.runInNewContext(
	presetSource +
		'\n({ stepSlideOverlayClassName, stepSlideOverlayStyle })',
);

const PUBLISHED_SPAN =
	'<span aria-hidden="true" class="skvn-step-slide__overlay is-overlay-medium"></span>';

function overlaySpan( preset, opacity ) {
	const className = stepSlideOverlayClassName( preset );
	const style = stepSlideOverlayStyle( opacity );
	if ( style == null ) {
		return `<span aria-hidden="true" class="${ className }"></span>`;
	}
	const css = Object.entries( style )
		.map( ( [ key, value ] ) => `${ key }:${ value }` )
		.join( ';' );
	return `<span aria-hidden="true" class="${ className }" style="${ css }"></span>`;
}

test( 'overlayPreset medium is the published preset class', () => {
	assert.equal(
		stepSlideOverlayClassName( 'medium' ),
		'skvn-step-slide__overlay is-overlay-medium',
	);
} );

test( 'overlayOpacity 100 emits the published span and no style="opacity:1"', () => {
	assert.equal( stepSlideOverlayStyle( 100 ), undefined );
	const html = overlaySpan( 'medium', 100 );
	assert.equal( html, PUBLISHED_SPAN );
	assert.equal( html.includes( 'style="opacity:1"' ), false );
} );

test( 'overlayOpacity other than 100 still returns an opacity style', () => {
	// Helper object is created inside vm, so compare values not realms.
	const style = JSON.parse( JSON.stringify( stepSlideOverlayStyle( 50 ) ) );
	assert.deepEqual( style, { opacity: 0.5 } );
} );

test( 'saveOverlayPresetClass snapshot keeps is-overlay-${ and no style prop', () => {
	const source = readFileSync( new URL( 'deprecated.tsx', pluginSrc ), 'utf8' );
	const start = source.indexOf( 'function saveOverlayPresetClass' );
	const end = source.indexOf( '\nfunction save(', start );
	assert.ok( start !== -1 && end > start, 'saveOverlayPresetClass region' );
	const body = source.slice( start, end );
	assert.match( body, /is-overlay-\$\{/ );
	const spanStart = body.indexOf( '<span' );
	const spanEnd = body.indexOf( '/>', spanStart );
	assert.ok( spanStart !== -1 && spanEnd > spanStart, 'preset class span' );
	const span = body.slice( spanStart, spanEnd );
	assert.equal( span.includes( 'style=' ), false );
} );

test( 'save.tsx overlay span is wired to the shared helpers', () => {
	const source = readFileSync( new URL( 'save.tsx', pluginSrc ), 'utf8' );
	assert.match( source, /className=\{\s*stepSlideOverlayClassName\(/ );
	assert.match( source, /style=\{\s*stepSlideOverlayStyle\(/ );
} );

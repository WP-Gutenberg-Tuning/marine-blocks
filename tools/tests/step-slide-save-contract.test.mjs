// Save-contract guard for step-slide overlay.
// Executes overlay-preset.ts only. Does not execute deprecated.tsx or save.tsx (JSX).
// Does not prove onsite deploy or editor validation PASS.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';
import test from 'node:test';

const pluginSrc = new URL(
	'../../wp-content/plugins/marine-blocks/src/step-slide/',
	import.meta.url,
);
const presetSource = stripTypeScriptTypes(
	readFileSync( new URL( 'overlay-preset.ts', pluginSrc ), 'utf8' ),
).replace( /^export\s/gm, '' );
const {
	stepSlideOverlayClassName,
	stepSlideOverlayStyle,
	resolveStepSlideOverlay,
	resolveOverlayInk,
	overlayColorAttributesFromPicker,
} = vm.runInNewContext(
	presetSource +
		'\n({ stepSlideOverlayClassName, stepSlideOverlayStyle, resolveStepSlideOverlay, resolveOverlayInk, overlayColorAttributesFromPicker })',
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

test( 'published overlay span snapshot still uses the old helpers', () => {
	const source = readFileSync( new URL( 'deprecated.tsx', pluginSrc ), 'utf8' );
	const start = source.indexOf( 'function saveOverlayClassAndOpacity' );
	assert.notEqual( start, -1 );
	const body = source.slice( start );
	assert.match( body, /className=\{\s*stepSlideOverlayClassName\(/ );
	assert.match( body, /style=\{\s*stepSlideOverlayStyle\(/ );
	assert.match( source, /save:\s*saveOverlayClassAndOpacity/ );
} );

test( 'default overlay is #040c14, text 84, far 0, and has no opacity style', () => {
	const resolved = resolveStepSlideOverlay( {} );
	assert.equal( resolved.color, '#040c14' );
	assert.equal( resolved.text, 84 );
	assert.equal( resolved.far, 0 );
	const style = JSON.parse( JSON.stringify( resolved.style ) );
	assert.deepEqual( style, {
		'--skvn-step-overlay-color': '#040c14',
		'--skvn-step-overlay-text': '84',
		'--skvn-step-overlay-far': '0',
	} );
	assert.equal( JSON.stringify( style ).includes( 'opacity' ), false );
	assert.equal( JSON.stringify( style ).includes( 'linear-gradient' ), false );
	assert.equal(
		Object.keys( style ).some( ( key ) => key.toLowerCase().includes( 'direction' ) ),
		false,
	);
} );

test( 'invalid color and out-of-range stops fall back to that field default', () => {
	const resolved = resolveStepSlideOverlay( {
		overlayColor: 'not a color',
		overlayTextOpacity: -5,
		overlayFarOpacity: 140,
		overlayOpacity: 50,
	} );
	assert.equal( resolved.color, '#040c14' );
	assert.equal( resolved.text, 84 );
	assert.equal( resolved.far, 0 );
} );

test( 'accepts only #rgb and #rrggbb', () => {
	assert.equal(
		resolveStepSlideOverlay( {
			overlayColor: '#0AF',
			overlayTextOpacity: 10,
			overlayFarOpacity: 1,
		} ).color,
		'#0af',
	);
	assert.equal(
		resolveStepSlideOverlay( {
			overlayColor: '#040C14',
			overlayTextOpacity: 10,
			overlayFarOpacity: 1,
		} ).color,
		'#040c14',
	);
	assert.equal(
		resolveStepSlideOverlay( {
			overlayColor: '#040c14ff',
			overlayTextOpacity: 10,
			overlayFarOpacity: 1,
		} ).color,
		'#040c14',
	);
} );

test( 'absent stops scale by legacy overlayOpacity (50 → text 42, far 0)', () => {
	const resolved = resolveStepSlideOverlay( { overlayOpacity: 50 } );
	assert.equal( resolved.text, 42 );
	assert.equal( resolved.far, 0 );
	const style = JSON.parse( JSON.stringify( resolved.style ) );
	assert.equal( style[ '--skvn-step-overlay-text' ], '42' );
	assert.equal( style[ '--skvn-step-overlay-far' ], '0' );
} );

test( 'saved stops are not multiplied by legacy overlayOpacity again', () => {
	const resolved = resolveStepSlideOverlay( {
		overlayOpacity: 50,
		overlayTextOpacity: 84,
		overlayFarOpacity: 0,
	} );
	assert.equal( resolved.text, 84 );
	assert.equal( resolved.far, 0 );
} );

test( 'one saved stop does not scale the missing stop', () => {
	const resolved = resolveStepSlideOverlay( {
		overlayOpacity: 50,
		overlayTextOpacity: 70,
	} );
	assert.equal( resolved.text, 70 );
	assert.equal( resolved.far, 0 );
} );

test( 'both stops at 0 omit the overlay span', () => {
	const resolved = resolveStepSlideOverlay( {
		overlayOpacity: 100,
		overlayTextOpacity: 0,
		overlayFarOpacity: 0,
	} );
	assert.equal( resolved.text, 0 );
	assert.equal( resolved.far, 0 );
	assert.equal( resolved.style, undefined );
} );

test( 'legacy overlayOpacity 0 with absent stops omits the span', () => {
	const resolved = resolveStepSlideOverlay( { overlayOpacity: 0 } );
	assert.equal( resolved.style, undefined );
} );

test( 'left, right, and center choose direction without a saved direction attribute', () => {
	const saveSource = readFileSync( new URL( 'save.tsx', pluginSrc ), 'utf8' );
	const block = JSON.parse(
		readFileSync( new URL( 'block.json', pluginSrc ), 'utf8' ),
	);
	assert.equal( saveSource.includes( 'overlayDirection' ), false );
	assert.equal( saveSource.includes( 'linear-gradient' ), false );
	assert.equal( saveSource.includes( 'opacity:1' ), false );
	assert.match( saveSource, /is-position-\$\{/ );
	assert.match( saveSource, /resolveStepSlideOverlay\(/ );
	assert.equal( block.version, '1.3.25' );
	assert.equal( Object.hasOwn( block.attributes, 'overlayDirection' ), false );
	assert.equal( block.attributes.overlayColor.type, 'string' );
	assert.equal( block.attributes.customOverlayColor.type, 'string' );
	assert.equal( block.attributes.overlayTextOpacity.type, 'number' );
	assert.equal( block.attributes.overlayFarOpacity.type, 'number' );
	assert.equal( Object.hasOwn( block.attributes.overlayColor, 'default' ), false );
	assert.equal(
		Object.hasOwn( block.attributes.customOverlayColor, 'default' ),
		false
	);
	assert.equal( Object.hasOwn( block.attributes.overlayTextOpacity, 'default' ), false );
	assert.equal( Object.hasOwn( block.attributes.overlayFarOpacity, 'default' ), false );
	assert.equal( block.attributes.overlayPreset.default, 'medium' );

	const styleCss = readFileSync(
		new URL( '../step-slider/style.css', pluginSrc ),
		'utf8',
	);
	const editorCss = readFileSync(
		new URL( '../step-slider/editor.css', pluginSrc ),
		'utf8',
	);
	for ( const css of [ styleCss, editorCss ] ) {
		const left = markerBlock( css, 'step-overlay-direction:left' );
		const right = markerBlock( css, 'step-overlay-direction:right' );
		const center = markerBlock( css, 'step-overlay-direction:center' );
		assert.match( left, /90deg/ );
		assert.equal( left.includes( '270deg' ), false );
		assert.match( right, /270deg/ );
		assert.match(
			center,
			/calc\(var\(--skvn-step-overlay-far, 0\) \* 1%\), transparent\) 0%/,
		);
		assert.match(
			center,
			/calc\(var\(--skvn-step-overlay-text, 84\) \* 1%\), transparent\) 50%/,
		);
		assert.match(
			center,
			/calc\(var\(--skvn-step-overlay-far, 0\) \* 1%\), transparent\) 100%/,
		);
		assert.equal( center.includes( '270deg' ), false );
		assert.equal( center.includes( '0.5 * 1%' ), false );
		assert.match( css, /calc\(var\(--skvn-step-overlay-text, 84\) \* 0\.5 \* 1%\), transparent\) 44%/ );
		assert.match( css, /calc\(var\(--skvn-step-overlay-far, 0\) \* 1%\), transparent\) 70%/ );
		assert.match( css, /60%, transparent\) 0%/ );
		assert.match( css, /0%, transparent\) 26%/ );
	}

	const oldStart = styleCss.indexOf( '.skvn-step-slide__overlay {' );
	const oldEnd = styleCss.indexOf( '}', oldStart );
	const oldRule = styleCss.slice( oldStart, oldEnd );
	assert.match( oldRule, /rgba\(4, 12, 20, 0\.84\)/ );
	assert.match( oldRule, /44%/ );
	assert.match( oldRule, /70%/ );
	assert.equal( oldRule.includes( '--skvn-step-overlay' ), false );
	assert.equal( editorCss.includes( '180deg' ), false );
	assert.equal( editorCss.includes( 'rgba(4, 12, 20, 0.08)' ), false );
} );

test( 'slug and custom overlay colors stay separate, and a legacy hex still renders', () => {
	assert.equal(
		resolveOverlayInk( { overlayColor: 'primary' } ),
		'var(--wp--preset--color--primary)',
	);
	assert.equal(
		resolveOverlayInk( {
			customOverlayColor: '#112233',
			overlayColor: 'primary',
		} ),
		'#112233',
	);
	assert.equal(
		resolveStepSlideOverlay( {
			overlayColor: '#0AF',
			overlayTextOpacity: 10,
			overlayFarOpacity: 1,
		} ).color,
		'#0af',
	);
	const picked = overlayColorAttributesFromPicker( '#112233', [
		{ slug: 'Ink', color: '#112233' },
	] );
	assert.equal( picked.overlayColor, 'ink' );
	assert.equal( picked.customOverlayColor, undefined );
	const custom = overlayColorAttributesFromPicker( '#abcdef', [
		{ slug: 'ink', color: '#112233' },
	] );
	assert.equal( custom.overlayColor, undefined );
	assert.equal( custom.customOverlayColor, '#abcdef' );
	const cleared = overlayColorAttributesFromPicker( undefined, [] );
	assert.equal( cleared.overlayColor, undefined );
	assert.equal( cleared.customOverlayColor, undefined );

	const deprecatedSource = readFileSync(
		new URL( 'deprecated.tsx', pluginSrc ),
		'utf8',
	);
	const snapshot = deprecatedSource.indexOf( 'save: saveOverlayCssVariables' );
	const older = deprecatedSource.indexOf( 'save: saveOverlayPresetClass' );
	assert.ok( snapshot !== -1 && older !== -1 && snapshot < older );

	const editSource = readFileSync( new URL( 'edit.tsx', pluginSrc ), 'utf8' );
	assert.equal( editSource.includes( 'type="color"' ), false );
	assert.match( editSource, /group="color"/ );
	assert.match( editSource, /PanelColorGradientSettings/ );
} );

function markerBlock( source, marker ) {
	const start = source.indexOf( marker );
	assert.notEqual( start, -1, marker );
	const next = source.indexOf( '/* step-overlay-direction:', start + marker.length );
	if ( next === -1 ) {
		return source.slice( start, Math.min( source.length, start + 1800 ) );
	}
	return source.slice( start, next );
}

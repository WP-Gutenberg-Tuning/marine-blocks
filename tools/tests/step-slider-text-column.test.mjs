// Class contract for Step Slider textColumn. Does not prove onsite PASS.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const pluginRoot = new URL(
	'../../wp-content/plugins/marine-blocks/',
	import.meta.url,
);

function readPlugin( relativePath ) {
	return readFileSync( new URL( relativePath, pluginRoot ), 'utf8' );
}

function sliceFunction( source, name ) {
	const start = source.indexOf( `function ${ name }` );
	assert.notEqual( start, -1, name );
	const open = source.indexOf( '{', start );
	let depth = 0;
	for ( let index = open; index < source.length; index++ ) {
		if ( source[ index ] === '{' ) {
			depth++;
		} else if ( source[ index ] === '}' ) {
			depth--;
			if ( depth === 0 ) {
				return source.slice( start, index + 1 );
			}
		}
	}
	throw new Error( `unclosed ${ name }` );
}

const helperSource = stripTypeScriptTypes(
	sliceFunction( readPlugin( 'src/step-slider/save.tsx' ), 'stepSliderTextColumnClass' ),
);
const { stepSliderTextColumnClass } = vm.runInNewContext(
	`${ helperSource }\n({ stepSliderTextColumnClass })`,
);

function savedClasses( textColumn ) {
	const token = stepSliderTextColumnClass( textColumn );
	const className = token ? `skvn-step-slider ${ token }` : 'skvn-step-slider';
	return className.split( /\s+/ ).filter( Boolean );
}

test( 'full screen and invalid values do not add is-text-contained', () => {
	for ( const value of [
		undefined,
		null,
		'',
		'fullscreen',
		'full',
		'wide',
		'CONTAINED',
	] ) {
		const classes = savedClasses( value );
		assert.equal( classes.includes( 'is-text-contained' ), false );
		assert.equal(
			classes.filter( ( item ) => item === 'skvn-step-slider' ).length,
			1,
		);
	}
} );

test( 'contained adds is-text-contained once', () => {
	const classes = savedClasses( 'contained' );
	assert.deepEqual( classes, [ 'skvn-step-slider', 'is-text-contained' ] );
	assert.equal(
		classes.filter( ( item ) => item === 'is-text-contained' ).length,
		1,
	);
} );

test( 'block.json keeps fullscreen as the default', () => {
	const block = JSON.parse( readPlugin( 'src/step-slider/block.json' ) );
	assert.equal( block.version, '1.3.25' );
	assert.equal( block.attributes.textColumn.default, 'fullscreen' );
	assert.deepEqual( block.attributes.textColumn.enum, [
		'fullscreen',
		'contained',
	] );
} );

test( 'PHP echoes the class only for the contained allowlist', () => {
	const php = readPlugin( 'modules/step-slider-render/step-slider-render.php' );
	assert.match( php, /function marine_blocks_normalize_step_text_column/ );
	assert.match(
		php,
		/return \( is_string\( \$value \) && 'contained' === \$value \) \? 'contained' : 'fullscreen';/,
	);
	assert.match(
		php,
		/if \( 'contained' === \$text_column \) \{\s*\$class_name \.= ' is-text-contained';/,
	);
	assert.equal( ( php.match( /is-text-contained/g ) ?? [] ).length, 1 );
} );

test( 'editor.css does not restore the rejected slide max-width rule', () => {
	const css = readPlugin( 'src/step-slider/editor.css' );
	assert.equal( css.includes( 'max-width: none' ), false );
	assert.equal( css.includes( 'max-width:none' ), false );
} );

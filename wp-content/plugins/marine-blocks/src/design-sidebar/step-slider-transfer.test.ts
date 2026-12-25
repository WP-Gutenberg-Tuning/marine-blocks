/**
 * Machine checks for Step Slider JSON build/read.
 * @wordpress/blocks is a WordPress runtime global, not an installed package.
 */

jest.mock(
	'@wordpress/blocks',
	() => ( {
		serialize( blocks ) {
			if ( ! Array.isArray( blocks ) ) {
				return '';
			}
			return blocks
				.map( ( block ) => {
					const name = block && typeof block.name === 'string' ? block.name : 'unknown';
					const token = name.indexOf( 'core/' ) === 0 ? name.slice( 5 ) : name;
					return '<!-- wp:' + token + ' -->';
				} )
				.join( '\n' );
		},
		parse( content ) {
			if ( typeof content !== 'string' || content.trim() === '' ) {
				return [];
			}
			const blocks = [];
			const re = /<!--\s*wp:([a-z0-9-]+(?:\/[a-z0-9-]+)?)/g;
			let match;
			while ( ( match = re.exec( content ) ) ) {
				const token = match[ 1 ];
				const name = token.includes( '/' ) ? token : 'core/' + token;
				blocks.push( {
					name,
					attributes: {},
					innerBlocks: name === 'core/heading'
						? [ { name: 'core/html', attributes: {}, innerBlocks: [] } ]
						: [],
				} );
			}
			return blocks;
		},
	} ),
	{ virtual: true }
);

import { buildStepSliderExport, readStepSliderExport } from './step-slider-transfer';

const SCHEMA = 'marine-blocks/step-slider-export';

function sliderBlock( fillPreset, extraAttributes = {}, slides ) {
	return {
		name: 'marine-blocks/step-slider',
		attributes: {
			align: 'full',
			heightMode: 'viewport',
			textColumn: 'fullscreen',
			fillPreset,
			progressColor: '#7ec8e3',
			textAnimation: 'slide',
			autoplay: true,
			pauseOnHover: true,
			showPlayButton: true,
			dwellPreset: '8',
			loop: true,
			tabHeight: 54,
			...extraAttributes,
		},
		innerBlocks: slides || [
			{
				name: 'marine-blocks/step-slide',
				attributes: { tabLabel: 'Sourcing' },
				innerBlocks: [
					{ name: 'core/heading', attributes: { content: 'Hello' }, innerBlocks: [] },
				],
			},
			{ name: 'core/paragraph', attributes: {}, innerBlocks: [] },
		],
	};
}

function built( result ) {
	if ( ! result.ok ) {
		throw new Error( result.error );
	}
	return result.value;
}

function opened( result ) {
	if ( 'error' in result ) {
		throw new Error( result.error + ' ' + result.key );
	}
	return result.document;
}

function file( parts = {} ) {
	return JSON.stringify( {
		schema: SCHEMA,
		schemaVersion: Object.prototype.hasOwnProperty.call( parts, 'schemaVersion' ) ? parts.schemaVersion : 1,
		slider: parts.slider || { fillPreset: 'deep-marine', progressColor: '#7ec8e3' },
		slides: parts.slides || [ { attributes: {}, innerContent: '' } ],
		...( parts.preset === undefined ? {} : { preset: parts.preset } ),
		...( parts.extra || {} ),
	} );
}

describe( 'buildStepSliderExport', () => {
	it( 'exports a default slider without a preset key', () => {
		const value = built( buildStepSliderExport( sliderBlock( 'deep-marine' ), { ready: false } ) );
		expect( value.schema ).toBe( SCHEMA );
		expect( value.schemaVersion ).toBe( 1 );
		expect( value.slider.fillPreset ).toBe( 'deep-marine' );
		expect( value ).not.toHaveProperty( 'preset' );
		expect( value.slides ).toHaveLength( 1 );
		expect( value.slides[ 0 ].innerContent ).toContain( 'wp:heading' );
		expect( value.slides[ 0 ].innerContent ).not.toContain( 'wp:marine-blocks/step-slide' );
	} );

	it( 'omits preset for process-strip', () => {
		const value = built(
			buildStepSliderExport( sliderBlock( 'process-strip' ), {
				ready: true,
				presets: [ { slug: 'process-strip', name: 'Process Strip', fills: [ '#0b1219' ] } ],
			} )
		);
		expect( value.slider.fillPreset ).toBe( 'process-strip' );
		expect( value ).not.toHaveProperty( 'preset' );
	} );

	it( 'includes a guest preset name and fills, including an empty slot, and no slug', () => {
		const fills = [ 'radial-gradient(circle, #fff, #000)', '' ];
		const value = built(
			buildStepSliderExport( sliderBlock( 'ocean-steps' ), {
				ready: true,
				presets: [ { slug: 'ocean-steps', name: 'Ocean Steps', fills } ],
			} )
		);
		expect( value.preset ).toEqual( { name: 'Ocean Steps', fills } );
		expect( value.preset ).not.toHaveProperty( 'slug' );
	} );

	it( 'omits preset when the guest slug is not in the snapshot', () => {
		const value = built(
			buildStepSliderExport( sliderBlock( 'ocean-steps' ), { ready: true, presets: [] } )
		);
		expect( value.slider.fillPreset ).toBe( 'ocean-steps' );
		expect( value ).not.toHaveProperty( 'preset' );
	} );

	it( 'does not export while a guest preset library is still loading', () => {
		expect( buildStepSliderExport( sliderBlock( 'ocean-steps' ), { ready: false } ) ).toEqual( {
			ok: false,
			error: 'library-loading',
		} );
	} );
} );

describe( 'readStepSliderExport', () => {
	it( 'rejects schemaVersion 2', () => {
		const result = readStepSliderExport( file( { schemaVersion: 2 } ) );
		expect( result ).toMatchObject( { error: 'unsupported-version' } );
		expect( result ).not.toHaveProperty( 'document' );
	} );

	it( 'rejects 0 slides and 9 slides', () => {
		const empty = readStepSliderExport( file( { slides: [] } ) );
		expect( empty ).toMatchObject( { error: 'invalid-slides' } );
		const nine = Array.from( { length: 9 }, () => ( { attributes: {}, innerContent: '' } ) );
		const tooMany = readStepSliderExport( file( { slides: nine } ) );
		expect( tooMany ).toMatchObject( { error: 'invalid-slides' } );
		expect( tooMany ).not.toHaveProperty( 'document' );
	} );

	it( 'turns a javascript: image URL into an empty string and keeps the rest of the file', () => {
		const document = opened( readStepSliderExport( file( {
			slides: [ {
				attributes: {
					backgroundImageUrl: 'javascript:alert(1)',
					tabLabel: 'Sourcing',
				},
				innerContent: '',
			} ],
		} ) ) );
		expect( document.slides[ 0 ].attributes.backgroundImageUrl ).toBe( '' );
		expect( document.slides[ 0 ].attributes.tabLabel ).toBe( 'Sourcing' );
	} );

	it( 'rejects progressColor when it is an object', () => {
		const result = readStepSliderExport( file( {
			slider: { fillPreset: 'deep-marine', progressColor: { slug: 'cyan', hex: '#7ec8e3' } },
		} ) );
		expect( result ).toMatchObject( { error: 'invalid-slider' } );
		expect( result ).not.toHaveProperty( 'document' );
	} );

	it( 'drops unknown keys', () => {
		const document = opened( readStepSliderExport( file( {
			slider: { fillPreset: 'deep-marine', progressColor: 'ocean-accent', extraKey: 'no' },
			slides: [ { attributes: { bonus: true, tabLabel: 'Sourcing' }, innerContent: '' } ],
		} ) ) );
		expect( document.slider ).not.toHaveProperty( 'extraKey' );
		expect( document.slider.progressColor ).toBe( 'ocean-accent' );
		expect( document.slides[ 0 ].attributes ).not.toHaveProperty( 'bonus' );
		expect( document.slides[ 0 ].attributes.tabLabel ).toBe( 'Sourcing' );
	} );

	it( 'keeps only a direct heading when inner content also has core/html', () => {
		const document = opened( readStepSliderExport( file( {
			slides: [ {
				attributes: {},
				innerContent: '<!-- wp:heading --><h2>Hi</h2><!-- /wp:heading -->\n<!-- wp:html --><div>x</div><!-- /wp:html -->',
			} ],
		} ) ) );
		expect( document.slides[ 0 ].innerBlocks.map( ( block ) => block.name ) ).toEqual( [ 'core/heading' ] );
		expect( document.slides[ 0 ].innerBlocks[ 0 ].innerBlocks[ 0 ].name ).toBe( 'core/html' );
	} );

	it( 'rejects inner content that is only core/html', () => {
		const result = readStepSliderExport( file( {
			slides: [ {
				attributes: {},
				innerContent: '<!-- wp:html --><div>x</div><!-- /wp:html -->',
			} ],
		} ) );
		expect( result ).toMatchObject( { error: 'invalid-inner-content' } );
		expect( result ).not.toHaveProperty( 'document' );
	} );

	it( 'keeps backgroundImageId 4821 unchanged', () => {
		const document = opened( readStepSliderExport( file( {
			slides: [ {
				attributes: {
					backgroundImageId: 4821,
					backgroundImageUrl: 'https://cdn.example/photo.png',
				},
				innerContent: '',
			} ],
		} ) ) );
		expect( document.slides[ 0 ].attributes.backgroundImageId ).toBe( 4821 );
		expect( document.slides[ 0 ].attributes.backgroundImageUrl ).toBe( 'https://cdn.example/photo.png' );
	} );
} );

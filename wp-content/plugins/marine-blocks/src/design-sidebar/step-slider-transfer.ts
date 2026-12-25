/**
 * Step Slider JSON export / import. Pure module: no React, no AJAX.
 * Attribute keys match src/step-slider/block.json and src/step-slide/block.json.
 * Content blocks match ALLOWED_CONTENT_BLOCKS in src/step-slide/edit.tsx.
 * Slide count matches MAX_STEPS in src/step-slider/edit.tsx.
 */

import { parse, serialize } from '@wordpress/blocks';
import { sanitizeSlideFillBackground } from '../slide/fill';
import {
	DEEP_MARINE_SLUG,
	PROCESS_STRIP_SLUG,
} from '../step-slide/fill-preset';

export const STEP_SLIDER_EXPORT_SCHEMA = 'marine-blocks/step-slider-export';

const SCHEMA_VERSION = 1;
const MAX_SLIDES = 8;
const MAX_PASTE_LENGTH = 500000;
const MAX_INNER_CONTENT_LENGTH = 100000;
const MAX_SLUG_LENGTH = 80;
const MAX_URL_LENGTH = 2048;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ALLOWED_CONTENT_BLOCKS = [
	'core/heading',
	'core/paragraph',
	'core/list',
	'core/buttons',
];

const ALIGN = [ 'wide', 'full' ];
const HEIGHT_MODE = [ 'viewport', 'tall', 'content' ];
const TEXT_COLUMN = [ 'fullscreen', 'contained' ];
const TEXT_ANIMATION = [ 'slide', 'rise' ];
const DWELL_PRESET = [ '5', '8', '10' ];
const OVERLAY_PRESET = [ 'light', 'medium', 'strong' ];
const FILL_MODE = [ 'default', 'custom', 'transparent' ];
const TEXT_POSITION = [ 'left', 'center', 'right' ];

export type TransferBlock = {
	name?: string;
	attributes?: Record< string, unknown >;
	innerBlocks?: TransferBlock[];
};

export type StepFillPresetSnapshotRow = {
	slug: string;
	name: string;
	fills: readonly string[];
};

export type StepSliderExportLibrary =
	| { ready: false }
	| { ready: true; presets: readonly StepFillPresetSnapshotRow[] };

export type StepSliderExportPreset = {
	name: string;
	fills: string[];
};

export type StepSliderExportSlide = {
	attributes: Record< string, unknown >;
	innerContent: string;
};

export type StepSliderExportValue = {
	schema: typeof STEP_SLIDER_EXPORT_SCHEMA;
	schemaVersion: 1;
	slider: Record< string, unknown >;
	slides: StepSliderExportSlide[];
	preset?: StepSliderExportPreset;
};

export type StepSliderTransferSlide = StepSliderExportSlide & {
	innerBlocks: TransferBlock[];
};

export type StepSliderTransferDocument = {
	schema: typeof STEP_SLIDER_EXPORT_SCHEMA;
	schemaVersion: 1;
	slider: Record< string, unknown >;
	slides: StepSliderTransferSlide[];
	preset?: StepSliderExportPreset;
};

export type BuildStepSliderExportError =
	| 'library-loading'
	| 'not-step-slider'
	| 'no-slides';

export type BuildStepSliderExportResult =
	| { ok: true; value: StepSliderExportValue }
	| { ok: false; error: BuildStepSliderExportError };

export type ReadStepSliderExportError =
	| 'invalid-json'
	| 'too-long'
	| 'invalid-schema'
	| 'unsupported-version'
	| 'invalid-slider'
	| 'invalid-slides'
	| 'invalid-preset'
	| 'invalid-inner-content';

export type ReadStepSliderExportResult =
	| { document: StepSliderTransferDocument }
	| { error: ReadStepSliderExportError; key: string };

class TransferReadError extends Error {
	code: ReadStepSliderExportError;
	key: string;

	constructor( code: ReadStepSliderExportError, key: string ) {
		super( code );
		this.code = code;
		this.key = key;
	}
}

function fail( code: ReadStepSliderExportError, key: string ): never {
	throw new TransferReadError( code, key );
}

function isRecord( value: unknown ): value is Record< string, unknown > {
	return Boolean( value ) && typeof value === 'object' && ! Array.isArray( value );
}

export function isReservedFillPresetSlug( slug: string ): boolean {
	return slug === DEEP_MARINE_SLUG || slug === PROCESS_STRIP_SLUG;
}

function isSlug( value: string ): boolean {
	return value.length >= 1 && value.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test( value );
}

function oneLine( value: unknown, max: number, min: number ): string | undefined {
	if ( typeof value !== 'string' ) {
		return undefined;
	}
	if ( /[\r\n]/.test( value ) ) {
		return undefined;
	}
	const trimmed = value.trim();
	if ( trimmed.length < min || trimmed.length > max ) {
		return undefined;
	}
	return trimmed;
}

function oneOf( value: unknown, allowed: readonly string[] ): string | undefined {
	return typeof value === 'string' && allowed.includes( value ) ? value : undefined;
}

function finiteNumber( value: unknown ): number | undefined {
	return typeof value === 'number' && Number.isFinite( value ) ? value : undefined;
}

function clamp( value: number, min: number, max: number ): number {
	return Math.min( max, Math.max( min, value ) );
}

function readHttpUrl( value: unknown ): '' | string | undefined {
	if ( typeof value !== 'string' ) {
		return undefined;
	}
	const trimmed = value.trim();
	if ( trimmed.length > MAX_URL_LENGTH ) {
		return undefined;
	}
	if ( trimmed === '' ) {
		return '';
	}
	let protocol = '';
	try {
		protocol = new URL( trimmed ).protocol;
	} catch {
		return '';
	}
	if ( protocol !== 'http:' && protocol !== 'https:' ) {
		return '';
	}
	return trimmed;
}

function readFocalPoint( value: unknown ): { x: number; y: number } | undefined {
	if ( ! isRecord( value ) ) {
		return undefined;
	}
	const x = finiteNumber( value.x );
	const y = finiteNumber( value.y );
	if ( x === undefined || y === undefined ) {
		return undefined;
	}
	return { x: clamp( x, 0, 1 ), y: clamp( y, 0, 1 ) };
}

function collectSliderAttributes(
	raw: Record< string, unknown >,
	mode: 'export' | 'read'
): Record< string, unknown > {
	const out: Record< string, unknown > = {};
	const take = ( key: string, value: unknown ) => {
		if ( ! Object.prototype.hasOwnProperty.call( raw, key ) ) {
			return;
		}
		if ( value === undefined ) {
			if ( mode === 'read' ) {
				fail( 'invalid-slider', 'slider.' + key );
			}
			return;
		}
		out[ key ] = value;
	};

	take( 'align', oneOf( raw.align, ALIGN ) );
	take( 'heightMode', oneOf( raw.heightMode, HEIGHT_MODE ) );
	take( 'textColumn', oneOf( raw.textColumn, TEXT_COLUMN ) );
	take( 'fillPreset', typeof raw.fillPreset === 'string' && isSlug( raw.fillPreset.trim() ) ? raw.fillPreset.trim() : undefined );
	take( 'progressColor', oneLine( raw.progressColor, 200, 1 ) );
	take( 'textAnimation', oneOf( raw.textAnimation, TEXT_ANIMATION ) );
	take( 'autoplay', typeof raw.autoplay === 'boolean' ? raw.autoplay : undefined );
	take( 'pauseOnHover', typeof raw.pauseOnHover === 'boolean' ? raw.pauseOnHover : undefined );
	take( 'showPlayButton', typeof raw.showPlayButton === 'boolean' ? raw.showPlayButton : undefined );
	take( 'loop', typeof raw.loop === 'boolean' ? raw.loop : undefined );
	take( 'dwellPreset', oneOf( raw.dwellPreset, DWELL_PRESET ) );
	take( 'tabHeight', finiteNumber( raw.tabHeight ) );
	return out;
}

function collectSlideAttributes(
	raw: Record< string, unknown >,
	mode: 'export' | 'read'
): Record< string, unknown > {
	const out: Record< string, unknown > = {};
	const take = ( key: string, value: unknown, reject: ReadStepSliderExportError = 'invalid-slides' ) => {
		if ( ! Object.prototype.hasOwnProperty.call( raw, key ) ) {
			return;
		}
		if ( value === undefined ) {
			if ( mode === 'read' ) {
				fail( reject, 'slides.attributes.' + key );
			}
			return;
		}
		out[ key ] = value;
	};

	const imageId = raw.backgroundImageId;
	take(
		'backgroundImageId',
		typeof imageId === 'number' && Number.isInteger( imageId ) && imageId >= 0 ? imageId : undefined
	);
	if ( Object.prototype.hasOwnProperty.call( raw, 'backgroundImageUrl' ) ) {
		const url = readHttpUrl( raw.backgroundImageUrl );
		if ( url === undefined ) {
			if ( mode === 'read' ) {
				fail( 'invalid-slides', 'slides.attributes.backgroundImageUrl' );
			}
		} else {
			out.backgroundImageUrl = url;
		}
	}
	take( 'backgroundImageAlt', oneLine( raw.backgroundImageAlt, 200, 0 ) );
	if ( Object.prototype.hasOwnProperty.call( raw, 'backgroundImageFocalPoint' ) ) {
		const focal = readFocalPoint( raw.backgroundImageFocalPoint );
		if ( focal ) {
			out.backgroundImageFocalPoint = focal;
		}
	}
	take( 'overlayPreset', oneOf( raw.overlayPreset, OVERLAY_PRESET ) );
	const overlayOpacity = finiteNumber( raw.overlayOpacity );
	take( 'overlayOpacity', overlayOpacity === undefined ? undefined : clamp( overlayOpacity, 0, 100 ) );
	take( 'overlayColor', oneLine( raw.overlayColor, 200, 0 ) );
	take( 'customOverlayColor', oneLine( raw.customOverlayColor, 200, 0 ) );
	const textOpacity = finiteNumber( raw.overlayTextOpacity );
	take( 'overlayTextOpacity', textOpacity === undefined ? undefined : clamp( textOpacity, 0, 100 ) );
	const farOpacity = finiteNumber( raw.overlayFarOpacity );
	take( 'overlayFarOpacity', farOpacity === undefined ? undefined : clamp( farOpacity, 0, 100 ) );
	take( 'backgroundFillMode', oneOf( raw.backgroundFillMode, FILL_MODE ) );
	if ( Object.prototype.hasOwnProperty.call( raw, 'backgroundFillColor' ) ) {
		if ( typeof raw.backgroundFillColor !== 'string' ) {
			if ( mode === 'read' ) {
				fail( 'invalid-slides', 'slides.attributes.backgroundFillColor' );
			}
		} else {
			out.backgroundFillColor = sanitizeSlideFillBackground( raw.backgroundFillColor );
		}
	}
	if ( Object.prototype.hasOwnProperty.call( raw, 'backgroundFillGradient' ) ) {
		if ( typeof raw.backgroundFillGradient !== 'string' ) {
			if ( mode === 'read' ) {
				fail( 'invalid-slides', 'slides.attributes.backgroundFillGradient' );
			}
		} else {
			out.backgroundFillGradient = sanitizeSlideFillBackground( raw.backgroundFillGradient );
		}
	}
	take( 'textSurface', typeof raw.textSurface === 'boolean' ? raw.textSurface : undefined );
	take( 'tabLabel', oneLine( raw.tabLabel, 80, 0 ) );
	take( 'textPosition', oneOf( raw.textPosition, TEXT_POSITION ) );
	return out;
}

function presetFromRow( row: StepFillPresetSnapshotRow ): StepSliderExportPreset | undefined {
	if ( ! row || typeof row.name !== 'string' || ! Array.isArray( row.fills ) ) {
		return undefined;
	}
	const name = oneLine( row.name, 200, 1 );
	if ( ! name ) {
		return undefined;
	}
	if ( row.fills.length < 1 || row.fills.length > MAX_SLIDES ) {
		return undefined;
	}
	if ( ! row.fills.every( ( fill ) => typeof fill === 'string' ) ) {
		return undefined;
	}
	if ( ! row.fills.some( ( fill ) => fill.trim() !== '' ) ) {
		return undefined;
	}
	return { name, fills: [ ...row.fills ] };
}

function presetForExport(
	fillPreset: string,
	library: StepSliderExportLibrary
): StepSliderExportPreset | undefined | 'loading' {
	if ( ! fillPreset || isReservedFillPresetSlug( fillPreset ) ) {
		return undefined;
	}
	if ( ! library.ready ) {
		return 'loading';
	}
	const row = library.presets.find( ( preset ) => preset && preset.slug === fillPreset );
	if ( ! row ) {
		return undefined;
	}
	return presetFromRow( row );
}

function readPreset( value: unknown ): StepSliderExportPreset | undefined {
	if ( ! isRecord( value ) ) {
		fail( 'invalid-preset', 'preset' );
	}
	const name = oneLine( value.name, 200, 1 );
	if ( ! name ) {
		fail( 'invalid-preset', 'preset.name' );
	}
	if ( ! Array.isArray( value.fills ) || value.fills.length < 1 || value.fills.length > MAX_SLIDES ) {
		fail( 'invalid-preset', 'preset.fills' );
	}
	if ( ! value.fills.every( ( fill ) => typeof fill === 'string' ) ) {
		fail( 'invalid-preset', 'preset.fills' );
	}
	if ( ! value.fills.some( ( fill ) => fill.trim() !== '' ) ) {
		fail( 'invalid-preset', 'preset.fills' );
	}
	return { name, fills: [ ...value.fills ] };
}

function isAllowedContentBlock( value: unknown ): value is TransferBlock {
	return isRecord( value ) && typeof value.name === 'string' && ALLOWED_CONTENT_BLOCKS.includes( value.name );
}

function readInnerContent( content: unknown, index: number ): TransferBlock[] {
	if ( typeof content !== 'string' ) {
		fail( 'invalid-inner-content', 'slides[' + index + '].innerContent' );
	}
	if ( content.length > MAX_INNER_CONTENT_LENGTH ) {
		fail( 'invalid-inner-content', 'slides[' + index + '].innerContent' );
	}
	if ( content.trim() === '' ) {
		return [];
	}
	const parsed: unknown = parse( content );
	const list = Array.isArray( parsed ) ? parsed : [];
	// Direct children only. Inner trees of heading, paragraph, list, and buttons stay as parsed.
	const kept = list.filter( isAllowedContentBlock );
	if ( kept.length === 0 && /<!--\s*wp:/i.test( content ) ) {
		fail( 'invalid-inner-content', 'slides[' + index + '].innerContent' );
	}
	return kept;
}

export function buildStepSliderExport(
	slider: TransferBlock | null | undefined,
	library: StepSliderExportLibrary
): BuildStepSliderExportResult {
	if ( ! slider || slider.name !== 'marine-blocks/step-slider' ) {
		return { ok: false, error: 'not-step-slider' };
	}

	const rawAttrs = isRecord( slider.attributes ) ? slider.attributes : {};
	const sliderAttributes = collectSliderAttributes( rawAttrs, 'export' );
	const fillPreset = typeof sliderAttributes.fillPreset === 'string' ? sliderAttributes.fillPreset : '';
	const preset = presetForExport( fillPreset, library );
	if ( preset === 'loading' ) {
		return { ok: false, error: 'library-loading' };
	}

	const slides: StepSliderExportSlide[] = [];
	const inner = Array.isArray( slider.innerBlocks ) ? slider.innerBlocks : [];
	for ( const block of inner ) {
		if ( ! block || block.name !== 'marine-blocks/step-slide' ) {
			continue;
		}
		const rawSlide = isRecord( block.attributes ) ? block.attributes : {};
		const serialized = serialize( Array.isArray( block.innerBlocks ) ? block.innerBlocks : [] );
		slides.push( {
			attributes: collectSlideAttributes( rawSlide, 'export' ),
			innerContent: typeof serialized === 'string' ? serialized : '',
		} );
	}
	if ( slides.length < 1 || slides.length > MAX_SLIDES ) {
		// More than MAX_STEPS cannot be imported. Do not write that file.
		return { ok: false, error: 'no-slides' };
	}

	const value: StepSliderExportValue = {
		schema: STEP_SLIDER_EXPORT_SCHEMA,
		schemaVersion: SCHEMA_VERSION,
		slider: sliderAttributes,
		slides,
	};
	if ( preset ) {
		value.preset = preset;
	}
	return { ok: true, value };
}

export function readStepSliderExport( text: string ): ReadStepSliderExportResult {
	try {
		if ( typeof text !== 'string' ) {
			fail( 'invalid-json', 'json' );
		}
		if ( text.length > MAX_PASTE_LENGTH ) {
			fail( 'too-long', 'text' );
		}
		let parsed: unknown;
		try {
			parsed = JSON.parse( text );
		} catch {
			fail( 'invalid-json', 'json' );
		}
		if ( ! isRecord( parsed ) ) {
			fail( 'invalid-schema', 'root' );
		}
		if ( parsed.schema !== STEP_SLIDER_EXPORT_SCHEMA ) {
			fail( 'invalid-schema', 'schema' );
		}
		if ( ! Object.prototype.hasOwnProperty.call( parsed, 'schemaVersion' ) ) {
			fail( 'invalid-schema', 'schemaVersion' );
		}
		if ( parsed.schemaVersion !== SCHEMA_VERSION ) {
			fail( 'unsupported-version', 'schemaVersion' );
		}
		if ( ! isRecord( parsed.slider ) ) {
			fail( 'invalid-schema', 'slider' );
		}
		if ( ! Array.isArray( parsed.slides ) ) {
			fail( 'invalid-schema', 'slides' );
		}
		if ( parsed.slides.length < 1 || parsed.slides.length > MAX_SLIDES ) {
			fail( 'invalid-slides', 'slides' );
		}

		const slider = collectSliderAttributes( parsed.slider, 'read' );
		const slides: StepSliderTransferSlide[] = parsed.slides.map( ( slide, index ) => {
			if ( ! isRecord( slide ) ) {
				fail( 'invalid-slides', 'slides[' + index + ']' );
			}
			if ( ! Object.prototype.hasOwnProperty.call( slide, 'innerContent' ) ) {
				fail( 'invalid-inner-content', 'slides[' + index + '].innerContent' );
			}
			const rawAttributes = Object.prototype.hasOwnProperty.call( slide, 'attributes' ) ? slide.attributes : {};
			if ( ! isRecord( rawAttributes ) ) {
				fail( 'invalid-slides', 'slides[' + index + '].attributes' );
			}
			return {
				attributes: collectSlideAttributes( rawAttributes, 'read' ),
				innerContent: slide.innerContent as string,
				innerBlocks: readInnerContent( slide.innerContent, index ),
			};
		} );

		const document: StepSliderTransferDocument = {
			schema: STEP_SLIDER_EXPORT_SCHEMA,
			schemaVersion: SCHEMA_VERSION,
			slider,
			slides,
		};
		if ( Object.prototype.hasOwnProperty.call( parsed, 'preset' ) ) {
			document.preset = readPreset( parsed.preset );
		}
		return { document };
	} catch ( error ) {
		if ( error instanceof TransferReadError ) {
			return { error: error.code, key: error.key };
		}
		return { error: 'invalid-json', key: 'json' };
	}
}

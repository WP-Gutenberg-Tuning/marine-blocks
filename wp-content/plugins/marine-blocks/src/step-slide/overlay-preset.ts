const OVERLAY_PRESETS = [ 'light', 'medium', 'strong' ] as const;

export function normalizeOverlayPreset( value: string | undefined ): string {
	return ( OVERLAY_PRESETS as readonly string[] ).includes( value || '' )
		? ( value as string )
		: 'medium';
}

export function stepSlideOverlayClassName( overlayPreset: string | undefined ): string {
	return `skvn-step-slide__overlay is-overlay-${ normalizeOverlayPreset( overlayPreset ) }`;
}

export function stepSlideOverlayStyle(
	overlayOpacity: number
): { opacity: number } | undefined {
	return overlayOpacity !== 100 ? { opacity: overlayOpacity / 100 } : undefined;
}

export const STEP_SLIDE_OVERLAY_COLOR_DEFAULT = '#040c14';
export const STEP_SLIDE_OVERLAY_TEXT_DEFAULT = 84;
export const STEP_SLIDE_OVERLAY_FAR_DEFAULT = 0;

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * One ink color. Only #rgb or #rrggbb. Anything else is the default.
 * Read path: do not trust the saved attribute.
 */
export function normalizeOverlayColor( value: unknown ): string {
	if ( typeof value === 'string' && HEX_COLOR.test( value.trim() ) ) {
		return value.trim().toLowerCase();
	}
	return STEP_SLIDE_OVERLAY_COLOR_DEFAULT;
}

/**
 * `input type="color"` only accepts #rrggbb. Expand a stored #rgb for display.
 * The saved attribute stays as the author entered it until they pick again.
 */
export function overlayColorForPicker( value: unknown ): string {
	const hex = normalizeOverlayColor( value );
	if ( hex.length === 4 ) {
		return `#${ hex[ 1 ] }${ hex[ 1 ] }${ hex[ 2 ] }${ hex[ 2 ] }${ hex[ 3 ] }${ hex[ 3 ] }`;
	}
	return hex;
}

const OVERLAY_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeOverlayColorSlug( value: unknown ): string | undefined {
	if ( typeof value !== 'string' ) {
		return undefined;
	}
	const slug = value.trim().toLowerCase();
	return OVERLAY_SLUG.test( slug ) ? slug : undefined;
}

function hexOrUndefined( value: unknown ): string | undefined {
	if ( typeof value === 'string' && HEX_COLOR.test( value.trim() ) ) {
		return value.trim().toLowerCase();
	}
	return undefined;
}

function expandHex( value: string ): string {
	const hex = value.trim().toLowerCase();
	if ( /^#[0-9a-f]{3}$/.test( hex ) ) {
		return `#${ hex[ 1 ] }${ hex[ 1 ] }${ hex[ 2 ] }${ hex[ 2 ] }${ hex[ 3 ] }${ hex[ 3 ] }`;
	}
	return hex;
}

/**
 * Ink for `--skvn-step-overlay-color`.
 * Valid custom hex, then a legacy hex still stored on `overlayColor`,
 * then a palette slug as `var(--wp--preset--color--{slug})`, else #040c14.
 * PHP `marine_blocks_step_overlay_ink()` uses the same order.
 */
export function resolveOverlayInk(
	attributes: {
		overlayColor?: unknown;
		customOverlayColor?: unknown;
	} = {}
): string {
	const custom = hexOrUndefined( attributes.customOverlayColor );
	if ( custom ) {
		return custom;
	}
	const legacy = hexOrUndefined( attributes.overlayColor );
	if ( legacy ) {
		return legacy;
	}
	const slug = normalizeOverlayColorSlug( attributes.overlayColor );
	if ( slug ) {
		return `var(--wp--preset--color--${ slug })`;
	}
	return STEP_SLIDE_OVERLAY_COLOR_DEFAULT;
}

export type OverlayPaletteColor = {
	slug: string;
	color: string;
};

export function collectOverlayPalette( ...sources: unknown[] ): OverlayPaletteColor[] {
	const out: OverlayPaletteColor[] = [];
	const visit = ( value: unknown ) => {
		if ( ! value ) {
			return;
		}
		if ( Array.isArray( value ) ) {
			for ( const entry of value ) {
				if ( ! entry || typeof entry !== 'object' ) {
					continue;
				}
				const record = entry as {
					slug?: unknown;
					color?: unknown;
					colors?: unknown;
				};
				if (
					typeof record.slug === 'string' &&
					typeof record.color === 'string'
				) {
					out.push( { slug: record.slug, color: record.color } );
					continue;
				}
				if ( record.colors ) {
					visit( record.colors );
				}
			}
			return;
		}
		if ( typeof value === 'object' ) {
			const record = value as {
				theme?: unknown;
				default?: unknown;
				custom?: unknown;
				colors?: unknown;
			};
			visit( record.theme );
			visit( record.default );
			visit( record.custom );
			visit( record.colors );
		}
	};
	for ( const source of sources ) {
		visit( source );
	}
	return out;
}

/**
 * Palette match stores the slug and clears custom. Any other #rgb/#rrggbb
 * stores custom and clears the slug. Empty clears both so the read path
 * shows #040c14.
 */
export function overlayColorAttributesFromPicker(
	value: unknown,
	palette: ReadonlyArray< { slug?: unknown; color?: unknown } > = []
): { overlayColor?: string; customOverlayColor?: string } {
	if ( typeof value !== 'string' || value.trim() === '' ) {
		return { overlayColor: undefined, customOverlayColor: undefined };
	}
	const trimmed = value.trim();
	const needle = expandHex( trimmed );
	const matched = palette.find( ( entry ) => {
		if ( typeof entry?.color !== 'string' || typeof entry?.slug !== 'string' ) {
			return false;
		}
		return expandHex( entry.color ) === needle;
	} );
	const slug = matched ? normalizeOverlayColorSlug( matched.slug ) : undefined;
	if ( slug ) {
		return { overlayColor: slug, customOverlayColor: undefined };
	}
	const custom = hexOrUndefined( trimmed );
	if ( custom ) {
		return { overlayColor: undefined, customOverlayColor: custom };
	}
	return { overlayColor: undefined, customOverlayColor: undefined };
}

function isAbsentStop( value: unknown ): boolean {
	return value === undefined;
}

function stopOrDefault( value: unknown, fallback: number ): number {
	if (
		typeof value === 'number' &&
		Number.isFinite( value ) &&
		value >= 0 &&
		value <= 100
	) {
		return value;
	}
	return fallback;
}

function legacyOverlayOpacity( value: unknown ): number {
	if ( typeof value !== 'number' || ! Number.isFinite( value ) ) {
		return 100;
	}
	return Math.min( 100, Math.max( 0, value ) );
}

type ResolvedStepSlideOverlay = {
	color: string;
	text: number;
	far: number;
	style?: Record< string, string >;
};

/**
 * Read path for the ink and the two stops.
 * Both new stops absent: scale the published 84 / 0 pair by legacy
 * overlayOpacity (50 → text 42, far 0). A stop that is already saved is
 * not scaled again. block.json has no default for these three attributes
 * so a missing stop stays undefined instead of looking like 84 / 0.
 * Direction is not returned: CSS reads is-position-left|center|right.
 */
export function resolveStepSlideOverlay(
	attributes: {
		overlayColor?: unknown;
		customOverlayColor?: unknown;
		overlayTextOpacity?: unknown;
		overlayFarOpacity?: unknown;
		overlayOpacity?: unknown;
	} = {}
): ResolvedStepSlideOverlay {
	const color = resolveOverlayInk( attributes );
	const textValue = attributes.overlayTextOpacity;
	const farValue = attributes.overlayFarOpacity;

	let text: number;
	let far: number;

	if ( isAbsentStop( textValue ) && isAbsentStop( farValue ) ) {
		const opacity = legacyOverlayOpacity( attributes.overlayOpacity );
		text = Math.round( ( STEP_SLIDE_OVERLAY_TEXT_DEFAULT * opacity ) / 100 );
		far = Math.round( ( STEP_SLIDE_OVERLAY_FAR_DEFAULT * opacity ) / 100 );
	} else {
		text = stopOrDefault( textValue, STEP_SLIDE_OVERLAY_TEXT_DEFAULT );
		far = stopOrDefault( farValue, STEP_SLIDE_OVERLAY_FAR_DEFAULT );
	}

	if ( text === 0 && far === 0 ) {
		return { color, text, far };
	}

	return {
		color,
		text,
		far,
		style: {
			'--skvn-step-overlay-color': color,
			'--skvn-step-overlay-text': String( text ),
			'--skvn-step-overlay-far': String( far ),
		},
	};
}

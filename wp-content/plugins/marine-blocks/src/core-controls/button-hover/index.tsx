import { InspectorControls } from '@wordpress/block-editor';
import { SelectControl } from '@wordpress/components';
import { PanelColorGradientSettings } from '../../shared/panel-color-gradient-settings';
import { useEffect } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import type { BlockConfiguration } from '@wordpress/blocks';

import { isCoreControlEnabled } from '../config';
import { BUTTON_HOVER_ATTRIBUTES } from './attributes';
import './style.css';

const PRESET_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const HOVER_MOTIONS = [ 'rise', 'pop', 'slide', 'wipe', 'bounce' ] as const;
type HoverMotion = ( typeof HOVER_MOTIONS )[ number ];

function hoverAnimation( value: unknown ): '' | HoverMotion {
	if (
		value === 'rise' ||
		value === 'pop' ||
		value === 'slide' ||
		value === 'wipe' ||
		value === 'bounce'
	) {
		return value;
	}
	return '';
}

function motionUsesEasing( animation: '' | HoverMotion ): boolean {
	return (
		animation === 'rise' ||
		animation === 'pop' ||
		animation === 'slide' ||
		animation === 'wipe'
	);
}

function hoverEasing(
	value: unknown
): 'ease-in' | 'ease-out' | 'ease-in-out' {
	if (
		value === 'ease-in' ||
		value === 'ease-out' ||
		value === 'ease-in-out'
	) {
		return value;
	}
	return 'ease-in-out';
}

type HoverFields = {
	text: string;
	background: string;
	gradient: string;
	animation: '' | HoverMotion;
	easing: 'ease-in' | 'ease-out' | 'ease-in-out';
};

function hoverHasValues( fields: HoverFields ): boolean {
	return (
		fields.text !== '' ||
		fields.background !== '' ||
		fields.gradient !== '' ||
		fields.animation !== ''
	);
}

function hoverSame( left: HoverFields, right: HoverFields ): boolean {
	return (
		left.text === right.text &&
		left.background === right.background &&
		left.gradient === right.gradient &&
		left.animation === right.animation &&
		left.easing === right.easing
	);
}

function hoverFromAttributes(
	attributes: Record< string, unknown >
): HoverFields {
	return {
		text:
			typeof attributes.skvnHoverTextColor === 'string'
				? attributes.skvnHoverTextColor
				: '',
		background:
			typeof attributes.skvnHoverBgColor === 'string'
				? attributes.skvnHoverBgColor
				: '',
		gradient:
			typeof attributes.skvnHoverBgGradient === 'string'
				? attributes.skvnHoverBgGradient
				: '',
		animation: hoverAnimation( attributes.skvnHoverAnimation ),
		easing: hoverEasing( attributes.skvnHoverEasing ),
	};
}

/**
 * Copy/Paste styles only carries the core `style` object. Hover lives in
 * `style.skvnHover` so that paste includes it. Top-level attributes stay
 * for blocks saved before the mirror existed.
 */
function hoverFromStyle( style: unknown ): HoverFields | null {
	if ( ! style || typeof style !== 'object' ) {
		return null;
	}
	const mirror = ( style as { skvnHover?: unknown } ).skvnHover;
	if ( ! mirror || typeof mirror !== 'object' ) {
		return null;
	}
	const record = mirror as Record< string, unknown >;
	return {
		text: typeof record.text === 'string' ? record.text : '',
		background:
			typeof record.background === 'string' ? record.background : '',
		gradient: typeof record.gradient === 'string' ? record.gradient : '',
		animation: hoverAnimation( record.animation ),
		easing: hoverEasing( record.easing ),
	};
}

function effectiveHover(
	attributes: Record< string, unknown >
): HoverFields {
	return hoverFromStyle( attributes.style ) ?? hoverFromAttributes( attributes );
}

function hoverMirror( fields: HoverFields ): Record< string, string > | undefined {
	if ( ! hoverHasValues( fields ) ) {
		return undefined;
	}
	const packed: Record< string, string > = {};
	if ( fields.text ) {
		packed.text = fields.text;
	}
	if ( fields.background ) {
		packed.background = fields.background;
	}
	if ( fields.gradient ) {
		packed.gradient = fields.gradient;
	}
	if ( fields.animation ) {
		packed.animation = fields.animation;
	}
	if ( fields.easing !== 'ease-in-out' ) {
		packed.easing = fields.easing;
	}
	return packed;
}

function hoverAttributePatch(
	attributes: Record< string, unknown >,
	fields: HoverFields
): Record< string, unknown > {
	const style = {
		...( ( attributes.style as Record< string, unknown > | undefined ) ??
			{} ),
	};
	const packed = hoverMirror( fields );
	if ( packed ) {
		style.skvnHover = packed;
	} else {
		delete style.skvnHover;
	}
	return {
		skvnHoverTextColor: fields.text,
		skvnHoverBgColor: fields.background,
		skvnHoverBgGradient: fields.gradient,
		skvnHoverAnimation: fields.animation,
		skvnHoverEasing: fields.easing === 'ease-in-out' ? '' : fields.easing,
		style,
	};
}

function isPaintValue( value: string ): boolean {
	const clean = value.trim();
	return (
		/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test( clean ) ||
		/^(?:linear|radial|conic)-gradient\(/i.test( clean ) ||
		/^rgba?\(/i.test( clean ) ||
		/^var\(--wp--preset--(?:gradient|color)--[a-z0-9-]+\)$/i.test( clean )
	);
}

/**
 * Resting paint of core/button, used only to hold the link still while Rise
 * fills from the bottom. Empty when the block has no readable background.
 */
function buttonRestBackground( attributes: Record< string, unknown > ): string {
	const style = attributes.style;
	const color =
		style && typeof style === 'object'
			? (
					style as {
						color?: { background?: unknown; gradient?: unknown };
					}
			  ).color
			: undefined;
	const customGradient = color?.gradient;
	if ( typeof customGradient === 'string' && isPaintValue( customGradient ) ) {
		return customGradient.trim();
	}
	const gradientSlug = attributes.gradient;
	if (
		typeof gradientSlug === 'string' &&
		PRESET_SLUG.test( gradientSlug.trim().toLowerCase() )
	) {
		return `var(--wp--preset--gradient--${ gradientSlug
			.trim()
			.toLowerCase() })`;
	}
	const customBackground = color?.background;
	if ( typeof customBackground === 'string' && isPaintValue( customBackground ) ) {
		return customBackground.trim();
	}
	const backgroundSlug = attributes.backgroundColor;
	if (
		typeof backgroundSlug === 'string' &&
		PRESET_SLUG.test( backgroundSlug.trim().toLowerCase() )
	) {
		return `var(--wp--preset--color--${ backgroundSlug
			.trim()
			.toLowerCase() })`;
	}
	return '';
}

if ( ! isCoreControlEnabled( 'button_hover' ) ) {
	// Nothing to register — preserve attributes without rendering controls.
	// We still need to add attributes so saved values are not lost.
}

/**
 * Add namespaced hover attributes to core/button regardless of toggle state.
 * This ensures that saved attribute values survive disable/re-enable cycles.
 */
addFilter(
	'blocks.registerBlockType',
	'skvn-marine/button-hover-attributes',
	( settings: BlockConfiguration, name: string ) => {
		if ( name !== 'core/button' ) {
			return settings;
		}

		return {
			...settings,
			attributes: {
				...( settings.attributes ?? {} ),
				...BUTTON_HOVER_ATTRIBUTES,
			},
		};
	}
);

/**
 * Add hover color Inspector panel to core/button edit when feature is enabled.
 *
 * Solid color and gradient are stored in SEPARATE attributes
 * (skvnHoverBgColor / skvnHoverBgGradient). Sharing a single attribute breaks
 * with PanelColorGradientSettings because the unused handler fires with
 * undefined and clobbers the value the user just picked.
 */
addFilter(
	'editor.BlockEdit',
	'skvn-marine/button-hover-controls',
	( BlockEdit: React.ComponentType< any > ) => {
		return function ButtonHoverControls( props: any ) {
			if ( props.name !== 'core/button' ) {
				return <BlockEdit { ...props } />;
			}

			const { attributes, setAttributes, isSelected } = props;
			const hover = effectiveHover( attributes );
			const animation = hover.animation;
			const easing = hover.easing;
			const commitHover = ( partial: Partial< HoverFields > ) => {
				setAttributes(
					hoverAttributePatch( attributes, { ...hover, ...partial } )
				);
			};

			useEffect( () => {
				if ( ! isSelected || ! isCoreControlEnabled( 'button_hover' ) ) {
					return;
				}
				const mirror = hoverFromStyle( attributes.style );
				const top = hoverFromAttributes( attributes );
				if ( mirror && ! hoverSame( mirror, top ) ) {
					setAttributes( {
						skvnHoverTextColor: mirror.text,
						skvnHoverBgColor: mirror.background,
						skvnHoverBgGradient: mirror.gradient,
						skvnHoverAnimation: mirror.animation,
						skvnHoverEasing:
							mirror.easing === 'ease-in-out' ? '' : mirror.easing,
					} );
					return;
				}
				if ( ! mirror && hoverHasValues( top ) ) {
					setAttributes( hoverAttributePatch( attributes, top ) );
				}
			}, [ isSelected, attributes, setAttributes ] );

			return (
				<>
					{ isCoreControlEnabled( 'button_hover' ) && (
						<InspectorControls group="styles">
							<PanelColorGradientSettings
								title={ __(
									'Hover Colors',
									'skvn-marine-blocks'
								) }
								initialOpen={ false }
								settings={ [
									{
										colorValue: hover.text || undefined,
										onColorChange: (
											value: string | undefined
										) => {
											if ( value === undefined ) {
												return;
											}
											commitHover( { text: value } );
										},
										label: __(
											'Text',
											'skvn-marine-blocks'
										),
									},
									{
										colorValue: hover.background || undefined,
										gradientValue: hover.gradient || undefined,
										onColorChange: (
											value: string | undefined
										) => {
											if ( value === undefined ) {
												return;
											}
											commitHover( {
												background: value,
												...( value ? { gradient: '' } : {} ),
											} );
										},
										onGradientChange: (
											value: string | undefined
										) => {
											if ( value === undefined ) {
												return;
											}
											commitHover( {
												gradient: value,
												...( value ? { background: '' } : {} ),
											} );
										},
										label: __(
											'Background',
											'skvn-marine-blocks'
										),
									},
								] }
							/>
							<SelectControl
								help={ __(
									'Fade keeps the background fade. Rise fills from the bottom. Pop grows from the center. Slide moves in from the left. Wipe reveals from the left. Bounce grows and overshoots.',
									'skvn-marine-blocks'
								) }
								label={ __( 'Animation', 'skvn-marine-blocks' ) }
								onChange={ ( value: string ) =>
									commitHover( {
										animation: hoverAnimation( value ),
									} )
								}
								options={ [
									{
										label: __(
											'Fade',
											'skvn-marine-blocks'
										),
										value: '',
									},
									{
										label: __(
											'Rise',
											'skvn-marine-blocks'
										),
										value: 'rise',
									},
									{
										label: __(
											'Pop',
											'skvn-marine-blocks'
										),
										value: 'pop',
									},
									{
										label: __(
											'Slide',
											'skvn-marine-blocks'
										),
										value: 'slide',
									},
									{
										label: __(
											'Wipe',
											'skvn-marine-blocks'
										),
										value: 'wipe',
									},
									{
										label: __(
											'Bounce',
											'skvn-marine-blocks'
										),
										value: 'bounce',
									},
								] }
								value={ animation }
							/>
							{ motionUsesEasing( animation ) && (
								<SelectControl
									help={ __(
										'Changes the Rise, Pop, Slide, and Wipe curve on the way in and the way out. Fade keeps its own timing. Bounce uses a fixed overshoot.',
										'skvn-marine-blocks'
									) }
									label={ __(
										'Easing',
										'skvn-marine-blocks'
									) }
									onChange={ ( value: string ) =>
										commitHover( {
											easing: hoverEasing( value ),
										} )
									}
									options={ [
										{
											label: __(
												'Ease in and out',
												'skvn-marine-blocks'
											),
											value: 'ease-in-out',
										},
										{
											label: __(
												'Ease in',
												'skvn-marine-blocks'
											),
											value: 'ease-in',
										},
										{
											label: __(
												'Ease out',
												'skvn-marine-blocks'
											),
											value: 'ease-out',
										},
									] }
									value={ easing }
								/>
							) }
						</InspectorControls>
					) }
					<BlockEdit { ...props } />
				</>
			);
		};
	}
);

/**
 * Inject hover CSS vars + marker classes on the editor block wrapper for live
 * preview. Markers mirror the frontend render filter so a text-only button
 * never has its background overridden, and vice versa.
 */
addFilter(
	'editor.BlockListBlock',
	'skvn-marine/button-hover-wrapper-props',
	( BlockListBlock: React.ComponentType< any > ) => {
		return function ButtonHoverWrapper( props: any ) {
			if (
				props.name !== 'core/button' ||
				! isCoreControlEnabled( 'button_hover' )
			) {
				return <BlockListBlock { ...props } />;
			}

			const hover = effectiveHover( props.attributes );
			const hoverBg = hover.gradient || hover.background;
			const animation = hover.animation;

			if ( ! hover.text && ! hoverBg ) {
				return <BlockListBlock { ...props } />;
			}

			const vars: Record< string, string > = {};
			const markers: string[] = [ 'has-skvn-button-hover' ];

			if ( hover.text ) {
				vars[ '--skvn-btn-hover-text' ] = hover.text;
				markers.push( 'has-skvn-btn-hover-text' );
			}
			if ( hoverBg ) {
				vars[ '--skvn-btn-hover-bg' ] = hoverBg;
				markers.push( 'has-skvn-btn-hover-bg' );
			}
			if ( animation && hoverBg ) {
				markers.push( `has-skvn-btn-hover-${ animation }` );
				if ( animation !== 'bounce' ) {
					vars[ '--skvn-btn-hover-ease' ] = hover.easing;
				}
				vars[ '--skvn-btn-hover-ease' ] = hover.easing;
				const restBg = buttonRestBackground( props.attributes );
				if ( restBg ) {
					vars[ '--skvn-btn-rest-bg' ] = restBg;
					markers.push( 'has-skvn-btn-rest-bg' );
				}
			}

			const existingClass = props.wrapperProps?.className ?? '';
			const className = markers.reduce(
				( cls: string, marker: string ) =>
					cls.includes( marker )
						? cls
						: `${ cls } ${ marker }`.trim(),
				existingClass
			);

			const wrapperProps = {
				...( props.wrapperProps ?? {} ),
				className,
				style: {
					...( props.wrapperProps?.style ?? {} ),
					...vars,
				},
			};

			return (
				<BlockListBlock { ...props } wrapperProps={ wrapperProps } />
			);
		};
	}
);

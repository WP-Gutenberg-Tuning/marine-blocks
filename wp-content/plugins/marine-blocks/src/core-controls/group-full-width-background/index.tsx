import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { useEffect } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import type { BlockConfiguration } from '@wordpress/blocks';

/**
 * Marker class on the group element that carries the background and alignfull.
 * Frontend PHP adds the same class in render_block_core/group.
 */
export const FULL_WIDTH_BACKGROUND_CLASS = 'has-skvn-full-width-background';

const ENABLED_ATTRIBUTE = 'skvnFullWidthBackground';
const ALIGN_SNAPSHOT_ATTRIBUTE = 'skvnFullWidthBackgroundAlign';

const GROUP_FULL_WIDTH_BACKGROUND_ATTRIBUTES = {
	[ ENABLED_ATTRIBUTE ]: {
		type: 'boolean' as const,
		default: false,
	},
	[ ALIGN_SNAPSHOT_ATTRIBUTE ]: {
		type: 'string' as const,
		default: '',
	},
};

function alignValue( value: unknown ): string {
	return typeof value === 'string' ? value : '';
}

function nonEmptyString( value: unknown ): boolean {
	return typeof value === 'string' && value.trim() !== '';
}

/**
 * Background color (preset, custom, or gradient) or a background image.
 * Gradient is included because the Styles color control stores it separately
 * from a solid background color, and it still paints the group box.
 */
function groupHasBackground( attributes: Record< string, unknown > ): boolean {
	if (
		nonEmptyString( attributes.backgroundColor ) ||
		nonEmptyString( attributes.gradient )
	) {
		return true;
	}

	const style = attributes.style;
	if ( ! style || typeof style !== 'object' ) {
		return false;
	}

	const record = style as {
		color?: { background?: unknown; gradient?: unknown };
		background?: { backgroundImage?: unknown };
	};

	if (
		nonEmptyString( record.color?.background ) ||
		nonEmptyString( record.color?.gradient )
	) {
		return true;
	}

	const image = record.background?.backgroundImage;
	if ( nonEmptyString( image ) ) {
		return true;
	}
	if ( image && typeof image === 'object' ) {
		const file = image as { url?: unknown; id?: unknown };
		if ( nonEmptyString( file.url ) ) {
			return true;
		}
		if ( typeof file.id === 'number' && file.id > 0 ) {
			return true;
		}
	}

	return false;
}

function isEnabled( attributes: Record< string, unknown > ): boolean {
	return attributes[ ENABLED_ATTRIBUTE ] === true;
}

addFilter(
	'blocks.registerBlockType',
	'marine-blocks/group-full-width-background-attributes',
	( settings: BlockConfiguration, name: string ) => {
		if ( name !== 'core/group' ) {
			return settings;
		}

		return {
			...settings,
			attributes: {
				...( settings.attributes ?? {} ),
				...GROUP_FULL_WIDTH_BACKGROUND_ATTRIBUTES,
			},
		};
	}
);

addFilter(
	'editor.BlockEdit',
	'marine-blocks/group-full-width-background-controls',
	( BlockEdit: React.ComponentType< any > ) => {
		return function GroupFullWidthBackgroundControls( props: any ) {
			if ( props.name !== 'core/group' ) {
				return <BlockEdit { ...props } />;
			}

			const { attributes, setAttributes } = props;
			const enabled = isEnabled( attributes );
			const hasBackground = groupHasBackground( attributes );

			useEffect( () => {
				if ( ! enabled ) {
					return;
				}
				// Toolbar align wins. Do not write align back to the snapshot.
				if ( alignValue( attributes.align ) === 'full' ) {
					return;
				}
				setAttributes( {
					[ ENABLED_ATTRIBUTE ]: false,
					[ ALIGN_SNAPSHOT_ATTRIBUTE ]: '',
				} );
			}, [ enabled, attributes.align, setAttributes ] );

			const showControl = hasBackground || enabled;

			return (
				<>
					<BlockEdit { ...props } />
					{ showControl && (
						<InspectorControls>
							<PanelBody
								title={ __( 'Background', 'marine-blocks' ) }
								initialOpen={ true }
							>
								<ToggleControl
									label={ __(
										'Full-width background',
										'marine-blocks'
									) }
									help={ __(
										'Text stays in the wide column.',
										'marine-blocks'
									) }
									checked={ enabled }
									onChange={ ( next: boolean ) => {
										if ( next ) {
											setAttributes( {
												[ ENABLED_ATTRIBUTE ]: true,
												[ ALIGN_SNAPSHOT_ATTRIBUTE ]:
													alignValue(
														attributes.align
													),
												align: 'full',
											} );
											return;
										}
										setAttributes( {
											[ ENABLED_ATTRIBUTE ]: false,
											align: alignValue(
												attributes[
													ALIGN_SNAPSHOT_ATTRIBUTE
												]
											),
											[ ALIGN_SNAPSHOT_ATTRIBUTE ]: '',
										} );
									} }
								/>
							</PanelBody>
						</InspectorControls>
					) }
				</>
			);
		};
	}
);

/**
 * useBlockProps merges wrapperProps onto the group root, which is the element
 * that also receives the background style and the alignfull class when the
 * theme supports layout. That is the paint box, not an outer list wrapper.
 */
addFilter(
	'editor.BlockListBlock',
	'marine-blocks/group-full-width-background-wrapper',
	( BlockListBlock: React.ComponentType< any > ) => {
		return function GroupFullWidthBackgroundWrapper( props: any ) {
			if ( props.name !== 'core/group' || ! isEnabled( props.attributes ) ) {
				return <BlockListBlock { ...props } />;
			}

			const existing = props.wrapperProps?.className ?? '';
			const className = existing
				.split( /\s+/ )
				.includes( FULL_WIDTH_BACKGROUND_CLASS )
				? existing
				: `${ existing } ${ FULL_WIDTH_BACKGROUND_CLASS }`.trim();

			return (
				<BlockListBlock
					{ ...props }
					wrapperProps={ {
						...( props.wrapperProps ?? {} ),
						className,
					} }
				/>
			);
		};
	}
);

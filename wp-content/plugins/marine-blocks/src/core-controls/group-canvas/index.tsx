import { InspectorControls, useSetting } from '@wordpress/block-editor';
import { BaseControl, Button } from '@wordpress/components';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import type { BlockConfiguration } from '@wordpress/blocks';

import { isCoreControlEnabled } from '../config';
import { GROUP_CANVAS_ATTRIBUTES } from './attributes';
import './style.css';

type PaletteItem = { name: string; slug: string; color: string };

function canvasSlug( value: unknown ): string {
	if ( typeof value !== 'string' ) {
		return '';
	}
	const slug = value.trim().toLowerCase();
	return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test( slug ) ? slug : '';
}

/**
 * Register the canvas attribute on core/group unconditionally so saved
 * values survive disable/re-enable cycles (precedent: button-hover).
 */
addFilter(
	'blocks.registerBlockType',
	'marine-blocks/group-canvas-attributes',
	( settings: BlockConfiguration, name: string ) => {
		if ( name !== 'core/group' ) {
			return settings;
		}

		return {
			...settings,
			attributes: {
				...( settings.attributes ?? {} ),
				...GROUP_CANVAS_ATTRIBUTES,
			},
		};
	}
);

/**
 * Canvas Color panel: palette-only swatches (theme.json palette via
 * useSetting). Stores the palette slug, never hex. Clear stores ''.
 */
addFilter(
	'editor.BlockEdit',
	'marine-blocks/group-canvas-controls',
	( BlockEdit: React.ComponentType< any > ) => {
		return function GroupCanvasControls( props: any ) {
			if (
				props.name !== 'core/group' ||
				! isCoreControlEnabled( 'group_canvas_color' )
			) {
				return <BlockEdit { ...props } />;
			}

			const { attributes, setAttributes } = props;
			const slug = canvasSlug( attributes.marineBlocksCanvasColor );

			const themePalette =
				( useSetting( 'color.palette.theme' ) as
					| PaletteItem[]
					| undefined ) ?? [];
			const fallbackPalette =
				( useSetting( 'color.palette' ) as
					| PaletteItem[]
					| undefined ) ?? [];
			const palette = themePalette.length
				? themePalette
				: fallbackPalette;

			const pick = ( next: string ) =>
				setAttributes( { marineBlocksCanvasColor: next } );

			return (
				<>
					<InspectorControls group="styles">
						<BaseControl
							label={ __( 'Canvas Color', 'marine-blocks' ) }
							help={ __(
								'Paints a full-site-width background band behind the group while the group keeps its Wide or Content width. Colors come from the theme palette.',
								'marine-blocks'
							) }
						>
							<div className="marine-blocks-group-canvas__swatches">
								{ palette.map( ( item ) => (
									<Button
										key={ item.slug }
										aria-label={ item.name || item.slug }
										aria-pressed={ item.slug === slug }
										isPressed={ item.slug === slug }
										className="marine-blocks-group-canvas__swatch"
										onClick={ () =>
											pick(
												item.slug === slug
													? ''
													: item.slug
											)
										}
									>
										<span
											className="marine-blocks-group-canvas__color"
											style={ { background: item.color } }
										/>
									</Button>
								) ) }
							</div>
							<Button
								variant="tertiary"
								size="small"
								disabled={ slug === '' }
								onClick={ () => pick( '' ) }
							>
								{ __( 'Clear', 'marine-blocks' ) }
							</Button>
						</BaseControl>
					</InspectorControls>
					<BlockEdit { ...props } />
				</>
			);
		};
	}
);

/**
 * Editor preview: marker class + CSS var go on the outer BlockListBlock
 * wrapper (BlockEdit styles are dead code per the extension contract).
 */
addFilter(
	'editor.BlockListBlock',
	'marine-blocks/group-canvas-wrapper-props',
	( BlockListBlock: React.ComponentType< any > ) => {
		return function GroupCanvasWrapper( props: any ) {
			if (
				props.name !== 'core/group' ||
				! isCoreControlEnabled( 'group_canvas_color' )
			) {
				return <BlockListBlock { ...props } />;
			}

			const slug = canvasSlug(
				( props.attributes ?? {} ).marineBlocksCanvasColor
			);
			if ( ! slug ) {
				return <BlockListBlock { ...props } />;
			}

			const marker = 'has-marine-blocks-canvas-color';
			const existingClass = props.wrapperProps?.className ?? '';
			const className = existingClass.includes( marker )
				? existingClass
				: `${ existingClass } ${ marker }`.trim();

			const wrapperProps = {
				...( props.wrapperProps ?? {} ),
				className,
				style: {
					...( props.wrapperProps?.style ?? {} ),
					'--marine-blocks-canvas-color': `var(--wp--preset--color--${ slug })`,
				},
			};

			return (
				<BlockListBlock { ...props } wrapperProps={ wrapperProps } />
			);
		};
	}
);

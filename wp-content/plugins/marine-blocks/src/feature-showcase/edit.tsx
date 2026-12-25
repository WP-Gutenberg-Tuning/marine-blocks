import {
	InspectorControls,
	__experimentalLinkControl as LinkControl,
	MediaUpload,
	MediaUploadCheck,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	Popover,
	RangeControl,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { store as coreDataStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { CSSProperties } from 'react';
import { GovernedTimeControl } from '../shared/governed-time-control';
import { FEATURE_SHOWCASE_AUTOPLAY_TIME } from './time';
import type { FeatureItem, FeatureShowcaseAttributes } from './types';

type FeatureShowcaseEditProps = {
	attributes: FeatureShowcaseAttributes;
	setAttributes: ( attributes: Partial< FeatureShowcaseAttributes > ) => void;
};

type SelectedImage = {
	id: number;
	alt?: string;
};

type FeatureItemImageProps = {
	imageAlt: string;
	imageId: number;
};

function FeatureItemImage( { imageAlt, imageId }: FeatureItemImageProps ) {
	const attachment = useSelect(
		( select ) => {
			if ( ! imageId ) {
				return null;
			}

			const coreData = select( coreDataStore ) as {
				getMedia: (
					id: number
				) => { source_url?: string } | null | undefined;
			};

			return coreData.getMedia( imageId );
		},
		[ imageId ]
	);

	if ( ! attachment?.source_url ) {
		return null;
	}

	return (
		<img
			alt={ imageAlt }
			className="skvn-feature-showcase__image"
			src={ attachment.source_url }
		/>
	);
}

function createItem( index: number ): FeatureItem {
	const itemNumber = String( index + 1 ).padStart( 2, '0' );

	return {
		kicker: `${ itemNumber } - New feature`,
		heading: 'Feature heading',
		copy: 'Describe the capability, process, or outcome represented by this panel.',
		imageId: 0,
		imageAlt: '',
		linkUrl: '',
		linkText: '',
		linkTarget: '_self',
	};
}

function getClassName( attributes: FeatureShowcaseAttributes ) {
	return [
		'skvn-feature-showcase',
		'skvn-feature-showcase--editor',
		`skvn-feature-showcase--${ attributes.desktopLayout }`,
		`skvn-feature-showcase--mobile-${ attributes.mobileBehavior }`,
		attributes.gradientPreset
			? `skvn-feature-showcase--gradient-${ attributes.gradientPreset }`
			: '',
		attributes.labelRotation === '180'
			? 'skvn-feature-showcase--label-rotate-180'
			: '',
	]
		.filter( Boolean )
		.join( ' ' );
}

export function Edit( { attributes, setAttributes }: FeatureShowcaseEditProps ) {
	const [ linkPanelIndex, setLinkPanelIndex ] = useState< number | null >(
		null
	);
	const blockProps = useBlockProps( {
		className: getClassName( attributes ),
		style:
			attributes.outerRadius > 0
				? ( {
						'--skvn-feature-outer-radius': `${ attributes.outerRadius }px`,
				  } as CSSProperties )
				: undefined,
	} );
	const items = attributes.items || [];
	const setItem = ( index: number, itemPatch: Partial< FeatureItem > ) => {
		setAttributes( {
			items: items.map( ( item, itemIndex ) =>
				itemIndex === index ? { ...item, ...itemPatch } : item
			),
		} );
	};
	const moveItem = ( index: number, offset: -1 | 1 ) => {
		const targetIndex = index + offset;

		if ( targetIndex < 0 || targetIndex >= items.length ) {
			return;
		}

		const nextItems = [ ...items ];
		[ nextItems[ index ], nextItems[ targetIndex ] ] = [
			nextItems[ targetIndex ],
			nextItems[ index ],
		];
		setAttributes( { items: nextItems } );
	};

	return (
		<section { ...blockProps }>
			<InspectorControls>
				<PanelBody title={ __( 'Layout', 'marine-blocks' ) }>
					<SelectControl
						label={ __( 'Desktop direction', 'marine-blocks' ) }
						onChange={ ( desktopLayout ) =>
							setAttributes( {
								desktopLayout:
									desktopLayout as FeatureShowcaseAttributes[ 'desktopLayout' ],
							} )
						}
						options={ [
							{
								label: __( 'Horizontal panels', 'marine-blocks' ),
								value: 'horizontal',
							},
							{
								label: __( 'Vertical panels', 'marine-blocks' ),
								value: 'vertical',
							},
						] }
						value={ attributes.desktopLayout }
					/>
					<SelectControl
						label={ __( 'Mobile behavior', 'marine-blocks' ) }
						onChange={ ( mobileBehavior ) =>
							setAttributes( {
								mobileBehavior:
									mobileBehavior as FeatureShowcaseAttributes[ 'mobileBehavior' ],
							} )
						}
						options={ [
							{
								label: __( 'Tap to reveal', 'marine-blocks' ),
								value: 'accordion',
							},
							{
								label: __( 'Hide on mobile', 'marine-blocks' ),
								value: 'hidden',
							},
						] }
						value={ attributes.mobileBehavior }
					/>
					<SelectControl
						label={ __( 'Initially open panel', 'marine-blocks' ) }
						onChange={ ( defaultOpen ) =>
							setAttributes( {
								defaultOpen:
									defaultOpen as FeatureShowcaseAttributes[ 'defaultOpen' ],
							} )
						}
						options={ [
							{
								label: __( 'Last panel', 'marine-blocks' ),
								value: 'last',
							},
							{
								label: __( 'First panel', 'marine-blocks' ),
								value: 'first',
							},
							{
								label: __( 'No panel', 'marine-blocks' ),
								value: 'none',
							},
						] }
						value={ attributes.defaultOpen }
					/>
				</PanelBody>
				<PanelBody
					initialOpen={ false }
					title={ __( 'Interaction', 'marine-blocks' ) }
				>
					<SelectControl
						label={ __( 'Interaction mode', 'marine-blocks' ) }
						onChange={ ( interactionMode ) =>
							setAttributes( {
								interactionMode:
									interactionMode as FeatureShowcaseAttributes[ 'interactionMode' ],
							} )
						}
						options={ [
							{
								label: __( 'Hover', 'marine-blocks' ),
								value: 'hover',
							},
							{
								label: __( 'Autoplay', 'marine-blocks' ),
								value: 'autoplay',
							},
						] }
						value={ attributes.interactionMode }
					/>
					{ attributes.interactionMode === 'autoplay' && (
						<GovernedTimeControl
							config={ FEATURE_SHOWCASE_AUTOPLAY_TIME }
							help={ __(
								'Autoplay runs only on the frontend and pauses for pointer, keyboard focus, hidden tabs, and reduced motion.',
								'marine-blocks'
							) }
							label={ __(
								'Autoplay duration',
								'marine-blocks'
							) }
							onChange={ ( autoplayDelay ) =>
								setAttributes( {
									autoplayDelay,
								} )
							}
							value={ attributes.autoplayDelay }
						/>
					) }
				</PanelBody>
				<PanelBody title={ __( 'Style', 'marine-blocks' ) }>
					<SelectControl
						label={ __( 'Gradient background', 'marine-blocks' ) }
						onChange={ ( gradientPreset ) =>
							setAttributes( {
								gradientPreset:
									gradientPreset as FeatureShowcaseAttributes[ 'gradientPreset' ],
							} )
						}
						options={ [
							{
								label: __( 'Ocean', 'marine-blocks' ),
								value: '',
							},
							{
								label: __( 'Deep navy', 'marine-blocks' ),
								value: 'deep-navy',
							},
							{
								label: __( 'Marine teal', 'marine-blocks' ),
								value: 'marine-teal',
							},
							{
								label: __( 'Fresh sky', 'marine-blocks' ),
								value: 'fresh-sky',
							},
						] }
						value={ attributes.gradientPreset }
					/>
					<SelectControl
						disabled={ attributes.desktopLayout === 'vertical' }
						help={ __(
							attributes.desktopLayout === 'vertical'
								? 'Available only for horizontal desktop panels.'
								: 'Applies to vertical labels on horizontal desktop panels.',
							'marine-blocks'
						) }
						label={ __( 'Label direction', 'marine-blocks' ) }
						onChange={ ( labelRotation ) =>
							setAttributes( {
								labelRotation:
									labelRotation as FeatureShowcaseAttributes[ 'labelRotation' ],
							} )
						}
						options={ [
							{
								label: __( 'As shown', 'marine-blocks' ),
								value: 'default',
							},
							{
								label: __( 'Rotate 180°', 'marine-blocks' ),
								value: '180',
							},
						] }
						value={ attributes.labelRotation }
					/>
					<RangeControl
						help={ __(
							'Rounds the outside corners of the complete showcase.',
							'marine-blocks'
						) }
						label={ __( 'Outer corner radius', 'marine-blocks' ) }
						max={ 50 }
						min={ 0 }
						onChange={ ( outerRadius = 0 ) =>
							setAttributes( {
								outerRadius: Math.min(
									50,
									Math.max( 0, outerRadius )
								),
							} )
						}
						step={ 1 }
						value={ attributes.outerRadius || 0 }
						withInputField
					/>
				</PanelBody>
			</InspectorControls>
			<div className="skvn-feature-showcase__items">
					{ items.map( ( item, index ) => (
						<article
							className="skvn-feature-showcase__item"
							key={ index }
						>
							<FeatureItemImage
								imageAlt={ item.imageAlt }
								imageId={ item.imageId }
							/>
							<div className="skvn-feature-showcase__shade" />
							<RichText
								allowedFormats={ [] }
								className="skvn-feature-showcase__label"
								onChange={ ( kicker ) =>
									setItem( index, { kicker } )
								}
								tagName="p"
								value={ item.kicker }
							/>
							<div className="skvn-feature-showcase__content">
								<RichText
									allowedFormats={ [] }
									className="skvn-feature-showcase__title"
									onChange={ ( heading ) =>
										setItem( index, { heading } )
									}
									tagName="h3"
									value={ item.heading }
								/>
								<RichText
									className="skvn-feature-showcase__copy"
									onChange={ ( copy ) =>
										setItem( index, { copy } )
									}
									tagName="p"
									value={ item.copy }
								/>
								<TextControl
									label={ __(
										'Link text',
										'marine-blocks'
									) }
									onChange={ ( linkText ) =>
										setItem( index, { linkText } )
									}
									value={ item.linkText || '' }
								/>
								<div className="skvn-feature-showcase__link-control">
									<Button
										onClick={ () =>
											setLinkPanelIndex(
												linkPanelIndex === index
													? null
													: index
											)
										}
										variant="secondary"
									>
										{ item.linkUrl
											? __(
													'Edit destination',
													'marine-blocks'
											  )
											: __(
													'Choose destination',
													'marine-blocks'
											  ) }
									</Button>
									{ linkPanelIndex === index && (
										<Popover
											onClose={ () =>
												setLinkPanelIndex( null )
											}
											placement="bottom-start"
										>
											<LinkControl
												onChange={ ( value: {
													opensInNewTab?: boolean;
													url?: string;
												} ) =>
													setItem( index, {
														linkTarget:
															value.opensInNewTab
																? '_blank'
																: '_self',
														linkText:
															item.linkText ||
															( value.url
																? __(
																		'Learn more',
																		'marine-blocks'
																  )
																: '' ),
														linkUrl:
															value.url || '',
													} )
												}
												settings={ [
													{
														id: 'opensInNewTab',
														title: __(
															'Open in new tab',
															'marine-blocks'
														),
													},
												] }
												value={ {
													opensInNewTab:
														item.linkTarget ===
														'_blank',
													url: item.linkUrl || '',
												} }
											/>
										</Popover>
									) }
									{ item.linkUrl && (
										<Button
											isDestructive
											onClick={ () =>
												setItem( index, {
													linkTarget: '_self',
													linkUrl: '',
												} )
											}
											variant="link"
										>
											{ __(
												'Remove destination',
												'marine-blocks'
											) }
										</Button>
									) }
								</div>
								<MediaUploadCheck>
									<MediaUpload
										allowedTypes={ [ 'image' ] }
										onSelect={ ( image: SelectedImage ) =>
											setItem( index, {
												imageAlt: image.alt || '',
												imageId: image.id,
											} )
										}
										render={ ( { open } ) => (
											<Button
												onClick={ open }
												variant="secondary"
											>
												{ item.imageId
													? __(
															'Replace image',
															'marine-blocks'
													  )
													: __(
															'Choose image',
															'marine-blocks'
													  ) }
											</Button>
										) }
										value={ item.imageId }
									/>
								</MediaUploadCheck>
								{ item.imageId > 0 && (
									<>
										<TextControl
											label={ __(
												'Image alt text',
												'marine-blocks'
											) }
											onChange={ ( imageAlt ) =>
												setItem( index, { imageAlt } )
											}
											value={ item.imageAlt }
										/>
										<Button
											isDestructive
											onClick={ () =>
												setItem( index, {
													imageAlt: '',
													imageId: 0,
												} )
											}
											variant="link"
										>
											{ __(
												'Remove image',
												'marine-blocks'
											) }
										</Button>
									</>
								) }
								<div className="skvn-feature-showcase__item-actions">
									<Button
										disabled={ index === 0 }
										onClick={ () => moveItem( index, -1 ) }
										variant="secondary"
									>
										{ __( 'Move earlier', 'marine-blocks' ) }
									</Button>
									<Button
										disabled={ index === items.length - 1 }
										onClick={ () => moveItem( index, 1 ) }
										variant="secondary"
									>
										{ __( 'Move later', 'marine-blocks' ) }
									</Button>
									<Button
										disabled={ items.length === 1 }
										isDestructive
										onClick={ () =>
											setAttributes( {
												items: items.filter(
													( _, itemIndex ) => itemIndex !== index
												),
											} )
										}
										variant="link"
									>
										{ __( 'Remove panel', 'marine-blocks' ) }
									</Button>
								</div>
							</div>
						</article>
					) ) }
			</div>
			<Button
				className="skvn-feature-showcase__add"
				onClick={ () =>
					setAttributes( {
						items: [ ...items, createItem( items.length ) ],
					} )
				}
				variant="primary"
			>
				{ __( 'Add panel', 'marine-blocks' ) }
			</Button>
		</section>
	);
}

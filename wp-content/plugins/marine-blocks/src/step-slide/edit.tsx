import {
	BlockControls,
	getColorObjectByAttributeValues,
	InnerBlocks,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	store as blockEditorStore,
	useBlockProps,
	useSettings,
} from '@wordpress/block-editor';
import { PanelColorGradientSettings } from '../shared/panel-color-gradient-settings';
import {
	Button,
	FocalPointPicker,
	Notice,
	PanelBody,
	RadioControl,
	RangeControl,
	TextControl,
	ToggleControl,
	ToolbarButton,
	ToolbarGroup,
} from '@wordpress/components';
import { useContext, useMemo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import {
	DEFAULT_FOCAL_POINT,
	focalPointToWrapperStyle,
	formatFocalPositionLabel,
	normalizeFocalPoint,
	type FocalPoint,
} from '../slide/focal';
import {
	normalizeFillMode,
	resolveCustomFillBackground,
	shouldApplyFillTransparent,
	type SlideFillAttributes,
} from '../slide/fill';
import {
	collectOverlayPalette,
	normalizeOverlayColorSlug,
	overlayColorAttributesFromPicker,
	resolveStepSlideOverlay,
	STEP_SLIDE_OVERLAY_COLOR_DEFAULT,
} from './overlay-preset';
import { resolveStepFillPresetFill, stepFillPresetFillsFor } from './fill-preset';
import { useStepFillPresets } from '../design-sidebar/step-fill-presets';
import { StepSliderEditorFocusContext } from '../step-slider/editor-focus';

import '../step-slider/editor.css';

const ALLOWED_CONTENT_BLOCKS = [
	'core/heading',
	'core/paragraph',
	'core/list',
	'core/buttons',
];

const TEMPLATE = [
	[ 'core/heading', { level: 2, placeholder: 'Step heading' } ],
	[ 'core/paragraph', { placeholder: 'Step copy' } ],
	[
		'core/buttons',
		{},
		[
			[
				'core/button',
				{
					className: 'skvn-cta',
					text: 'Learn the process',
					url: '#',
				},
			],
		],
	],
];

type StepSlideAttributes = SlideFillAttributes & {
	backgroundImageId: number;
	backgroundImageUrl: string;
	backgroundImageAlt: string;
	backgroundImageFocalPoint?: FocalPoint;
	overlayPreset: string;
	overlayOpacity: number;
	overlayColor?: string;
	customOverlayColor?: string;
	overlayTextOpacity?: number;
	overlayFarOpacity?: number;
	textSurface: boolean;
	tabLabel: string;
	textPosition: string;
};

type SelectedImage = {
	id: number;
	url?: string;
	source_url?: string;
	alt?: string;
	alt_text?: string;
	sizes?: {
		full?: {
			url?: string;
		};
	};
};

function imageUrlFromSelection( image: SelectedImage ): string {
	if ( typeof image.url === 'string' && image.url ) {
		return image.url;
	}
	if ( typeof image.source_url === 'string' && image.source_url ) {
		return image.source_url;
	}
	const fullUrl = image.sizes?.full?.url;
	return typeof fullUrl === 'string' ? fullUrl : '';
}

type StepSlideReadOnlyContext = {
	'marine-blocks/stepFillPreset'?: string;
};

type StepSlideEditProps = {
	attributes: StepSlideAttributes;
	clientId: string;
	context?: StepSlideReadOnlyContext;
	setAttributes: ( attributes: Partial< StepSlideAttributes > ) => void;
};

const TEXT_POSITIONS = [ 'left', 'center', 'right' ] as const;

function normalizeTextPosition( value: string ): string {
	return ( TEXT_POSITIONS as readonly string[] ).includes( value )
		? value
		: 'left';
}

export function Edit( { attributes, clientId, context, setAttributes }: StepSlideEditProps ) {
	const focus = useContext( StepSliderEditorFocusContext );
	const attachment = useSelect(
		( select ) => {
			const imageId = attributes.backgroundImageId;
			if ( ! imageId ) {
				return undefined;
			}
			return select( 'core' ).getEntityRecord(
				'postType',
				'attachment',
				imageId
			) as { alt_text?: string; source_url?: string } | undefined;
		},
		[ attributes.backgroundImageId ]
	);
	const attachmentAlt =
		typeof attachment?.alt_text === 'string' ? attachment.alt_text : '';
	const imageUrl =
		attributes.backgroundImageUrl ||
		( typeof attachment?.source_url === 'string'
			? attachment.source_url
			: '' );
	const hasImage = Boolean( imageUrl );
	const fillMode = normalizeFillMode( attributes.backgroundFillMode );
	const focalPoint = normalizeFocalPoint(
		attributes.backgroundImageFocalPoint
	);
	const [ paletteSetting, themePalette, defaultPalette, userPalette ] =
		useSettings(
			'color.palette',
			'color.palette.theme',
			'color.palette.default',
			'color.palette.custom'
		);
	const overlayPalette = useMemo(
		() =>
			collectOverlayPalette(
				themePalette,
				defaultPalette,
				userPalette,
				paletteSetting
			),
		[ themePalette, defaultPalette, userPalette, paletteSetting ]
	);
	const customSource = ( attributes.customOverlayColor || '' ).trim();
	const customHex = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(
		customSource
	)
		? customSource.toLowerCase()
		: undefined;
	const legacySource = ( attributes.overlayColor || '' ).trim();
	const legacyHex =
		! customHex &&
		/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test( legacySource )
			? legacySource.toLowerCase()
			: undefined;
	const overlaySlug =
		customHex || legacyHex
			? undefined
			: normalizeOverlayColorSlug( attributes.overlayColor );
	const slugColor = overlaySlug
		? getColorObjectByAttributeValues(
				overlayPalette,
				overlaySlug,
				undefined
		  )
		: undefined;
	const overlaySwatch =
		customHex ||
		legacyHex ||
		( typeof slugColor?.color === 'string' && slugColor.color.trim()
			? slugColor.color
			: STEP_SLIDE_OVERLAY_COLOR_DEFAULT );
	const resolvedOverlay = resolveStepSlideOverlay( {
		customOverlayColor: attributes.customOverlayColor,
		overlayColor: attributes.overlayColor,
		overlayFarOpacity: attributes.overlayFarOpacity,
		overlayOpacity: attributes.overlayOpacity,
		overlayTextOpacity: attributes.overlayTextOpacity,
	} );
	const commitTextSide = ( value: number | undefined ) => {
		const text =
			typeof value === 'number' &&
			Number.isFinite( value ) &&
			value >= 0 &&
			value <= 100
				? value
				: 84;
		const patch: Partial< StepSlideAttributes > = {
			overlayTextOpacity: text,
		};
		if ( attributes.overlayFarOpacity === undefined ) {
			patch.overlayFarOpacity = resolvedOverlay.far;
		}
		setAttributes( patch );
	};
	const commitFarSide = ( value: number | undefined ) => {
		const far =
			typeof value === 'number' &&
			Number.isFinite( value ) &&
			value >= 0 &&
			value <= 100
				? value
				: 0;
		const patch: Partial< StepSlideAttributes > = {
			overlayFarOpacity: far,
		};
		if ( attributes.overlayTextOpacity === undefined ) {
			patch.overlayTextOpacity = resolvedOverlay.text;
		}
		setAttributes( patch );
	};

	const stepIndex = useSelect(
		( select ) => {
			const store = select( blockEditorStore ) as {
				getBlockIndex: ( id: string ) => number;
				getBlockRootClientId: ( id: string ) => string;
			};
			const rootId = store.getBlockRootClientId( clientId );
			if ( ! rootId ) {
				return 0;
			}
			return store.getBlockIndex( clientId );
		},
		[ clientId ]
	);

	// Guest fill presets live in the plugin option; the editor never re-sanitizes them.
	const presetsModel = useStepFillPresets();

	const parentClientId = useSelect(
		( select ) => {
			if ( ! focus ) {
				return null;
			}
			const editor = select( blockEditorStore ) as {
				getBlockRootClientId: ( id: string ) => string | null;
			};
			return editor.getBlockRootClientId( clientId );
		},
		[ clientId, focus?.rootClientId ]
	);
	const isInactiveInEditor =
		focus &&
		parentClientId === focus.rootClientId &&
		focus.activeClientId !== clientId;

	const positionClass = `is-position-${ normalizeTextPosition(
		attributes.textPosition
	) }`;
	const contentClass = `skvn-step-slide__content ${ positionClass }${
		attributes.textSurface ? ' skvn-step-slide__content--surface' : ''
	}`;

	// The fill stays on the root even when an image is set, so removing the
	// image keeps the step background. Focal only contributes CSS variables.
	let slideBackground: Record< string, string > | undefined;

	if ( fillMode === 'transparent' ) {
		slideBackground = undefined;
	} else if ( fillMode === 'custom' ) {
		const customBg = resolveCustomFillBackground( attributes );
		slideBackground = customBg ? { background: customBg } : undefined;
	} else {
		const fillPreset =
			context && typeof context[ 'marine-blocks/stepFillPreset' ] === 'string'
				? context[ 'marine-blocks/stepFillPreset' ]
				: '';
		const presetFills = stepFillPresetFillsFor( presetsModel.snapshot?.presets, fillPreset );
		slideBackground = {
			background: resolveStepFillPresetFill(
				presetFills,
				Number.isFinite( stepIndex ) && stepIndex >= 0 ? stepIndex : 0
			),
		};
	}

	if ( hasImage ) {
		slideBackground = {
			...( slideBackground || {} ),
			...focalPointToWrapperStyle( focalPoint ),
		};
	}

	const blockProps = useBlockProps( {
		className: `skvn-step-slide skvn-step-slide--editor${
			hasImage ? ' skvn-step-slide--has-background' : ''
		}${ shouldApplyFillTransparent( fillMode, hasImage )
			? ' skvn-step-slide--fill-transparent'
			: '' }`,
		style: {
			...( slideBackground || {} ),
			...( isInactiveInEditor ? { display: 'none' } : {} ),
		},
	} );

	const selectImage = useMemo(
		() => ( image: SelectedImage ) => {
			const url = imageUrlFromSelection( image );
			if ( ! image?.id || ! url ) {
				return;
			}
			const attachmentText =
				( typeof image.alt === 'string' && image.alt.trim() ) ||
				( typeof image.alt_text === 'string' && image.alt_text.trim() ) ||
				'';
			setAttributes( {
				backgroundImageAlt: attachmentText,
				backgroundImageId: image.id,
				backgroundImageUrl: url,
			} );
		},
		[ setAttributes ]
	);

	const removeImage = useMemo(
		() => () => {
			setAttributes( {
				backgroundImageAlt: '',
				backgroundImageId: 0,
				backgroundImageUrl: '',
			} );
		},
		[ setAttributes ]
	);

	return (
		<div { ...blockProps }>
			<BlockControls>
				<ToolbarGroup>
					<MediaUploadCheck>
						<MediaUpload
							allowedTypes={ [ 'image' ] }
							onSelect={ selectImage }
							render={ ( { open } ) => (
								<ToolbarButton onClick={ open }>
									{ hasImage
										? __(
												'Replace image',
												'marine-blocks'
										  )
										: __(
												'Choose image',
												'marine-blocks'
										  ) }
								</ToolbarButton>
							) }
							value={
								attributes.backgroundImageId > 0
									? attributes.backgroundImageId
									: undefined
							}
						/>
					</MediaUploadCheck>
					{ hasImage && (
						<ToolbarButton onClick={ removeImage }>
							{ __( 'Remove image', 'marine-blocks' ) }
						</ToolbarButton>
					) }
				</ToolbarGroup>
			</BlockControls>
			<InspectorControls group="color">
				<PanelColorGradientSettings
					disableCustomGradients={ true }
					gradients={ [] }
					settings={ [
						{
							clearable: true,
							colorValue: overlaySwatch,
							label: __( 'Overlay color', 'marine-blocks' ),
							onColorChange: ( value: string | undefined ) => {
								setAttributes(
									overlayColorAttributesFromPicker(
										value,
										overlayPalette
									)
								);
							},
						},
					] }
					title={ __( 'Overlay color', 'marine-blocks' ) }
				/>
			</InspectorControls>
			<InspectorControls>
				<PanelBody
					initialOpen
					title={ __( 'Background', 'marine-blocks' ) }
				>
					<RadioControl
						label={ __( 'Fill', 'marine-blocks' ) }
						onChange={ ( value ) =>
							setAttributes( {
								backgroundFillMode: normalizeFillMode( value ),
							} )
						}
						options={ [
							{
								label: __(
									'Use preset default (step gradients)',
									'marine-blocks'
								),
								value: 'default',
							},
							{
								label: __(
									'Custom color or gradient',
									'marine-blocks'
								),
								value: 'custom',
							},
							{
								label: __(
									'Transparent (no fill layer)',
									'marine-blocks'
								),
								value: 'transparent',
							},
						] }
						selected={ fillMode }
					/>
					{ fillMode === 'custom' && (
						<PanelColorGradientSettings
							settings={ [
								{
									colorValue:
										attributes.backgroundFillColor ||
										undefined,
									gradientValue:
										attributes.backgroundFillGradient ||
										undefined,
									label: __( 'Fill', 'marine-blocks' ),
									onColorChange: ( value: string | undefined ) => {
										if ( value === undefined ) return;
										setAttributes( {
											backgroundFillColor: value,
											...( value ? { backgroundFillGradient: '' } : {} ),
											backgroundFillMode: 'custom',
										} );
									},
									onGradientChange: ( value: string | undefined ) => {
										if ( value === undefined ) return;
										setAttributes( {
											backgroundFillGradient: value,
											...( value ? { backgroundFillColor: '' } : {} ),
											backgroundFillMode: 'custom',
										} );
									},
								},
							] }
							title={ __( 'Custom fill', 'marine-blocks' ) }
						/>
					) }
					{ fillMode === 'transparent' && (
						<Notice isDismissible={ false } status="warning">
							{ __(
								'Transparent fill removes the step background layer when no image is set.',
								'marine-blocks'
							) }
						</Notice>
					) }
					<RangeControl
						help={ __(
							'Opacity on the text side, from 0 to 100. Both stops at 0 hide the overlay.',
							'marine-blocks'
						) }
						label={ __( 'Text side', 'marine-blocks' ) }
						max={ 100 }
						min={ 0 }
						onChange={ commitTextSide }
						step={ 1 }
						value={ resolvedOverlay.text }
					/>
					<RangeControl
						label={ __( 'Far side', 'marine-blocks' ) }
						max={ 100 }
						min={ 0 }
						onChange={ commitFarSide }
						step={ 1 }
						value={ resolvedOverlay.far }
					/>
					<TextControl
						help={ __(
							'Describes the background image. Leave empty to use the attachment alt.',
							'marine-blocks'
						) }
						label={ __(
							'Background image alt text',
							'marine-blocks'
						) }
						onChange={ ( value: string ) =>
							setAttributes( { backgroundImageAlt: value } )
						}
						placeholder={ attachmentAlt }
						value={ attributes.backgroundImageAlt || '' }
					/>
					{ hasImage && (
						<div className="skvn-step-slide__focal-panel">
							<p className="skvn-slide-focal__label">
								{ __(
									'Background image focal point',
									'marine-blocks'
								) }
							</p>
							<FocalPointPicker
								onChange={ ( value ) =>
									setAttributes( {
										backgroundImageFocalPoint:
											normalizeFocalPoint( value ),
									} )
								}
								url={ attributes.backgroundImageUrl }
								value={ focalPoint }
							/>
							<Button
								onClick={ () =>
									setAttributes( {
										backgroundImageFocalPoint: {
											...DEFAULT_FOCAL_POINT,
										},
									} )
								}
								variant="secondary"
							>
								{ __(
									'Reset to center',
									'marine-blocks'
								) }
							</Button>
							<p className="skvn-slide-focal__position">
								{ sprintf(
									/* translators: %s: focal x and y percentages */
									__(
										'Position: %s',
										'marine-blocks'
									),
									formatFocalPositionLabel( focalPoint )
								) }
							</p>
						</div>
					) }
				</PanelBody>
				<PanelBody title={ __( 'Step layout', 'marine-blocks' ) }>
					<RadioControl
						label={ __( 'Text position', 'marine-blocks' ) }
						onChange={ ( value: string ) =>
							setAttributes( {
								textPosition: normalizeTextPosition( value ),
							} )
						}
						options={ [
							{
								label: __( 'Left', 'marine-blocks' ),
								value: 'left',
							},
							{
								label: __( 'Center', 'marine-blocks' ),
								value: 'center',
							},
							{
								label: __( 'Right', 'marine-blocks' ),
								value: 'right',
							},
						] }
						selected={ normalizeTextPosition(
							attributes.textPosition
						) }
					/>
					<ToggleControl
						checked={ Boolean( attributes.textSurface ) }
						help={ __(
							'Show a frosted background behind the text column.',
							'marine-blocks'
						) }
						label={ __( 'Text surface', 'marine-blocks' ) }
						onChange={ ( value: boolean ) =>
							setAttributes( { textSurface: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			{ hasImage && (
				<div className="skvn-step-slide__media">
					<img
						alt={ attributes.backgroundImageAlt }
						className="skvn-step-slide__image"
						src={ imageUrl }
					/>
					{ resolvedOverlay.style && (
						<span
							aria-hidden="true"
							className="skvn-step-slide__overlay"
							style={
								resolvedOverlay.style as Record< string, string >
							}
						/>
					) }
				</div>
			) }
			<div className={ contentClass }>
				<InnerBlocks
					allowedBlocks={ ALLOWED_CONTENT_BLOCKS }
					template={ TEMPLATE }
				/>
			</div>
		</div>
	);
}

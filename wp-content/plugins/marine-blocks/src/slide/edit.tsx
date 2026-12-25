import {
	InnerBlocks,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	store as blockEditorStore,
	useBlockProps,
} from '@wordpress/block-editor';
import { PanelColorGradientSettings } from '../shared/panel-color-gradient-settings';
import {
	Button,
	FocalPointPicker,
	Notice,
	PanelBody,
	RangeControl,
	RadioControl,
} from '@wordpress/components';
import { store as coreDataStore } from '@wordpress/core-data';
import { useDispatch, useSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';
import { memo, useContext, useMemo, useState } from '@wordpress/element';
import { SliderEditorFocusContext } from '../slider/editor/context';
import { ApplyBackgroundModal } from './apply-background-modal';
import {
	BackgroundFillMode,
	getSlideFillClassSuffix,
	getSlideFillInlineStyle,
	normalizeFillMode,
} from './fill';
import {
	DEFAULT_FOCAL_POINT,
	focalPointToWrapperStyle,
	formatFocalPositionLabel,
	normalizeFocalPoint,
	type FocalPoint,
} from './focal';

const TEMPLATE = [
	[ 'core/heading', { level: 3, placeholder: 'Slide heading' } ],
	[ 'core/paragraph', { placeholder: 'Slide copy' } ],
	[ 'core/buttons', {}, [ [ 'core/button', { text: 'Learn more' } ] ] ],
];

const PRESETS_WITHOUT_BACKGROUND = [ 'product-showcase', 'card-carousel' ];

type SlideAttributes = {
	backgroundImageId: number;
	backgroundImageUrl: string;
	backgroundImageAlt: string;
	backgroundImageFocalPoint?: FocalPoint;
	overlayOpacity: number;
	backgroundFillMode: BackgroundFillMode;
	backgroundFillColor: string;
	backgroundFillGradient: string;
};

type SlideEditProps = {
	attributes: SlideAttributes;
	clientId: string;
	context: {
		'marine-blocks/sliderPreset'?: string;
	};
	setAttributes: ( attributes: Partial< SlideAttributes > ) => void;
};

type SelectedImage = {
	id: number;
	url: string;
	alt?: string;
};

type SlideBackgroundPreviewProps = {
	alt: string;
	overlayOpacity: number;
	showChooseImage: boolean;
	src: string;
	onSelect: ( image: SelectedImage ) => void;
};

const SlideBackgroundPreview = memo( function SlideBackgroundPreview( {
	alt,
	overlayOpacity,
	showChooseImage,
	src,
	onSelect,
}: SlideBackgroundPreviewProps ) {
	return (
		<div className="skvn-slide__media">
			{ src ? (
				<>
					<div className="skvn-slide__bg">
						<img
							alt={ alt }
							className="skvn-slide__background-image"
							src={ src }
						/>
					</div>
					<span
						aria-hidden="true"
						className="skvn-slide__overlay"
						style={ { opacity: overlayOpacity / 100 } }
					/>
				</>
			) : (
				showChooseImage && (
					<MediaUploadCheck>
						<MediaUpload
							allowedTypes={ [ 'image' ] }
							onSelect={ onSelect }
							render={ ( { open } ) => (
								<Button
									className="skvn-slide__choose-image"
									onClick={ open }
									variant="secondary"
								>
									{ __( 'Choose background image', 'marine-blocks' ) }
								</Button>
							) }
						/>
					</MediaUploadCheck>
				)
			) }
		</div>
	);
} );

export const Edit = memo( function SlideEdit( {
	attributes,
	clientId,
	context,
	setAttributes,
}: SlideEditProps ) {
	const editorFocus = useContext( SliderEditorFocusContext );
	const preset = String( context[ 'marine-blocks/sliderPreset' ] || '' );
	const attachment = useSelect(
		( select ) => {
			if ( ! attributes.backgroundImageId ) {
				return null;
			}

			const coreData = select( coreDataStore ) as {
				getMedia: (
					id: number
				) => { source_url?: string } | null | undefined;
			};

			return coreData.getMedia( attributes.backgroundImageId );
		},
		[ attributes.backgroundImageId ]
	);
	const parentSliderClientId = useSelect(
		( select ) => {
			const editor = select( blockEditorStore ) as {
				getBlockName: ( blockClientId: string ) => string | null;
				getBlockParents: ( blockClientId: string ) => string[];
			};

			return (
				editor
					.getBlockParents( clientId )
					.slice().reverse()
					.find(
						( parentId ) =>
							editor.getBlockName( parentId ) ===
							'marine-blocks/slider'
					) || ''
			);
		},
		[ clientId ]
	);
	const directParentClientId = useSelect(
		( select ) => editorFocus ? ( select( blockEditorStore ) as {
			getBlockRootClientId: ( id: string ) => string | null;
		} ).getBlockRootClientId( clientId ) : null,
		[ clientId, editorFocus?.rootClientId ]
	);
	const isInactiveInEditor = editorFocus && directParentClientId === editorFocus.rootClientId &&
		editorFocus.activeSlideClientId !== clientId;
	const resolvedImageUrl =
		attachment?.source_url || attributes.backgroundImageUrl;
	const hasImage = Boolean(
		attributes.backgroundImageId || attributes.backgroundImageUrl
	);
	const supportsBackgroundImage =
		! PRESETS_WITHOUT_BACKGROUND.includes( preset );
	const showsBackgroundImage =
		supportsBackgroundImage && Boolean( resolvedImageUrl );
	const { selectBlock } = useDispatch( blockEditorStore ) as {
		selectBlock: ( blockClientId: string ) => void;
	};
	const fillMode = normalizeFillMode( attributes.backgroundFillMode );
	const fillClassSuffix = getSlideFillClassSuffix( attributes, preset );
	const fillInlineStyle = getSlideFillInlineStyle( attributes, preset );
	const focalPoint = normalizeFocalPoint(
		attributes.backgroundImageFocalPoint
	);
	const focalStyle = showsBackgroundImage
		? focalPointToWrapperStyle( focalPoint )
		: undefined;
	const [ applyModalOpen, setApplyModalOpen ] = useState( false );
	const blockProps = useBlockProps( {
		className: `skvn-slide skvn-slide--editor${ preset === 'hero' ? ' skvn-slide--hero-max-height' : '' }${ showsBackgroundImage ? ' skvn-slide--has-background' : '' }${ fillClassSuffix }`,
		style: {
			...( fillInlineStyle || {} ),
			...( focalStyle || {} ),
			...( isInactiveInEditor ? { display: 'none' } : {} ),
		},
	} );
	const selectImage = useMemo(
		() => ( image: SelectedImage ) => {
			setAttributes( {
				backgroundImageAlt: image.alt || '',
				backgroundImageId: image.id,
				backgroundImageUrl: image.url,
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
			<InspectorControls>
				<PanelBody title={ __( 'Slider settings', 'marine-blocks' ) }>
					<Button
						disabled={ ! parentSliderClientId }
						onClick={ () => selectBlock( parentSliderClientId ) }
						variant="secondary"
					>
						{ __( 'Open Slider settings', 'marine-blocks' ) }
					</Button>
				</PanelBody>
				{ supportsBackgroundImage ? (
					<PanelBody
						initialOpen
						title={ __( 'Background', 'marine-blocks' ) }
					>
						{ preset === 'hero' && (
							<>
								<RadioControl
									label={ __( 'Fill', 'marine-blocks' ) }
									onChange={ ( value ) =>
										setAttributes( {
											backgroundFillMode:
												normalizeFillMode( value ),
										} )
									}
									options={ [
										{
											label: __(
												'Use preset default (Hero navy gradient)',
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
												label: __(
													'Fill',
													'marine-blocks'
												),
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
										title={ __(
											'Custom fill',
											'marine-blocks'
										) }
									/>
								) }
								{ fillMode === 'transparent' && (
									<Notice status="warning" isDismissible={ false }>
										{ __(
											'Transparent fill removes the Hero navy layer. Text may be hard to read without a background image or custom text colors.',
											'marine-blocks'
										) }
									</Notice>
								) }
							</>
						) }
						<MediaUploadCheck>
							<MediaUpload
								allowedTypes={ [ 'image' ] }
								onSelect={ selectImage }
								render={ ( { open } ) => (
									<Button onClick={ open } variant="secondary">
										{ hasImage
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
								value={ attributes.backgroundImageId }
							/>
						</MediaUploadCheck>
						{ hasImage && (
							<Button
								isDestructive
								onClick={ removeImage }
								variant="link"
							>
								{ __(
									'Remove image',
									'marine-blocks'
								) }
							</Button>
						) }
						{ hasImage && (
							<>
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
									url={ resolvedImageUrl }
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
							</>
						) }
						{ hasImage && (
							<RangeControl
								label={ __(
									'Overlay opacity',
									'marine-blocks'
								) }
								max={ 80 }
								min={ 0 }
								onChange={ ( overlayOpacity ) =>
									setAttributes( {
										overlayOpacity: overlayOpacity || 0,
									} )
								}
								step={ 5 }
								value={ attributes.overlayOpacity }
							/>
						) }
						{ preset === 'hero' && (
							<Button
								onClick={ () => setApplyModalOpen( true ) }
								variant="secondary"
							>
								{ __(
									'Apply to other slides…',
									'marine-blocks'
								) }
							</Button>
						) }
					</PanelBody>
				) : (
					hasImage && (
						<PanelBody
							title={ __(
								'Unused background image',
								'marine-blocks'
							) }
						>
							<p>
								{ __(
									'This Slider preset uses its Image block instead of a Slide background image.',
									'marine-blocks'
								) }
							</p>
							<Button
								isDestructive
								onClick={ removeImage }
								variant="secondary"
							>
								{ __(
									'Remove unused background',
									'marine-blocks'
								) }
							</Button>
						</PanelBody>
					)
				) }
			</InspectorControls>
			{ applyModalOpen && (
				<ApplyBackgroundModal
					currentClientId={ clientId }
					onClose={ () => setApplyModalOpen( false ) }
					parentSliderClientId={ parentSliderClientId }
				/>
			) }
			<SlideBackgroundPreview
				alt={ attributes.backgroundImageAlt }
				onSelect={ selectImage }
				overlayOpacity={ attributes.overlayOpacity }
				showChooseImage={ supportsBackgroundImage }
				src={ showsBackgroundImage ? resolvedImageUrl : '' }
			/>
			<div className="skvn-slide__content">
				<InnerBlocks template={ TEMPLATE } />
			</div>
		</div>
	);
} );

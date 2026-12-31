import {
	InnerBlocks,
	InspectorControls,
	PlainText,
	useBlockProps,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

type CardAttributes = {
	variant: string;
	stepNumber: string;
	featured: boolean;
	imageTreatment: string;
	motionPreset: string;
	motionTrigger: string;
	motionDevices: MotionDevices;
	eyebrow: string;
	showIndex?: boolean;
	indexLabel: string;
	indexStyle: string;
};

type MotionDevices = {
	desktop: boolean;
	tablet: boolean;
	mobile: boolean;
};

type CardEditProps = {
	attributes: CardAttributes;
	setAttributes: ( attributes: Partial< CardAttributes > ) => void;
	clientId: string;
};

const TEMPLATE = [
	[ 'core/image', { sizeSlug: 'large' } ],
	[ 'core/heading', { level: 3, placeholder: 'Card heading' } ],
	[ 'core/paragraph', { placeholder: 'Card copy' } ],
	[ 'core/buttons' ],
];

// Editorial cards are text-first: no image or button placeholders by default (plan 123 §4).
const EDITORIAL_TEMPLATE = [
	[ 'core/heading', { level: 3, placeholder: 'Card heading' } ],
	[ 'core/paragraph', { placeholder: 'Card copy' } ],
];

const VARIANT_OPTIONS = [
	{ label: __( 'Default', 'marine-blocks' ), value: 'default' },
	{ label: __( 'Featured', 'marine-blocks' ), value: 'featured' },
	{
		label: __( 'Process step', 'marine-blocks' ),
		value: 'process-step',
	},
	{ label: __( 'Pricing', 'marine-blocks' ), value: 'pricing' },
	{ label: __( 'Editorial', 'marine-blocks' ), value: 'editorial' },
];

const INDEX_STYLE_OPTIONS = [
	{ label: __( 'Above heading', 'marine-blocks' ), value: '' },
	{
		label: __( 'Watermark corner', 'marine-blocks' ),
		value: 'watermark',
	},
	{
		label: __( 'Inline with eyebrow', 'marine-blocks' ),
		value: 'inline',
	},
];

const IMAGE_TREATMENT_OPTIONS = [
	{ label: __( 'Full bleed', 'marine-blocks' ), value: 'full-bleed' },
	{ label: __( 'Inset', 'marine-blocks' ), value: 'inset' },
];

const MOTION_PRESET_OPTIONS = [
	{ label: __( 'None', 'marine-blocks' ), value: 'none' },
	{ label: __( 'Fade up', 'marine-blocks' ), value: 'fade-up' },
	{ label: __( 'Fade in', 'marine-blocks' ), value: 'fade-in' },
	{ label: __( 'Hover lift', 'marine-blocks' ), value: 'hover-lift' },
];

const ENTRANCE_TRIGGER_OPTIONS = [
	{ label: __( 'On scroll', 'marine-blocks' ), value: 'on-scroll' },
	{ label: __( 'Always', 'marine-blocks' ), value: 'always' },
];

function normalizeIndexStyle( value: string ): string {
	return value === 'watermark' || value === 'inline' ? value : '';
}

function getCardClassName( {
	variant,
	featured,
	imageTreatment,
	indexStyle,
}: CardAttributes ) {
	const indexModifier = normalizeIndexStyle( indexStyle );
	return [
		'skvn-card',
		variant && variant !== 'default' ? `skvn-card--${ variant }` : '',
		featured && variant !== 'featured' ? 'skvn-card--featured' : '',
		imageTreatment ? `skvn-card--image-${ imageTreatment }` : '',
		// Modifier only when the index style is not the default: keeps legacy markup unchanged.
		indexModifier ? `skvn-card--index-${ indexModifier }` : '',
	]
		.filter( Boolean )
		.join( ' ' );
}

export function Edit( {
	attributes,
	setAttributes,
	clientId,
}: CardEditProps ) {
	const motionDevices = attributes.motionDevices || {
		desktop: true,
		tablet: true,
		mobile: false,
	};
	const hasMotion =
		attributes.motionPreset && attributes.motionPreset !== 'none';
	const enabledDevices = Object.entries( motionDevices )
		.filter( ( [ , enabled ] ) => enabled )
		.map( ( [ device ] ) => device )
		.join( ' ' );
	const blockProps = useBlockProps( {
		className: getCardClassName( attributes ),
		...( hasMotion
			? {
					'data-skvn-motion': attributes.motionPreset,
					'data-skvn-motion-devices': enabledDevices,
					'data-skvn-motion-trigger': attributes.motionTrigger,
			  }
			: {} ),
	} );
	const gridOwnsHover = useSelect(
		( select ) => {
			const { getBlock, getBlockRootClientId } = select(
				'core/block-editor'
			);
			let root = getBlockRootClientId( clientId );
			while ( root ) {
				const ancestor = getBlock( root );
				if (
					ancestor &&
					ancestor.name === 'marine-blocks/card-grid' &&
					( ancestor.attributes as { hoverPreset?: string } )
						.hoverPreset === 'lift-border'
				) {
					return true;
				}
				root = getBlockRootClientId( root );
			}
			return false;
		},
		[ clientId ]
	);
	const setMotionDevice = (
		device: keyof MotionDevices,
		enabled: boolean
	) => {
		setAttributes( {
			motionDevices: {
				...motionDevices,
				[ device ]: enabled,
			},
		} );
	};

	return (
		<div { ...blockProps }>
			<InspectorControls>
				<PanelBody title={ __( 'Style', 'marine-blocks' ) }>
					<SelectControl
						label={ __( 'Variant', 'marine-blocks' ) }
						onChange={ ( variant ) => setAttributes( { variant } ) }
						options={ VARIANT_OPTIONS }
						value={ attributes.variant }
					/>
					<ToggleControl
						checked={ attributes.featured }
						label={ __(
							'Featured emphasis',
							'marine-blocks'
						) }
						onChange={ ( featured ) =>
							setAttributes( { featured } )
						}
					/>
					<SelectControl
						label={ __( 'Image treatment', 'marine-blocks' ) }
						onChange={ ( imageTreatment ) =>
							setAttributes( { imageTreatment } )
						}
						options={ IMAGE_TREATMENT_OPTIONS }
						value={ attributes.imageTreatment }
					/>
				</PanelBody>
				{ attributes.variant === 'process-step' && (
					<PanelBody title={ __( 'Content', 'marine-blocks' ) }>
						<TextControl
							label={ __( 'Step number', 'marine-blocks' ) }
							onChange={ ( stepNumber ) =>
								setAttributes( { stepNumber } )
							}
							value={ attributes.stepNumber }
						/>
					</PanelBody>
				) }
				{ attributes.variant === 'editorial' && (
					<PanelBody title={ __( 'Editorial', 'marine-blocks' ) }>
						<ToggleControl
							checked={ attributes.showIndex !== false }
							help={ __(
								'Hide the marker but keep its slot in the counter sequence.',
								'marine-blocks'
							) }
							label={ __( 'Show index', 'marine-blocks' ) }
							onChange={ ( showIndex ) => setAttributes( { showIndex } ) }
						/>
						<TextControl
							help={ __(
								'Optional manual label (e.g. 01). Leave empty to use auto index when the grid enables it.',
								'marine-blocks'
							) }
							label={ __( 'Index label', 'marine-blocks' ) }
							onChange={ ( indexLabel ) => setAttributes( { indexLabel } ) }
							value={ attributes.indexLabel || '' }
						/>
						<SelectControl
							help={ __(
								'Position of the card number. Colors follow the surface preset.',
								'marine-blocks'
							) }
							label={ __( 'Index style', 'marine-blocks' ) }
							onChange={ ( indexStyle ) =>
								setAttributes( { indexStyle: normalizeIndexStyle( indexStyle ) } )
							}
							options={ INDEX_STYLE_OPTIONS }
							value={ normalizeIndexStyle( attributes.indexStyle ) }
						/>
					</PanelBody>
				) }
				<PanelBody
					title={ __( 'Motion', 'marine-blocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						help={
							gridOwnsHover
								? __(
										'Grid hover (Lift + border) owns hover in this grid. Card hover lift is ignored here.',
										'marine-blocks'
								  )
								: undefined
						}
						label={ __( 'Motion preset', 'marine-blocks' ) }
						onChange={ ( motionPreset ) =>
							setAttributes( {
								motionPreset,
								motionTrigger:
									motionPreset === 'hover-lift'
										? 'on-hover'
										: attributes.motionTrigger ===
										  'on-hover'
										? 'on-scroll'
										: attributes.motionTrigger,
							} )
						}
						options={ MOTION_PRESET_OPTIONS.map( ( option ) =>
							gridOwnsHover && option.value === 'hover-lift'
								? { ...option, disabled: true }
								: option
						) }
						value={ attributes.motionPreset }
					/>
					{ attributes.motionPreset !== 'none' && (
						<>
							{ attributes.motionPreset !== 'hover-lift' && (
								<SelectControl
									label={ __(
										'Trigger',
										'marine-blocks'
									) }
									onChange={ ( motionTrigger ) =>
										setAttributes( { motionTrigger } )
									}
									options={ ENTRANCE_TRIGGER_OPTIONS }
									value={ attributes.motionTrigger }
								/>
							) }
							<ToggleControl
								checked={ motionDevices.desktop }
								label={ __( 'Desktop', 'marine-blocks' ) }
								onChange={ ( enabled ) =>
									setMotionDevice( 'desktop', enabled )
								}
							/>
							<ToggleControl
								checked={ motionDevices.tablet }
								label={ __( 'Tablet', 'marine-blocks' ) }
								onChange={ ( enabled ) =>
									setMotionDevice( 'tablet', enabled )
								}
							/>
							<ToggleControl
								checked={ motionDevices.mobile }
								label={ __( 'Mobile', 'marine-blocks' ) }
								onChange={ ( enabled ) =>
									setMotionDevice( 'mobile', enabled )
								}
							/>
						</>
					) }
				</PanelBody>
			</InspectorControls>
			{ attributes.variant === 'process-step' &&
				attributes.stepNumber && (
					<span aria-hidden="true" className="skvn-card__step-number">
						{ attributes.stepNumber }
					</span>
				) }
			{ attributes.variant === 'editorial' && (
				<span
					aria-hidden="true"
					className={ `skvn-card__index${
						attributes.showIndex === false ? ' skvn-card__index--hidden' : ''
					}${
						attributes.indexLabel ? ' skvn-card__index--manual' : ''
					}` }
				>
					{ attributes.indexLabel || '' }
				</span>
			) }
			{ attributes.variant === 'editorial' && (
				<p className="skvn-card__eyebrow">
					<PlainText
						onChange={ ( eyebrow ) => setAttributes( { eyebrow } ) }
						onKeyDown={ ( event ) => {
							// Plain text only: Enter never creates a new line or block (D3).
							if ( event.key === 'Enter' ) {
								event.preventDefault();
							}
						} }
						placeholder={ __( 'Eyebrow', 'marine-blocks' ) }
						value={ attributes.eyebrow || '' }
					/>
				</p>
			) }
			<InnerBlocks
				template={
					attributes.variant === 'editorial'
						? EDITORIAL_TEMPLATE
						: TEMPLATE
				}
			/>
		</div>
	);
}

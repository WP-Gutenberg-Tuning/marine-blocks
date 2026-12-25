import { registerBlockVariation } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

type BlockTemplate = [
	string,
	Record< string, unknown >?,
	BlockTemplate[]?,
];

const button = ( text: string ): BlockTemplate => [
	'core/buttons',
	{},
	[ [ 'core/button', { text } ] ],
];

const heroSlide = (
	heading: string,
	copy: string,
	cta: string
): BlockTemplate => [
	'marine-blocks/slide',
	{ overlayOpacity: 40 },
	[
		[ 'core/heading', { content: heading, level: 2 } ],
		[ 'core/paragraph', { content: copy } ],
		button( cta ),
	],
];

const showcaseSlide = (
	heading: string,
	copy: string,
	cta: string
): BlockTemplate => [
	'marine-blocks/slide',
	{ overlayOpacity: 0 },
	[
		[
			'core/columns',
			{ className: 'skvn-slider__showcase-layout' },
			[
				[
					'core/column',
					{},
					[
						[
							'core/image',
							{
								alt: '',
								caption: __(
									'Choose a product or service image.',
									'marine-blocks'
								),
							},
						],
					],
				],
				[
					'core/column',
					{},
					[
						[ 'core/heading', { content: heading, level: 3 } ],
						[ 'core/paragraph', { content: copy } ],
						button( cta ),
					],
				],
			],
		],
	],
];

const cardSlide = (
	heading: string,
	copy: string,
	cta: string
): BlockTemplate => [
	'marine-blocks/slide',
	{ overlayOpacity: 0 },
	[
		[
			'core/image',
			{
				alt: '',
				caption: __(
					'Choose an image for this card.',
					'marine-blocks'
				),
			},
		],
		[ 'core/heading', { content: heading, level: 3 } ],
		[ 'core/paragraph', { content: copy } ],
		button( cta ),
	],
];

export function registerSliderVariations() {
	registerBlockVariation( 'marine-blocks/slider', {
		name: 'skvn-hero-slider',
		title: __( 'Hero Slider', 'marine-blocks' ),
		description: __(
			'Campaign hero with two editable slides, primary calls to action, and fade transition.',
			'marine-blocks'
		),
		category: 'marine-slider',
		icon: 'cover-image',
		scope: [ 'inserter' ],
		isDefault: true,
		attributes: {
			autoplay: true,
			autoplayDelay: 7000,
			loop: true,
			showArrows: true,
			arrowStyle: 'circle',
			arrowPosition: 'side-center',
			showPagination: true,
			paginationStyle: 'dots',
			paginationPosition: 'bottom-center',
			effect: 'fade',
			slidesPerView: 1,
			preset: 'hero',
			responsiveSlides: 'uniform',
		},
		innerBlocks: [
			heroSlide(
				__( 'Built for demanding marine operations', 'marine-blocks' ),
				__(
					'Present a clear campaign message, capability, or flagship solution here.',
					'marine-blocks'
				),
				__( 'Explore solutions', 'marine-blocks' )
			),
			heroSlide(
				__( 'Reliable support from shore to vessel', 'marine-blocks' ),
				__(
					'Replace this copy and background with a second proof point for your audience.',
					'marine-blocks'
				),
				__( 'Contact our team', 'marine-blocks' )
			),
		],
	} );

	registerBlockVariation( 'marine-blocks/slider', {
		name: 'skvn-product-showcase',
		title: __( 'Split Slider', 'marine-blocks' ),
		description: __(
			'Flow-based image and content split for products, services, or capabilities.',
			'marine-blocks'
		),
		category: 'marine-slider',
		icon: 'columns',
		scope: [ 'inserter' ],
		attributes: {
			autoplay: false,
			loop: true,
			showArrows: true,
			arrowStyle: 'circle',
			arrowPosition: 'side-center',
			showPagination: true,
			paginationStyle: 'dots',
			paginationPosition: 'bottom-center',
			effect: 'slide',
			slidesPerView: 1,
			preset: 'product-showcase',
			responsiveSlides: 'uniform',
		},
		innerBlocks: [
			showcaseSlide(
				__( 'Featured marine solution', 'marine-blocks' ),
				__(
					'Explain the product advantage, operating context, and the outcome it delivers.',
					'marine-blocks'
				),
				__( 'View product', 'marine-blocks' )
			),
			showcaseSlide(
				__( 'Engineering and service capability', 'marine-blocks' ),
				__(
					'Use the second slide for a related service, process, or technical capability.',
					'marine-blocks'
				),
				__( 'Request information', 'marine-blocks' )
			),
		],
	} );

	registerBlockVariation( 'marine-blocks/slider', {
		name: 'skvn-card-carousel',
		title: __( 'Card Carousel', 'marine-blocks' ),
		description: __(
			'Responsive carousel showing three cards on desktop, two on tablet, and one on mobile.',
			'marine-blocks'
		),
		category: 'marine-slider',
		icon: 'grid-view',
		scope: [ 'inserter' ],
		attributes: {
			autoplay: false,
			loop: true,
			showArrows: true,
			arrowStyle: 'circle',
			arrowPosition: 'side-center',
			showPagination: true,
			paginationStyle: 'dots',
			paginationPosition: 'bottom-center',
			effect: 'slide',
			slidesPerView: 3,
			preset: 'card-carousel',
			responsiveSlides: '3-2-1',
		},
		innerBlocks: [
			cardSlide(
				__( 'Product highlight', 'marine-blocks' ),
				__( 'Summarize one useful product benefit.', 'marine-blocks' ),
				__( 'Learn more', 'marine-blocks' )
			),
			cardSlide(
				__( 'Service capability', 'marine-blocks' ),
				__( 'Introduce a service or operating capability.', 'marine-blocks' ),
				__( 'View service', 'marine-blocks' )
			),
			cardSlide(
				__( 'Technical expertise', 'marine-blocks' ),
				__( 'Share a concise technical or industry proof point.', 'marine-blocks' ),
				__( 'Read more', 'marine-blocks' )
			),
			cardSlide(
				__( 'Project support', 'marine-blocks' ),
				__( 'Describe how your team supports customers.', 'marine-blocks' ),
				__( 'Contact us', 'marine-blocks' )
			),
		],
	} );
}

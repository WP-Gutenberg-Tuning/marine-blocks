import {
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	BaseControl,
	Button,
	ButtonGroup,
	Notice,
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { SliderEditorCanvas } from './editor/canvas';
import { arrowStyleOptions, arrowPositionOptions, paginationStyleOptions, paginationPositionOptions } from './editor/navigation-options';
import { useEditorPreviewFrame } from '../shared/editor-preview-frame';
import { GovernedTimeControl } from '../shared/governed-time-control';
import {
	SLIDER_AUTOPLAY_TIME,
	SLIDER_TRANSITION_TIME,
} from './time';
import { selectControlValue } from '../shared/select-value';

const SLIDER_TRANSITION_OPTIONS = [
	{ label: __('Directional wipe', 'skvn-marine-blocks'), value: 'directional-wipe' },
	{ label: __('Fade', 'skvn-marine-blocks'), value: 'fade' },
	{ label: __('Zoom out', 'skvn-marine-blocks'), value: 'zoom-out' },
] as const;

const SLIDER_CONTENT_MOTION_OPTIONS = [
	{ label: __('Off', 'skvn-marine-blocks'), value: 'off' },
	{ label: __('Stagger', 'skvn-marine-blocks'), value: 'stagger' },
	{ label: __('Fade', 'skvn-marine-blocks'), value: 'fade' },
] as const;

const SLIDER_HEIGHT_PRESET_OPTIONS = [
	{ label: __('Default', 'skvn-marine-blocks'), value: 'default' },
	{ label: __('Content height', 'skvn-marine-blocks'), value: 'content' },
	{ label: __('Medium', 'skvn-marine-blocks'), value: 'medium' },
	{ label: __('Tall', 'skvn-marine-blocks'), value: 'tall' },
	{
		label: __('Viewport below header', 'skvn-marine-blocks'),
		value: 'viewport-below-header',
	},
] as const;

const SLIDER_PARALLAX_DEPTH_OPTIONS = [
	{ label: __('Both (translate + scale)', 'skvn-marine-blocks'), value: 'both' },
	{ label: __('Translate only', 'skvn-marine-blocks'), value: 'translate' },
	{ label: __('Scale only', 'skvn-marine-blocks'), value: 'scale' },
] as const;

const SLIDER_PARALLAX_DIRECTION_OPTIONS = [
	{ label: __('Horizontal', 'skvn-marine-blocks'), value: 'horizontal' },
	{ label: __('Vertical', 'skvn-marine-blocks'), value: 'vertical' },
] as const;

export type SliderAttributes = {
	autoplay: boolean;
	autoplayDelay: number;
	loop: boolean;
	showArrows: boolean;
	arrowStyle: 'minimal' | 'circle' | 'pill';
	arrowPosition:
		| 'side-center'
		| 'bottom-left'
		| 'bottom-center'
		| 'bottom-right';
	showPagination: boolean;
	paginationStyle:
		| 'dots'
		| 'fraction'
		| 'timed-fraction'
		| 'timed-segments';
	paginationPosition: 'bottom-left' | 'bottom-center' | 'bottom-right';
	effect: string;
	transitionStyle: '' | 'directional-wipe' | 'fade' | 'zoom-out';
	transitionDuration: number;
	contentMotion: 'off' | 'stagger' | 'fade';
	heightPreset:
		| 'default'
		| 'content'
		| 'medium'
		| 'tall'
		| 'viewport-below-header';
	align?: 'none' | 'wide' | 'full';
	slidesPerView: number;
	preset: string;
	responsiveSlides: string;
	enableParallax: boolean;
	parallaxIntensity: 'subtle' | 'medium' | 'strong';
	parallaxAdvanced: boolean;
	parallaxDepth: 'both' | 'translate' | 'scale';
	parallaxDirection: 'horizontal' | 'vertical';
	parallaxTranslate: number;
	parallaxScale: number;
	parallaxInset: number;
	parallaxBlur: number;
};

type SliderEditProps = {
	attributes: SliderAttributes;
	clientId: string;
	setAttributes: (attributes: Partial<SliderAttributes>) => void;
};

export function Edit({ attributes, clientId, setAttributes }: SliderEditProps) {
	const presetClass = attributes.preset ? ` skvn-slider--${ attributes.preset }` : '';
	const frameRef = useEditorPreviewFrame();
	const hasGovernedSlidesPerView = [ 'hero', 'product-showcase', 'card-carousel' ].includes( attributes.preset );
	const hasMultiViewTransition = attributes.preset === 'card-carousel' ||
		( ! hasGovernedSlidesPerView && attributes.slidesPerView > 1 );
	const effectiveTransitionStyle = attributes.transitionStyle ||
		( attributes.effect === 'fade' ? 'fade' : 'directional-wipe' );
	const alignClass = attributes.align ? ` align${ attributes.align }` : '';
	const blockProps = useBlockProps( {
		ref: frameRef,
		className: `skvn-slider skvn-slider--editor skvn-slider--editor-focus skvn-editor-preview-frame skvn-slider--height-${ attributes.heightPreset }${ presetClass }${ alignClass }`,
	} );

	return (
		<div {...blockProps}>
			<InspectorControls>
				<PanelBody title={__('Playback', 'skvn-marine-blocks')}>
					<ToggleControl
						checked={attributes.autoplay}
						label={__('Autoplay', 'skvn-marine-blocks')}
						onChange={(autoplay) => setAttributes({ autoplay })}
					/>
					<GovernedTimeControl
						config={ SLIDER_AUTOPLAY_TIME }
						label={__('Autoplay duration', 'skvn-marine-blocks')}
						help={__(
							'One duration applies to every slide.',
							'skvn-marine-blocks'
						)}
						onChange={(autoplayDelay) =>
							setAttributes({
								autoplayDelay,
							})
						}
						value={ attributes.autoplayDelay }
					/>
					<ToggleControl
						checked={attributes.loop}
						label={__('Loop', 'skvn-marine-blocks')}
						onChange={(loop) => setAttributes({ loop })}
					/>
				</PanelBody>
				<PanelBody
					initialOpen={false}
					title={__('Navigation', 'skvn-marine-blocks')}
				>
					<ToggleControl
						checked={attributes.showArrows}
						label={__('Show arrows', 'skvn-marine-blocks')}
						onChange={(showArrows) => setAttributes({ showArrows })}
					/>
					{attributes.showArrows && (
						<>
							<SelectControl
								label={__('Arrow style', 'skvn-marine-blocks')}
								onChange={(arrowStyle) =>
									setAttributes({
										arrowStyle:
											arrowStyle as SliderAttributes['arrowStyle'],
									})
								}
								options={ arrowStyleOptions( attributes.arrowPosition ) }
								value={selectControlValue(
									attributes.arrowStyle,
									arrowStyleOptions( attributes.arrowPosition ),
									'circle'
								)}
							/>
							<SelectControl
								help={
									attributes.arrowStyle === 'pill'
										? __(
												'Pill navigation is a bottom control and cannot use Side center.',
												'skvn-marine-blocks'
										  )
										: undefined
								}
								label={__('Arrow position', 'skvn-marine-blocks')}
								onChange={(arrowPosition) =>
									setAttributes({
										arrowPosition:
											arrowPosition as SliderAttributes['arrowPosition'],
									})
								}
								options={ arrowPositionOptions( attributes.arrowStyle ) }
								value={selectControlValue(
									attributes.arrowPosition,
									arrowPositionOptions( attributes.arrowStyle ),
									'side-center'
								)}
							/>
						</>
					)}
				</PanelBody>
				<PanelBody
					initialOpen={false}
					title={__('Pagination', 'skvn-marine-blocks')}
				>
					<ToggleControl
						checked={attributes.showPagination}
						label={__('Show pagination', 'skvn-marine-blocks')}
						onChange={(showPagination) =>
							setAttributes({ showPagination })
						}
					/>
					{attributes.showPagination && (
						<>
							<SelectControl
								label={__('Pagination style', 'skvn-marine-blocks')}
								onChange={(paginationStyle) =>
									setAttributes({
										paginationStyle:
											paginationStyle as SliderAttributes['paginationStyle'],
									})
								}
								options={ paginationStyleOptions() }
								value={selectControlValue(
									attributes.paginationStyle,
									paginationStyleOptions(),
									'dots'
								)}
							/>
							<SelectControl
								label={__('Pagination position', 'skvn-marine-blocks')}
								onChange={(paginationPosition) =>
									setAttributes({
										paginationPosition:
											paginationPosition as SliderAttributes['paginationPosition'],
									})
								}
								options={ paginationPositionOptions() }
								value={selectControlValue(
									attributes.paginationPosition,
									paginationPositionOptions(),
									'bottom-center'
								)}
							/>
						</>
					)}
				</PanelBody>
				<PanelBody
					initialOpen={false}
					title={__('Presentation', 'skvn-marine-blocks')}
				>
					<p>
						{__(
							'How the slider presents itself.',
							'skvn-marine-blocks'
						)}
					</p>
					{hasMultiViewTransition ? (
						<Notice isDismissible={false} status="info">
							{__(
								'Multi-view Sliders use standard directional movement. Directional wipe, Fade, and Zoom out are available when one Slide is shown at a time.',
								'skvn-marine-blocks'
							)}
						</Notice>
					) : (
						<>
							<SelectControl
								label={__('Transition', 'skvn-marine-blocks')}
								onChange={(transitionStyle) =>
									setAttributes({
										transitionStyle:
											transitionStyle as SliderAttributes['transitionStyle'],
									})
								}
								options={[...SLIDER_TRANSITION_OPTIONS]}
								value={selectControlValue(
									effectiveTransitionStyle,
									SLIDER_TRANSITION_OPTIONS,
									''
								)}
							/>
							<GovernedTimeControl
								config={ SLIDER_TRANSITION_TIME }
								label={__('Transition duration', 'skvn-marine-blocks')}
								onChange={(transitionDuration) =>
									setAttributes({
										transitionDuration,
									})
								}
								value={ attributes.transitionDuration }
							/>
							<SelectControl
								help={
									attributes.contentMotion === 'fade'
										? __(
												'Each block in order, 0.2s apart, from the side the slide is moving. Applies to blocks placed directly in the slide. Has no effect in the editor.',
												'skvn-marine-blocks'
										  )
										: __(
												'Heading, then the paragraph, then the buttons. Applies to blocks placed directly in the slide. Has no effect in the editor.',
												'skvn-marine-blocks'
										  )
								}
								label={__('Text motion', 'skvn-marine-blocks')}
								onChange={(contentMotion) =>
									setAttributes({
										contentMotion:
											contentMotion as SliderAttributes['contentMotion'],
									})
								}
								options={[...SLIDER_CONTENT_MOTION_OPTIONS]}
								value={selectControlValue(
									attributes.contentMotion,
									SLIDER_CONTENT_MOTION_OPTIONS,
									'off'
								)}
							/>
						</>
					)}
					<SelectControl
						label={__('Slider height', 'skvn-marine-blocks')}
						help={
							attributes.heightPreset ===
							'viewport-below-header'
								? __(
										'Fills the visible viewport below the site header.',
										'skvn-marine-blocks'
								  )
								: attributes.heightPreset === 'content'
								? __(
										'Uses the slide content and padding to determine height.',
										'skvn-marine-blocks'
								  )
								: undefined
						}
						onChange={(heightPreset) =>
							setAttributes({
								heightPreset:
									heightPreset as SliderAttributes['heightPreset'],
							})
						}
						options={[...SLIDER_HEIGHT_PRESET_OPTIONS]}
						value={selectControlValue(
							attributes.heightPreset,
							SLIDER_HEIGHT_PRESET_OPTIONS,
							'default'
						)}
					/>
					{!hasGovernedSlidesPerView && (
						<RangeControl
							label={__('Slides per view', 'skvn-marine-blocks')}
							max={4}
							min={1}
							onChange={(slidesPerView) =>
								setAttributes({
									slidesPerView: slidesPerView || 1,
									responsiveSlides: 'uniform',
								})
							}
							value={attributes.slidesPerView}
						/>
					)}
				</PanelBody>
				<PanelBody
					initialOpen={false}
					title={__('Motion', 'skvn-marine-blocks')}
				>
					<ToggleControl
						checked={attributes.enableParallax}
						help={__(
							'While the slide changes, the background moves at a different speed. The still image stays the same size. Has no effect in the editor.',
							'skvn-marine-blocks'
						)}
						label={__('Enable parallax', 'skvn-marine-blocks')}
						onChange={(enableParallax) => setAttributes({ enableParallax })}
					/>
					{ attributes.enableParallax && ! attributes.parallaxAdvanced && (
						<BaseControl
							help={__(
								'How far the background travels while the slide changes. The still image does not zoom.',
								'skvn-marine-blocks'
							)}
							label={__('Intensity', 'skvn-marine-blocks')}
						>
							<ButtonGroup>
								{ ( [ 'subtle', 'medium', 'strong' ] as const ).map( ( value ) => (
									<Button
										key={ value }
										isPressed={ attributes.parallaxIntensity === value }
										onClick={ () => setAttributes( { parallaxIntensity: value } ) }
										variant="secondary"
									>
										{ value === 'subtle'
											? __( 'Subtle', 'skvn-marine-blocks' )
											: value === 'medium'
											? __( 'Medium', 'skvn-marine-blocks' )
											: __( 'Strong', 'skvn-marine-blocks' ) }
									</Button>
								) ) }
							</ButtonGroup>
						</BaseControl>
					) }
					{ attributes.enableParallax && (
						<ToggleControl
							checked={attributes.parallaxAdvanced}
							help={__(
								'Reveal manual depth controls. When on, these override the intensity preset.',
								'skvn-marine-blocks'
							)}
							label={__('Advanced', 'skvn-marine-blocks')}
							onChange={(parallaxAdvanced) =>
								setAttributes({ parallaxAdvanced })
							}
						/>
					) }
					{ attributes.enableParallax &&
						( ! attributes.parallaxAdvanced ||
							attributes.parallaxDepth !== 'scale' ) && (
						<RangeControl
							help={__(
								'Blurs a still copy of the image behind the one that moves, so the gap is not a flat color. 0 turns this off. The still image stays the same size. Has no effect in the editor.',
								'skvn-marine-blocks'
							)}
							label={__('Edge blur', 'skvn-marine-blocks')}
							max={48}
							min={0}
							onChange={(parallaxBlur) =>
								setAttributes({
									parallaxBlur: parallaxBlur ?? 0,
								})
							}
							step={1}
							value={attributes.parallaxBlur}
						/>
					) }
					{ attributes.enableParallax && attributes.parallaxAdvanced && (
						<>
							<SelectControl
								label={__('Depth mechanism', 'skvn-marine-blocks')}
								help={__(
									'Both moves and zooms the background. Translate only moves it and can show the slide fill at the edge. Scale only zooms.',
									'skvn-marine-blocks'
								)}
								onChange={(parallaxDepth) =>
									setAttributes({
										parallaxDepth:
											parallaxDepth as SliderAttributes['parallaxDepth'],
									})
								}
								options={[...SLIDER_PARALLAX_DEPTH_OPTIONS]}
								value={selectControlValue(
									attributes.parallaxDepth,
									SLIDER_PARALLAX_DEPTH_OPTIONS,
									'both'
								)}
							/>
							{ attributes.parallaxDepth !== 'scale' && (
								<>
									<SelectControl
										label={__('Direction', 'skvn-marine-blocks')}
										onChange={(parallaxDirection) =>
											setAttributes({
												parallaxDirection:
													parallaxDirection as SliderAttributes['parallaxDirection'],
											})
										}
										options={[...SLIDER_PARALLAX_DIRECTION_OPTIONS]}
										value={selectControlValue(
											attributes.parallaxDirection,
											SLIDER_PARALLAX_DIRECTION_OPTIONS,
											'horizontal'
										)}
									/>
									<RangeControl
										label={__('Translate', 'skvn-marine-blocks')}
										help={
											attributes.parallaxDepth === 'translate'
												? __(
														'How far the background travels, in percent. Translate only does not zoom. The slide fill can show along the edge while the slide changes.',
														'skvn-marine-blocks'
												  )
												: __(
														'How far the background travels, in percent. During the change the slider also zooms enough to keep the edge covered.',
														'skvn-marine-blocks'
												  )
										}
										max={80}
										min={0}
										onChange={(parallaxTranslate) =>
											setAttributes({
												parallaxTranslate:
													parallaxTranslate ?? 30,
											})
										}
										value={attributes.parallaxTranslate}
									/>
								</>
							) }
							{ attributes.parallaxDepth !== 'translate' && (
								<RangeControl
									label={__('Scale', 'skvn-marine-blocks')}
									help={
										attributes.parallaxDepth === 'both'
											? __(
													'Zoom while the slide changes. If this is lower than the translate needs to hide the edge, the slider raises it.',
													'skvn-marine-blocks'
											  )
											: __(
													'Zoom while the slide changes. The still image stays the same size.',
													'skvn-marine-blocks'
											  )
									}
									max={2}
									min={1}
									step={0.01}
									onChange={(parallaxScale) =>
										setAttributes({
											parallaxScale:
												parallaxScale ?? 1.12,
										})
									}
									value={attributes.parallaxScale}
								/>
							) }
						</>
					) }
				</PanelBody>
			</InspectorControls>
			<SliderEditorCanvas clientId={ clientId } attributes={ attributes } />
		</div>
	);
}

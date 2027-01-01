import { InspectorControls, useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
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
import { selectControlValue } from '../shared/select-value';

type CardGridSurfacePreset = '' | 'light' | 'dark';
type CardGridHoverPreset = 'none' | 'lift-border';

type CardGridAttributes = {
	columns: number;
	mobileColumns: number;
	gap: string;
	cardStyle: string;
	inset: string;
	contentAlign: string;
	equalHeights: boolean;
	surfacePreset?: CardGridSurfacePreset;
	hoverPreset?: CardGridHoverPreset;
	align?: 'wide' | 'full';
	tabletColumns: number;
	autoIndex: boolean;
	density: string;
};

type CardGridEditProps = {
	attributes: CardGridAttributes;
	setAttributes: (attributes: Partial<CardGridAttributes>) => void;
	clientId: string;
};

const TEMPLATE = [
	['marine-blocks/card'],
	['marine-blocks/card'],
	['marine-blocks/card'],
];

const GAP_OPTIONS = [
	{ label: __('Small', 'marine-blocks'), value: 'sm' },
	{ label: __('Medium', 'marine-blocks'), value: 'md' },
	{ label: __('Large', 'marine-blocks'), value: 'lg' },
];

const CARD_STYLE_OPTIONS = [
	{ label: __('Default', 'marine-blocks'), value: 'default' },
	{ label: __('Elevated', 'marine-blocks'), value: 'elevated' },
	{ label: __('Bordered', 'marine-blocks'), value: 'bordered' },
	{ label: __('Featured', 'marine-blocks'), value: 'featured' },
];

const INSET_OPTIONS = [
	{ label: __('None', 'marine-blocks'), value: 'none' },
	{ label: __('Small', 'marine-blocks'), value: 'sm' },
	{ label: __('Medium', 'marine-blocks'), value: 'md' },
	{ label: __('Large', 'marine-blocks'), value: 'lg' },
];

const ALIGN_OPTIONS = [
	{ label: __('Left', 'marine-blocks'), value: 'left' },
	{ label: __('Center', 'marine-blocks'), value: 'center' },
	{ label: __('Right', 'marine-blocks'), value: 'right' },
	{ label: __('Justify copy', 'marine-blocks'), value: 'justify' },
];

const SURFACE_PRESET_OPTIONS = [
	{ label: __('Default', 'marine-blocks'), value: '' },
	{ label: __('Light', 'marine-blocks'), value: 'light' },
	{ label: __('Dark', 'marine-blocks'), value: 'dark' },
];

const HOVER_PRESET_OPTIONS = [
	{ label: __('None', 'marine-blocks'), value: 'none' },
	{ label: __('Lift + border', 'marine-blocks'), value: 'lift-border' },
];

function normalizeSurfacePreset(
	value: CardGridAttributes['surfacePreset']
): CardGridSurfacePreset | undefined {
	return value === 'light' || value === 'dark' ? value : undefined;
}

function normalizeHoverPreset(
	value: CardGridAttributes['hoverPreset']
): CardGridHoverPreset {
	return value === 'lift-border' ? 'lift-border' : 'none';
}

function normalizeDensity(value: string): string {
	return value === 'compact' || value === 'comfortable' || value === 'spacious'
		? value
		: '';
}

const DENSITY_OPTIONS = [
	{ label: __('Default (legacy spacing)', 'marine-blocks'), value: '' },
	{ label: __('Compact', 'marine-blocks'), value: 'compact' },
	{ label: __('Comfortable', 'marine-blocks'), value: 'comfortable' },
	{ label: __('Spacious', 'marine-blocks'), value: 'spacious' },
];

function normalizeTabletColumns( value: number ) {
	const n = Number( value );
	if ( ! Number.isFinite( n ) ) {
		return 2;
	}
	const clamped = Math.min( 4, Math.max( 1, Math.round( n ) ) );
	return clamped;
}

function getCardGridClassName({
	columns,
	mobileColumns,
	gap,
	cardStyle,
	inset,
	contentAlign,
	equalHeights,
	surfacePreset,
	hoverPreset,
	tabletColumns,
	autoIndex,
	density,
}: CardGridAttributes) {
	const surface = normalizeSurfacePreset(surfacePreset);
	const hover = normalizeHoverPreset(hoverPreset);
	const tablet = normalizeTabletColumns(tabletColumns);
	const normalizedDensity = normalizeDensity(density);

	return [
		'skvn-card-grid',
		`skvn-card-grid--${columns || 3}`,
		// Tablet 2 is the historical default: suppress class to keep legacy markup unchanged.
		tablet && tablet !== 2 ? `skvn-card-grid--tablet-${tablet}` : '',
		`skvn-card-grid--mobile-${mobileColumns || 1}`,
		gap && gap !== 'md' ? `skvn-card-grid--gap-${gap}` : '',
		cardStyle && cardStyle !== 'default' ? `skvn-card-grid--card-style-${cardStyle}` : '',
		inset ? `skvn-card-grid--inset-${inset}` : '',
		contentAlign ? `skvn-card-grid--content-${contentAlign}` : '',
		equalHeights ? 'skvn-card-grid--equal-heights' : '',
		surface ? `skvn-card-grid--surface-${surface}` : '',
		hover === 'lift-border' ? 'skvn-card-grid--hover-lift-border' : '',
		autoIndex ? 'skvn-card-grid--auto-index' : '',
		// Class only when set: legacy grids without density keep current spacing.
		normalizedDensity ? `skvn-card-grid--density-${normalizedDensity}` : '',
	]
		.filter(Boolean)
		.join(' ');
}

export function Edit({ attributes, setAttributes, clientId }: CardGridEditProps) {
	const blockProps = useBlockProps({
		className: getCardGridClassName(attributes),
	});
	const innerBlocksProps = useInnerBlocksProps(blockProps, {
		allowedBlocks: ['marine-blocks/card', 'core/group'],
		template: TEMPLATE,
	});

	// Auto-index contract (docs/marine-blocks-card-grid-auto-index-contract-2026-12-31.md):
	// editorial-only and direct-child-only. Warn when saved content will be silently
	// skipped: non-editorial direct Cards, or Editorial Cards inside a core/group.
	const autoIndexWarning = useSelect(
		(select) => {
			if (!attributes.autoIndex) {
				return '';
			}
			const grid = select('core/block-editor').getBlock(clientId);
			const inner = grid?.innerBlocks ?? [];
			const hasDirectNonEditorial = inner.some(
				(child) =>
					child.name === 'core/group' ||
					(child.name === 'marine-blocks/card' &&
						(child.attributes as { variant?: string }).variant !== 'editorial')
			);
			if (!hasDirectNonEditorial) {
				return '';
			}
			const hasGroupedEditorial = inner.some(
				(child) =>
					child.name === 'core/group' &&
					(child.innerBlocks ?? []).some(
						(grouped) =>
							grouped.name === 'marine-blocks/card' &&
							(grouped.attributes as { variant?: string }).variant === 'editorial'
					)
			);
			return hasGroupedEditorial
				? __(
						'Some Editorial cards are inside a Group and will not be numbered. Move them directly into the Card Grid to include them in auto index.',
						'marine-blocks'
				  )
				: __(
						'Auto index numbers Editorial cards that are direct children of this grid. Non-editorial cards and cards inside a Group are skipped.',
						'marine-blocks'
				  );
		},
		[clientId, attributes.autoIndex]
	);

	const widthLabel =
		attributes.align === 'wide'
			? __('Wide', 'marine-blocks')
			: attributes.align === 'full'
			? __('Full', 'marine-blocks')
			: __('Normal', 'marine-blocks');
	const normalizedDensity = normalizeDensity(attributes.density);
	const normalizedDensityLabel = normalizedDensity
		? DENSITY_OPTIONS.find((option) => option.value === normalizedDensity)
				?.label ?? ''
		: '';

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Layout', 'marine-blocks')}>
					<BaseControl
						help={__(
							'Width is set in the block toolbar (Normal / Wide / Full). Columns below set how many cards appear per row.',
							'marine-blocks'
						)}
						label={__('Summary', 'marine-blocks')}
					>
						<p>
							{widthLabel} · {__('Desktop', 'marine-blocks')}{' '}
							{attributes.columns || 3} · {__('Mobile', 'marine-blocks')}{' '}
							{attributes.mobileColumns || 1}
							{normalizedDensityLabel
								? ` · ${normalizedDensityLabel}`
								: ''}
						</p>
					</BaseControl>
					<SelectControl
						help={__(
							'Card padding and internal rhythm. Grid gap stays separate.',
							'marine-blocks'
						)}
						label={__('Density', 'marine-blocks')}
						onChange={(density) =>
							setAttributes({ density: normalizeDensity(density) })
						}
						options={DENSITY_OPTIONS}
						value={normalizeDensity(attributes.density)}
					/>
					<RangeControl
						label={__('Desktop columns', 'marine-blocks')}
						max={5}
						min={2}
						onChange={(columns) => setAttributes({ columns: columns || 3 })}
						value={attributes.columns}
					/>
					<RangeControl
						label={__('Tablet columns', 'marine-blocks')}
						max={4}
						min={1}
						onChange={(tabletColumns) =>
							setAttributes({ tabletColumns: normalizeTabletColumns(tabletColumns ?? 2) })
						}
						value={normalizeTabletColumns(attributes.tabletColumns)}
					/>
					<RangeControl
						label={__('Mobile columns', 'marine-blocks')}
						max={2}
						min={1}
						onChange={(mobileColumns) => setAttributes({ mobileColumns: mobileColumns || 1 })}
						value={attributes.mobileColumns}
					/>
					<SelectControl
						label={__('Gap', 'marine-blocks')}
						onChange={(gap) => setAttributes({ gap })}
						options={GAP_OPTIONS}
						value={selectControlValue(attributes.gap, GAP_OPTIONS, 'md')}
					/>
					<SelectControl
						disabled={Boolean(normalizedDensity)}
						help={
							normalizedDensity
								? __(
										'Density overrides padding. Remove Density to use Inset.',
										'marine-blocks'
								  )
								: undefined
						}
						label={__('Inset', 'marine-blocks')}
						onChange={(inset) => setAttributes({ inset })}
						options={INSET_OPTIONS}
						value={selectControlValue(attributes.inset, INSET_OPTIONS, 'md')}
					/>
					<ToggleControl
						checked={attributes.equalHeights}
						label={__('Equal height cards', 'marine-blocks')}
						onChange={(equalHeights) => setAttributes({ equalHeights })}
					/>
					<ToggleControl
						checked={Boolean(attributes.autoIndex)}
						help={__(
							'Shows CSS-counter indexes on Editorial cards only. Derived from DOM position (no stored numbers).',
							'marine-blocks'
						)}
						label={__('Auto index (editorial cards)', 'marine-blocks')}
						onChange={(autoIndex) => setAttributes({ autoIndex })}
					/>
					{autoIndexWarning && (
						<Notice isDismissible={false} status="warning">
							{autoIndexWarning}
						</Notice>
					)}
				</PanelBody>
			</InspectorControls>
			<InspectorControls group="styles">
				<PanelBody title={__('Style', 'marine-blocks')}>
					<SelectControl
						label={__('Card style', 'marine-blocks')}
						onChange={(cardStyle) => setAttributes({ cardStyle })}
						options={CARD_STYLE_OPTIONS}
						value={selectControlValue(attributes.cardStyle, CARD_STYLE_OPTIONS, 'default')}
					/>
					<SelectControl
						label={__('Content alignment', 'marine-blocks')}
						onChange={(contentAlign) => setAttributes({ contentAlign })}
						options={ALIGN_OPTIONS}
						value={selectControlValue(attributes.contentAlign, ALIGN_OPTIONS, 'left')}
					/>
					<BaseControl
						help={__(
							'Surface preset only applies when selected. Light is for light sections; Dark is for dark sections.',
							'marine-blocks'
						)}
						label={__('Surface', 'marine-blocks')}
					>
						<ButtonGroup>
							{SURFACE_PRESET_OPTIONS.map((option) => {
								const isSelected =
									option.value === ''
										? attributes.surfacePreset === '' || attributes.surfacePreset === undefined
										: normalizeSurfacePreset(attributes.surfacePreset) === option.value;

								return (
									<Button
										key={option.value || 'default'}
										isPressed={isSelected}
										onClick={() =>
											setAttributes({
												surfacePreset:
													option.value === ''
														? undefined
														: (option.value as CardGridAttributes['surfacePreset']),
											})
										}
										variant="secondary"
									>
										{option.label}
									</Button>
								);
							})}
						</ButtonGroup>
					</BaseControl>
					<BaseControl
						help={__(
							'Lift + border uses pointer hover only and respects reduced motion.',
							'marine-blocks'
						)}
						label={__('Hover', 'marine-blocks')}
					>
						<ButtonGroup>
							{HOVER_PRESET_OPTIONS.map((option) => (
								<Button
									key={option.value}
									isPressed={
										normalizeHoverPreset(attributes.hoverPreset) === option.value
									}
									onClick={() =>
										setAttributes({
											hoverPreset: option.value as CardGridAttributes['hoverPreset'],
										})
									}
									variant="secondary"
								>
									{option.label}
								</Button>
							))}
						</ButtonGroup>
					</BaseControl>
				</PanelBody>
			</InspectorControls>
			<div {...innerBlocksProps} />
		</>
	);
}

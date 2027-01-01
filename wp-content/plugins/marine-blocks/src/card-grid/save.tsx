import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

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

type CardGridSaveProps = {
	attributes: CardGridAttributes;
};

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

export function save({ attributes }: CardGridSaveProps) {
	const blockProps = useBlockProps.save({
		className: getCardGridClassName(attributes),
	});

	return (
		<div {...blockProps}>
			<InnerBlocks.Content />
		</div>
	);
}

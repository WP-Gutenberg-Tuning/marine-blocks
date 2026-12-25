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
}: CardGridAttributes) {
	const surface = normalizeSurfacePreset(surfacePreset);
	const hover = normalizeHoverPreset(hoverPreset);

	return [
		'skvn-card-grid',
		`skvn-card-grid--${columns || 3}`,
		`skvn-card-grid--mobile-${mobileColumns || 1}`,
		gap && gap !== 'md' ? `skvn-card-grid--gap-${gap}` : '',
		cardStyle && cardStyle !== 'default' ? `skvn-card-grid--card-style-${cardStyle}` : '',
		inset ? `skvn-card-grid--inset-${inset}` : '',
		contentAlign ? `skvn-card-grid--content-${contentAlign}` : '',
		equalHeights ? 'skvn-card-grid--equal-heights' : '',
		surface ? `skvn-card-grid--surface-${surface}` : '',
		hover === 'lift-border' ? 'skvn-card-grid--hover-lift-border' : '',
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

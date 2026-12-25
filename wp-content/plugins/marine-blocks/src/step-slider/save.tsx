import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

/**
 * Class token for the parent text column. Only "contained" is recognized.
 * Missing or any other value stays full screen and adds no class.
 */
export function stepSliderTextColumnClass( textColumn: unknown ): string {
	return textColumn === 'contained' ? 'is-text-contained' : '';
}

export function save( {
	attributes,
}: {
	attributes?: { textColumn?: string };
} ) {
	const textColumnClass = stepSliderTextColumnClass( attributes?.textColumn );
	const blockProps = useBlockProps.save( {
		className: textColumnClass
			? `skvn-step-slider ${ textColumnClass }`
			: 'skvn-step-slider',
	} );

	return (
		<div { ...blockProps }>
			<InnerBlocks.Content />
		</div>
	);
}

import { InnerBlocks, InspectorControls, RichText, useBlockProps } from '@wordpress/block-editor';
import { PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { selectControlValue } from '../shared/select-value';

type AccordionAttributes = {
	heading: string;
	tone: string;
	spacing: string;
	width: string;
	ariaLabel: string;
};

type AccordionEditProps = {
	attributes: AccordionAttributes;
	setAttributes: (attributes: Partial<AccordionAttributes>) => void;
};

const TONE_OPTIONS = [
	{ label: __('Default', 'marine-blocks'), value: 'default' },
	{ label: __('Fresh', 'marine-blocks'), value: 'fresh' },
	{ label: __('Trust', 'marine-blocks'), value: 'trust' },
	{ label: __('Navy', 'marine-blocks'), value: 'navy' },
];

const SPACING_OPTIONS = [
	{ label: __('Small', 'marine-blocks'), value: 'sm' },
	{ label: __('Medium', 'marine-blocks'), value: 'md' },
	{ label: __('Large', 'marine-blocks'), value: 'lg' },
];

const WIDTH_OPTIONS = [
	{ label: __('Content', 'marine-blocks'), value: 'content' },
	{ label: __('Wide', 'marine-blocks'), value: 'wide' },
	{ label: __('Full', 'marine-blocks'), value: 'full' },
];

function getAccordionClassName({ tone, spacing, width }: AccordionAttributes) {
	return [
		'skvn-accordion',
		tone && tone !== 'default' ? `skvn-accordion--tone-${tone}` : '',
		spacing && spacing !== 'md' ? `skvn-accordion--spacing-${spacing}` : '',
		width && width !== 'content' ? `skvn-accordion--width-${width}` : '',
	]
		.filter(Boolean)
		.join(' ');
}

export function Edit({ attributes, setAttributes }: AccordionEditProps) {
	const blockProps = useBlockProps({
		'aria-label': attributes.ariaLabel || undefined,
		className: getAccordionClassName(attributes),
	});

	return (
		<div {...blockProps}>
			<InspectorControls>
				<PanelBody title={__('Content', 'marine-blocks')}>
					<TextControl
						label={__('Heading', 'marine-blocks')}
						value={attributes.heading}
						onChange={(heading) => setAttributes({ heading })}
					/>
				</PanelBody>
				<PanelBody title={__('Style', 'marine-blocks')}>
					<SelectControl
						label={__('Tone', 'marine-blocks')}
						value={selectControlValue(attributes.tone, TONE_OPTIONS, 'default')}
						options={TONE_OPTIONS}
						onChange={(tone) => setAttributes({ tone })}
					/>
				</PanelBody>
				<PanelBody title={__('Layout', 'marine-blocks')}>
					<SelectControl
						label={__('Spacing', 'marine-blocks')}
						value={selectControlValue(attributes.spacing, SPACING_OPTIONS, 'md')}
						options={SPACING_OPTIONS}
						onChange={(spacing) => setAttributes({ spacing })}
					/>
					<SelectControl
						label={__('Width', 'marine-blocks')}
						value={selectControlValue(attributes.width, WIDTH_OPTIONS, 'content')}
						options={WIDTH_OPTIONS}
						onChange={(width) => setAttributes({ width })}
					/>
				</PanelBody>
				<PanelBody title={__('Advanced', 'marine-blocks')} initialOpen={false}>
					<TextControl
						help={__('Optional accessible label for this accordion group.', 'marine-blocks')}
						label={__('ARIA label', 'marine-blocks')}
						value={attributes.ariaLabel}
						onChange={(ariaLabel) => setAttributes({ ariaLabel })}
					/>
				</PanelBody>
			</InspectorControls>
			<RichText
				allowedFormats={[]}
				className="skvn-accordion__heading"
				onChange={(heading) => setAttributes({ heading })}
				placeholder={__('Accordion heading', 'marine-blocks')}
				tagName="h3"
				value={attributes.heading}
			/>
			<div className="skvn-accordion__panel">
				<InnerBlocks />
			</div>
		</div>
	);
}

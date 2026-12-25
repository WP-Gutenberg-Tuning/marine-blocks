import { Button, SelectControl, ToggleControl } from '@wordpress/components';
import { PluginDocumentSettingPanel } from '../shared/plugin-document-setting-panel';
import { useSelect } from '@wordpress/data';
import { useEntityProp } from '@wordpress/core-data';
import { registerPlugin } from '@wordpress/plugins';
import { __ } from '@wordpress/i18n';

type ProductDesignMeta = Record< string, string | boolean > & { override?: boolean };

const defaults: ProductDesignMeta = {
	columns: 'gallery-left',
	ratio: '1-1',
	width: 'wide',
	showGallery: true,
	showPrice: true,
	showExcerpt: true,
	showMeta: true,
	showTabs: true,
	showTrust: true,
	showContact: true,
	showQuote: true,
	titleScale: 'current',
	summaryGap: 'current',
	specs: 'default',
	ctaStyle: 'current',
};

function ProductDesignPanel() {
	const postType = useSelect( ( select ) => select( 'core/editor' ).getCurrentPostType(), [] );

	if ( postType !== 'product' ) {
		return null;
	}

	return <ProductDesignPanelFields />;
}

function ProductDesignPanelFields() {
	const [ meta, setMeta ] = useEntityProp( 'postType', 'product', 'meta' ) as [ Record< string, unknown >, ( value: Record< string, unknown > ) => void ];

	const stored = ( meta?._skvn_product_design && typeof meta._skvn_product_design === 'object'
		? meta._skvn_product_design
		: { override: false } ) as ProductDesignMeta;

	const overrideOn = stored.override === true;
	const values = overrideOn ? { ...defaults, ...stored } : defaults;

	const setDesign = ( patch: Partial< ProductDesignMeta > ) => {
		const next = overrideOn
			? { ...stored, ...patch, override: true }
			: { override: true, ...defaults, ...patch };
		setMeta( { ...meta, _skvn_product_design: next } );
	};

	const setOverride = ( enabled: boolean ) => {
		if ( enabled ) {
			setMeta( { ...meta, _skvn_product_design: { override: true, ...defaults, ...stored } } );
		} else {
			setMeta( { ...meta, _skvn_product_design: { override: false } } );
		}
	};

	const disabled = ! overrideOn;

	return (
		<PluginDocumentSettingPanel name="skvn-product-design" title={ __( 'Product page', 'marine-blocks' ) }>
			<ToggleControl
				label={ __( 'Override this product', 'marine-blocks' ) }
				checked={ overrideOn }
				onChange={ setOverride }
			/>
			{ ! overrideOn && <p>{ __( 'Using the site default.', 'marine-blocks' ) }</p> }
			<Button variant="secondary" disabled={ ! overrideOn } onClick={ () => setMeta( { ...meta, _skvn_product_design: { override: false } } ) }>
				{ __( 'Use site default', 'marine-blocks' ) }
			</Button>
			<SelectControl
				label={ __( 'Columns', 'marine-blocks' ) }
				value={ String( values.columns ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Gallery left', 'marine-blocks' ), value: 'gallery-left' },
					{ label: __( 'Gallery right', 'marine-blocks' ), value: 'gallery-right' },
					{ label: __( 'Stacked', 'marine-blocks' ), value: 'stacked' },
				] }
				onChange={ ( columns ) => setDesign( { columns } ) }
			/>
			<SelectControl
				label={ __( 'Column ratio', 'marine-blocks' ) }
				help={ __( 'Ignored when columns are stacked.', 'marine-blocks' ) }
				value={ String( values.ratio ) }
				disabled={ disabled }
				options={ [
					{ label: '1:1', value: '1-1' },
					{ label: '3:2', value: '3-2' },
					{ label: '2:3', value: '2-3' },
				] }
				onChange={ ( ratio ) => setDesign( { ratio } ) }
			/>
			<SelectControl
				label={ __( 'Width', 'marine-blocks' ) }
				value={ String( values.width ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Wide', 'marine-blocks' ), value: 'wide' },
					{ label: __( 'Content', 'marine-blocks' ), value: 'content' },
				] }
				onChange={ ( width ) => setDesign( { width } ) }
			/>
			<ToggleControl label={ __( 'Show gallery', 'marine-blocks' ) } checked={ !! values.showGallery } disabled={ disabled } onChange={ ( showGallery ) => setDesign( { showGallery } ) } />
			<ToggleControl label={ __( 'Show price', 'marine-blocks' ) } checked={ !! values.showPrice } disabled={ disabled } onChange={ ( showPrice ) => setDesign( { showPrice } ) } />
			<ToggleControl label={ __( 'Show excerpt', 'marine-blocks' ) } checked={ !! values.showExcerpt } disabled={ disabled } onChange={ ( showExcerpt ) => setDesign( { showExcerpt } ) } />
			<ToggleControl label={ __( 'Show product meta', 'marine-blocks' ) } checked={ !! values.showMeta } disabled={ disabled } onChange={ ( showMeta ) => setDesign( { showMeta } ) } />
			<ToggleControl label={ __( 'Show tabs', 'marine-blocks' ) } checked={ !! values.showTabs } disabled={ disabled } onChange={ ( showTabs ) => setDesign( { showTabs } ) } />
			<ToggleControl label={ __( 'Show trust signals', 'marine-blocks' ) } checked={ !! values.showTrust } disabled={ disabled } onChange={ ( showTrust ) => setDesign( { showTrust } ) } />
			<ToggleControl label={ __( 'Show contact link', 'marine-blocks' ) } checked={ !! values.showContact } disabled={ disabled } onChange={ ( showContact ) => setDesign( { showContact } ) } />
			<ToggleControl label={ __( 'Show quote button', 'marine-blocks' ) } checked={ !! values.showQuote } disabled={ disabled } onChange={ ( showQuote ) => setDesign( { showQuote } ) } />
			<SelectControl
				label={ __( 'Title size', 'marine-blocks' ) }
				value={ String( values.titleScale ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Current', 'marine-blocks' ), value: 'current' },
					{ label: __( 'Heading 2', 'marine-blocks' ), value: 'h2' },
					{ label: __( 'Heading 3', 'marine-blocks' ), value: 'h3' },
					{ label: __( 'Heading 4', 'marine-blocks' ), value: 'h4' },
				] }
				onChange={ ( titleScale ) => setDesign( { titleScale } ) }
			/>
			<SelectControl
				label={ __( 'Column gap', 'marine-blocks' ) }
				value={ String( values.summaryGap ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Current', 'marine-blocks' ), value: 'current' },
					{ label: __( 'Tight', 'marine-blocks' ), value: 'tight' },
					{ label: __( 'Loose', 'marine-blocks' ), value: 'loose' },
				] }
				onChange={ ( summaryGap ) => setDesign( { summaryGap } ) }
			/>
			<SelectControl
				label={ __( 'Specifications', 'marine-blocks' ) }
				value={ String( values.specs ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Default', 'marine-blocks' ), value: 'default' },
					{ label: __( 'Compact', 'marine-blocks' ), value: 'compact' },
				] }
				onChange={ ( specs ) => setDesign( { specs } ) }
			/>
			<SelectControl
				label={ __( 'Quote button style', 'marine-blocks' ) }
				value={ String( values.ctaStyle ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Current', 'marine-blocks' ), value: 'current' },
					{ label: __( 'Primary', 'marine-blocks' ), value: 'primary' },
				] }
				onChange={ ( ctaStyle ) => setDesign( { ctaStyle } ) }
			/>
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'skvn-marine-product-design', {
	render: ProductDesignPanel,
	icon: null,
} );

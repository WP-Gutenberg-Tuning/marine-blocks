import { registerBlockVariation } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

export function registerProductCollectionVariations() {
	registerBlockVariation( 'marine-blocks/product-collection', {
		name: 'skvn-product-grid',
		title: __( 'Product Grid', 'marine-blocks' ),
		description: __( 'Dynamic grid of WooCommerce products.', 'marine-blocks' ),
		category: 'marine-collection',
		isDefault: true,
		attributes: {
			layout: 'grid',
			responsivePreset: '3-2-1',
		},
		isActive: [ 'layout' ],
		scope: [ 'inserter' ],
	} );

	registerBlockVariation( 'marine-blocks/product-collection', {
		name: 'skvn-product-carousel',
		title: __( 'Product Carousel', 'marine-blocks' ),
		description: __( 'Dynamic carousel of WooCommerce products.', 'marine-blocks' ),
		category: 'marine-collection',
		attributes: {
			layout: 'carousel',
			responsivePreset: '4-2-1',
			contentWidth: 'wide',
			mediaLayout: 'flush',
		},
		isActive: [ 'layout' ],
		scope: [ 'inserter' ],
	} );
}

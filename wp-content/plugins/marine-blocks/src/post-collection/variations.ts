import { registerBlockVariation } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

export function registerPostCollectionVariations() {
	registerBlockVariation( 'marine-blocks/post-collection', {
		name: 'skvn-post-grid',
		title: __( 'Post Grid', 'marine-blocks' ),
		description: __( 'Dynamic grid of live posts.', 'marine-blocks' ),
		category: 'marine-collection',
		isDefault: true,
		attributes: {
			layout: 'grid',
			responsivePreset: '3-2-1',
		},
		isActive: [ 'layout' ],
		scope: [ 'inserter' ],
	} );

	registerBlockVariation( 'marine-blocks/post-collection', {
		name: 'skvn-post-carousel',
		title: __( 'Post Carousel', 'marine-blocks' ),
		description: __( 'Dynamic carousel of live posts.', 'marine-blocks' ),
		category: 'marine-collection',
		attributes: {
			layout: 'carousel',
			responsivePreset: '3-2-1',
			contentWidth: 'wide',
		},
		isActive: [ 'layout' ],
		scope: [ 'inserter' ],
	} );
}

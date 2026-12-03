( function ( wp ) {
	var addFilter = wp.hooks.addFilter;
	var createHigherOrderComponent = wp.compose.createHigherOrderComponent;
	var createElement = wp.element.createElement;
	var useSelect = wp.data.useSelect;

	function cssLength( value ) {
		return typeof value === 'string' && /^(?:0|[0-9]*\.?[0-9]+)(?:px|em|rem|%|vw|vh)$/.test( value.trim() );
	}

	var withGroupWideSize = createHigherOrderComponent( function ( BlockListBlock ) {
		return function ( props ) {
			var wideSize = useSelect( function ( select ) {
				var block = select( 'core/block-editor' ).getBlock( props.clientId );

				if ( ! block || 'core/group' !== block.name || ! block.attributes.layout ) {
					return '';
				}

				return cssLength( block.attributes.layout.wideSize ) ? block.attributes.layout.wideSize.trim() : '';
			}, [ props.clientId ] );

			if ( ! wideSize ) {
				return createElement( BlockListBlock, props );
			}

			var wrapperProps = Object.assign( {}, props.wrapperProps, {
				style: Object.assign( {}, props.wrapperProps && props.wrapperProps.style, {
					'--wp--style--global--wide-size': wideSize,
				} ),
			} );

			return createElement( BlockListBlock, Object.assign( {}, props, { wrapperProps: wrapperProps } ) );
		};
	}, 'withSkvnGroupWideSize' );

	addFilter( 'editor.BlockListBlock', 'skvn-marine/group-wide-size', withGroupWideSize );
} )( window.wp );

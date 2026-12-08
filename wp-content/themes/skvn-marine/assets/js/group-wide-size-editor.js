( function ( wp ) {
	var addFilter = wp.hooks.addFilter;
	var createHigherOrderComponent = wp.compose.createHigherOrderComponent;
	var createElement = wp.element.createElement;
	var useSelect = wp.data.useSelect;

	function cssLength( value ) {
		return typeof value === 'string' && /^(?:0|[0-9]*\.?[0-9]+)(?:px|em|rem|%|vw|vh)$/.test( value.trim() );
	}

	var globalWideSize = ( window.skvnGroupWideSize && cssLength( window.skvnGroupWideSize.globalWideSize ) )
		? window.skvnGroupWideSize.globalWideSize.trim()
		: '';

	function customWideSize( layout ) {
		if ( ! layout ) {
			return '';
		}

		if ( cssLength( layout.wideSize ) ) {
			return layout.wideSize.trim();
		}

		if ( cssLength( layout.contentSize ) ) {
			return layout.contentSize.trim();
		}

		return '';
	}

	var withGroupWideSize = createHigherOrderComponent( function ( BlockListBlock ) {
		return function ( props ) {
			var wideSize = useSelect( function ( select ) {
				var block = select( 'core/block-editor' ).getBlock( props.clientId );

				if ( ! block || 'core/group' !== block.name ) {
					return '';
				}

				var layout = block.attributes.layout || null;
				var custom = customWideSize( layout );

				if ( custom ) {
					return custom;
				}

				if ( layout && 'constrained' === layout.type && globalWideSize ) {
					return globalWideSize;
				}

				return '';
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

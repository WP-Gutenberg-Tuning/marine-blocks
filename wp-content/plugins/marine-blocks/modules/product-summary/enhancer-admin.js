( function () {
	if ( ! window.wp || ! wp.element || ! wp.components ) {
		return;
	}

	var el = wp.element.createElement;
	var useState = wp.element.useState;
	var TabPanel = wp.components.TabPanel;
	var SelectControl = wp.components.SelectControl;
	var CheckboxControl = wp.components.CheckboxControl;
	var TextControl = wp.components.TextControl;

	function labelFor( pattern, index ) {
		return String( pattern || '' ).replace( '%d', String( index + 1 ) );
	}

	function tabTitle( icon, label ) {
		return el( 'span', { className: 'marine-blocks-enhancer__tab-label' },
			el( 'span', { className: 'dashicons ' + icon, 'aria-hidden': 'true' } ),
			el( 'span', null, label )
		);
	}

	function Enhancer( props ) {
		var data = props.data;
		var bgState = useState( data.bg || '' );
		var textState = useState( data.text || '' );
		var customState = useState( !! data.custom );
		var badgeState = useState( Array.isArray( data.badges ) ? data.badges : [] );
		var bg = bgState[ 0 ];
		var setBg = bgState[ 1 ];
		var text = textState[ 0 ];
		var setText = textState[ 1 ];
		var custom = customState[ 0 ];
		var setCustom = customState[ 1 ];
		var badges = badgeState[ 0 ];
		var setBadges = badgeState[ 1 ];

		function setBadge( index, key, value ) {
			setBadges( badges.map( function ( row, rowIndex ) {
				if ( rowIndex !== index ) {
					return row;
				}
				var next = { icon: row.icon || '', text: row.text || '' };
				next[ key ] = value;
				return next;
			} ) );
		}

		var hidden = [
			el( 'input', { key: 'present', type: 'hidden', name: 'marine_blocks_product_summary_present', value: '1' } ),
			el( 'input', { key: 'bg', type: 'hidden', name: 'marine_blocks_product_summary_bg', value: bg } ),
			el( 'input', { key: 'text', type: 'hidden', name: 'marine_blocks_product_summary_text', value: text } ),
		];

		var badgeFields = null;
		if ( custom ) {
			hidden.push( el( 'input', { key: 'custom', type: 'hidden', name: 'marine_blocks_product_summary_custom', value: '1' } ) );
			badgeFields = badges.map( function ( row, index ) {
				hidden.push( el( 'input', { key: 'icon-' + index, type: 'hidden', name: 'marine_blocks_product_summary_badges[' + index + '][icon]', value: row.icon || '' } ) );
				hidden.push( el( 'input', { key: 'label-' + index, type: 'hidden', name: 'marine_blocks_product_summary_badges[' + index + '][text]', value: row.text || '' } ) );
				return el( 'div', { className: 'marine-blocks-enhancer__badge', key: 'badge-' + index },
					el( TextControl, {
						label: labelFor( data.labels.icon, index ),
						value: row.icon || '',
						onChange: function ( value ) { setBadge( index, 'icon', value ); },
					} ),
					el( TextControl, {
						label: labelFor( data.labels.label, index ),
						value: row.text || '',
						onChange: function ( value ) { setBadge( index, 'text', value ); },
					} )
				);
			} );
			badgeFields.push( el( 'p', { className: 'description', key: 'max' }, data.labels.max ) );
		}

		return el( 'div', { className: 'marine-blocks-enhancer' },
			el( TabPanel, {
				className: 'marine-blocks-enhancer__tabs',
				tabs: [
					{ name: 'layout', className: 'marine-blocks-enhancer__tab', title: tabTitle( 'dashicons-layout', data.labels.layout ) },
					{ name: 'visibility', className: 'marine-blocks-enhancer__tab', title: tabTitle( 'dashicons-visibility', data.labels.visibility ) },
					{ name: 'trust', className: 'marine-blocks-enhancer__tab', title: tabTitle( 'dashicons-shield', data.labels.trust ) },
					{ name: 'related', className: 'marine-blocks-enhancer__tab', title: tabTitle( 'dashicons-grid-view', data.labels.related ) },
				],
			}, function ( tab ) {
				if ( ! tab || tab.name !== 'trust' ) {
					return el( 'div', { className: 'marine-blocks-enhancer__panel' },
						el( 'p', { className: 'marine-blocks-enhancer__under-dev' }, data.labels.underDev )
					);
				}
				return el( 'div', { className: 'marine-blocks-enhancer__panel' },
					el( 'p', { className: 'marine-blocks-enhancer__hint' }, data.labels.hint ),
					el( SelectControl, { label: data.labels.bg, value: bg, options: data.options, onChange: setBg, labelPosition: 'side' } ),
					el( SelectControl, { label: data.labels.text, value: text, options: data.options, onChange: setText, labelPosition: 'side' } ),
					el( CheckboxControl, { label: data.labels.custom, checked: custom, onChange: setCustom } ),
					badgeFields
				);
			} ),
			hidden
		);
	}

	function boot() {
		var node = document.getElementById( 'marine-blocks-enhancer' );
		var raw = document.getElementById( 'marine-blocks-enhancer-data' );
		if ( ! node || ! raw ) {
			return;
		}
		var data;
		try {
			data = JSON.parse( raw.textContent || '{}' );
		} catch ( error ) {
			return;
		}
		var app = el( Enhancer, { data: data } );
		if ( typeof wp.element.createRoot === 'function' ) {
			wp.element.createRoot( node ).render( app );
		} else {
			wp.element.render( app, node );
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
}() );

( function ( wp ) {
	var __ = wp.i18n.__;
	var createElement = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var registerPlugin = wp.plugins.registerPlugin;
	var PluginDocumentSettingPanel =
		( wp.editor && wp.editor.PluginDocumentSettingPanel ) ||
		( wp.editPost && wp.editPost.PluginDocumentSettingPanel );
	var Notice = wp.components.Notice;
	var SelectControl = wp.components.SelectControl;
	var ToggleControl = wp.components.ToggleControl;
	var useSelect = wp.data.useSelect;
	var useDispatch = wp.data.useDispatch;

	var PRESET_KEY = '_skvn_page_display_preset';

	var CONTROLS = [
		{
			key: '_skvn_hide_header',
			label: __( 'Hide site header', 'wave-tuning' ),
			help: __( 'Hide the site header on this page.', 'wave-tuning' ),
		},
		{
			key: '_skvn_hide_footer',
			label: __( 'Hide site footer', 'wave-tuning' ),
			help: __( 'Hide the site footer on this page.', 'wave-tuning' ),
		},
		{
			key: '_skvn_hide_title',
			label: __( 'Hide page title', 'wave-tuning' ),
			help: __( 'Hide the page title on this page.', 'wave-tuning' ),
		},
		{
			key: '_skvn_full_width_canvas',
			label: __( 'Full width canvas', 'wave-tuning' ),
			help: __( 'Remove the default content container and sidebar for full-bleed page content.', 'wave-tuning' ),
		},
	];

	var PRESET_OPTIONS = [
		{
			label: __( 'Default page', 'wave-tuning' ),
			value: 'default',
		},
		{
			label: __( 'SKVN Landing Canvas', 'wave-tuning' ),
			value: 'skvn_landing_canvas',
		},
		{
			label: __( 'SKVN Request Quote Page', 'wave-tuning' ),
			value: 'skvn_request_quote_page',
		},
		{
			label: __( 'Custom settings', 'wave-tuning' ),
			value: 'custom',
		},
	];

	function inferPreset( meta ) {
		var hideHeader = !! meta._skvn_hide_header;
		var hideFooter = !! meta._skvn_hide_footer;
		var hideTitle = !! meta._skvn_hide_title;
		var fullWidthCanvas = !! meta._skvn_full_width_canvas;

		if ( ! hideHeader && ! hideFooter && ! hideTitle && ! fullWidthCanvas ) {
			return 'default';
		}

		if ( ! hideHeader && ! hideFooter && hideTitle && fullWidthCanvas ) {
			return 'skvn_landing_canvas';
		}

		return 'custom';
	}

	function applyPreset( meta, preset ) {
		var nextMeta = Object.assign( {}, meta );
		nextMeta[ PRESET_KEY ] = preset;

		if ( preset === 'default' ) {
			CONTROLS.forEach( function ( control ) {
				nextMeta[ control.key ] = false;
			} );
		}

		if ( preset === 'skvn_landing_canvas' || preset === 'skvn_request_quote_page' ) {
			nextMeta._skvn_hide_header = false;
			nextMeta._skvn_hide_footer = false;
			nextMeta._skvn_hide_title = true;
			nextMeta._skvn_full_width_canvas = true;
		}

		return nextMeta;
	}

	function PageDisplayControls() {
		var postType = useSelect( function ( select ) {
			return select( 'core/editor' ).getCurrentPostType();
		}, [] );

		var meta = useSelect( function ( select ) {
			return select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {};
		}, [] );

		var editPost = useDispatch( 'core/editor' ).editPost;
		var preset = meta[ PRESET_KEY ] || inferPreset( meta );

		if ( postType !== 'page' ) {
			return null;
		}

		return createElement(
			PluginDocumentSettingPanel,
			{
				name: 'skvn-page-display',
				title: __( 'SKVN Page Display', 'wave-tuning' ),
				className: 'skvn-page-display-panel',
			},
			createElement(
				Fragment,
				null,
				createElement( SelectControl, {
					className: 'skvn-page-display-preset',
					label: __( 'Page preset', 'wave-tuning' ),
					help: __( 'Apply the page setup in one step. SKVN Request Quote Page prepares the quote surface without requiring raw CSS classes.', 'wave-tuning' ),
					value: preset,
					options: PRESET_OPTIONS,
					onChange: function ( value ) {
						editPost( { meta: applyPreset( meta, value ) } );
					},
				} ),
				!! meta._skvn_hide_title &&
					createElement(
						Notice,
						{
							className: 'skvn-page-display-title-note',
							isDismissible: false,
							status: 'info',
						},
						__( 'Page title remains editable here and is hidden on the frontend.', 'wave-tuning' )
					),
				CONTROLS.map( function ( control ) {
					return createElement( ToggleControl, {
						key: control.key,
						className: 'skvn-page-display-control',
						label: control.label,
						help: control.help,
						checked: !! meta[ control.key ],
						onChange: function ( value ) {
							var nextMeta = Object.assign( {}, meta );
							nextMeta[ control.key ] = !! value;
							nextMeta[ PRESET_KEY ] = inferPreset( nextMeta );
							editPost( { meta: nextMeta } );
						},
					} );
				} )
			)
		);
	}

	if ( PluginDocumentSettingPanel ) {
		registerPlugin( 'skvn-page-display-controls', {
			render: PageDisplayControls,
		} );
	}
} )( window.wp );

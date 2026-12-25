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
	var FEATURED_KEY = '_skvn_featured_image_display';
	var HERO_SHOW_TITLE_KEY = '_skvn_hero_show_title';

	var FEATURED_OPTIONS = [
		{ label: __( 'Default', 'skvn-marine' ), value: 'default' },
		{ label: __( 'Hidden', 'skvn-marine' ), value: 'hidden' },
		{ label: __( 'Full-width hero', 'skvn-marine' ), value: 'full_width_hero' },
	];

	var HERO_SELECTS = [
		{
			key: '_skvn_hero_position',
			label: __( 'Hero position', 'skvn-marine' ),
			options: [
				{ label: __( 'Below header', 'skvn-marine' ), value: 'below_header' },
				{ label: __( 'Under transparent header', 'skvn-marine' ), value: 'under_transparent_header' },
			],
		},
		{
			key: '_skvn_hero_height',
			label: __( 'Hero height', 'skvn-marine' ),
			options: [
				{ label: __( 'Small', 'skvn-marine' ), value: 'small' },
				{ label: __( 'Medium', 'skvn-marine' ), value: 'medium' },
				{ label: __( 'Large', 'skvn-marine' ), value: 'large' },
			],
		},
		{
			key: '_skvn_hero_focal_point',
			label: __( 'Focal point', 'skvn-marine' ),
			options: [
				{ label: __( 'Left', 'skvn-marine' ), value: 'left' },
				{ label: __( 'Center', 'skvn-marine' ), value: 'center' },
				{ label: __( 'Right', 'skvn-marine' ), value: 'right' },
			],
		},
		{
			key: '_skvn_hero_overlay',
			label: __( 'Overlay', 'skvn-marine' ),
			options: [
				{ label: __( 'None', 'skvn-marine' ), value: 'none' },
				{ label: __( 'Dark gradient', 'skvn-marine' ), value: 'dark_gradient' },
			],
		},
	];

	var HERO_DEFAULTS = {
		_skvn_hero_position: 'below_header',
		_skvn_hero_height: 'medium',
		_skvn_hero_focal_point: 'center',
		_skvn_hero_overlay: 'none',
	};

	var CONTROLS = [
		{
			key: '_skvn_hide_header',
			label: __( 'Hide site header', 'skvn-marine' ),
			help: __( 'Hide the GeneratePress site header on this page.', 'skvn-marine' ),
		},
		{
			key: '_skvn_hide_footer',
			label: __( 'Hide site footer', 'skvn-marine' ),
			help: __( 'Hide the site footer on this page.', 'skvn-marine' ),
		},
		{
			key: '_skvn_hide_title',
			label: __( 'Hide page title', 'skvn-marine' ),
			help: __( 'Hide the default page title rendered by the theme.', 'skvn-marine' ),
		},
		{
			key: '_skvn_full_width_canvas',
			label: __( 'Full width canvas', 'skvn-marine' ),
			help: __( 'Remove the default content container and sidebar for full-bleed page content.', 'skvn-marine' ),
		},
	];

	var PRESET_OPTIONS = [
		{
			label: __( 'Default page', 'skvn-marine' ),
			value: 'default',
		},
		{
			label: __( 'SKVN Landing Canvas', 'skvn-marine' ),
			value: 'skvn_landing_canvas',
		},
		{
			label: __( 'SKVN Request Quote Page', 'skvn-marine' ),
			value: 'skvn_request_quote_page',
		},
		{
			label: __( 'Custom settings', 'skvn-marine' ),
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

		// Custom keeps every manual value untouched.
		if ( preset !== 'default' && preset !== 'skvn_landing_canvas' && preset !== 'skvn_request_quote_page' ) {
			return nextMeta;
		}

		Object.assign( nextMeta, HERO_DEFAULTS );
		nextMeta[ FEATURED_KEY ] = 'default';
		nextMeta[ HERO_SHOW_TITLE_KEY ] = false;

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
			nextMeta[ FEATURED_KEY ] = 'hidden';
		}

		return nextMeta;
	}

	function setFeaturedMeta( meta, editPost, updates ) {
		var nextMeta = Object.assign( {}, meta, updates );
		// Manual values never change the stored preset.
		editPost( { meta: nextMeta } );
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
				title: __( 'SKVN Page Display', 'skvn-marine' ),
				className: 'skvn-page-display-panel',
			},
			createElement(
				Fragment,
				null,
				createElement( SelectControl, {
					className: 'skvn-page-display-preset',
					label: __( 'Page preset', 'skvn-marine' ),
					help: __( 'Apply the page setup in one step. SKVN Request Quote Page prepares the quote surface without requiring raw CSS classes.', 'skvn-marine' ),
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
						__( 'Page title remains editable here and is hidden on the frontend.', 'skvn-marine' )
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

	function FeatureImageControls() {
		var postType = useSelect( function ( select ) {
			return select( 'core/editor' ).getCurrentPostType();
		}, [] );

		var meta = useSelect( function ( select ) {
			return select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {};
		}, [] );

		var editPost = useDispatch( 'core/editor' ).editPost;

		if ( postType !== 'page' ) {
			return null;
		}

		return createElement(
			PluginDocumentSettingPanel,
			{
				name: 'skvn-feature-image',
				title: __( 'SKVN Feature Image', 'skvn-marine' ),
				className: 'skvn-feature-image-panel',
			},
			createElement(
				Fragment,
				null,
				createElement( SelectControl, {
					className: 'skvn-feature-image-display',
					label: __( 'Featured image display', 'skvn-marine' ),
					help: __( 'Default keeps the theme featured image. Hidden removes it. Full-width hero turns it into a full-width page hero.', 'skvn-marine' ),
					value: meta[ FEATURED_KEY ] || 'default',
					options: FEATURED_OPTIONS,
					onChange: function ( value ) {
						setFeaturedMeta( meta, editPost, { [ FEATURED_KEY ]: value } );
					},
				} ),
				( meta[ FEATURED_KEY ] || 'default' ) === 'full_width_hero' &&
					createElement(
						Fragment,
						{ key: 'skvn-featured-hero-controls' },
						HERO_SELECTS.map( function ( select ) {
							var value = meta[ select.key ] || HERO_DEFAULTS[ select.key ];

							if ( select.key === '_skvn_hero_position' && !! meta._skvn_hide_header ) {
								value = 'below_header';
							}

							return createElement( SelectControl, {
								key: select.key,
								className: 'skvn-feature-image-hero-control',
								label: select.label,
								value: value,
								options: select.options,
								disabled: select.key === '_skvn_hero_position' && !! meta._skvn_hide_header,
								onChange: function ( next ) {
									setFeaturedMeta( meta, editPost, { [ select.key ]: next } );
								},
							} );
						} ),
						createElement( ToggleControl, {
							key: 'skvn-hero-show-title',
							className: 'skvn-feature-image-hero-control',
							label: __( 'Show page title in hero', 'skvn-marine' ),
							help: __( 'Renders the page title as an H1 inside the hero. The default page title is hidden to avoid a duplicate H1.', 'skvn-marine' ),
							checked: !! meta[ HERO_SHOW_TITLE_KEY ],
							onChange: function ( value ) {
								setFeaturedMeta( meta, editPost, { [ HERO_SHOW_TITLE_KEY ]: !! value } );
							},
						} ),
						!! meta._skvn_hide_header &&
							createElement(
								Notice,
								{
									key: 'skvn-hero-position-note',
									className: 'skvn-feature-image-hero-note',
									isDismissible: false,
									status: 'warning',
								},
								__( 'Under transparent header is unavailable because Hide site header is enabled.', 'skvn-marine' )
							)
					)
			)
		);
	}

	if ( PluginDocumentSettingPanel ) {
		registerPlugin( 'skvn-page-display-controls', {
			render: PageDisplayControls,
		} );
		registerPlugin( 'skvn-feature-image-controls', {
			render: FeatureImageControls,
		} );
	}
} )( window.wp );

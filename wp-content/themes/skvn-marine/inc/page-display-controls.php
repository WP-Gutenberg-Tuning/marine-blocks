<?php
/**
 * Page-level display controls for SKVN Marine.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const SKVN_MARINE_PAGE_DISPLAY_BOOLEAN_META = array(
	'_skvn_hide_header',
	'_skvn_hide_footer',
	'_skvn_hide_title',
	'_skvn_full_width_canvas',
);
const SKVN_MARINE_PAGE_DISPLAY_PRESET_META = '_skvn_page_display_preset';

const SKVN_MARINE_FEATURED_IMAGE_DISPLAY_META    = '_skvn_featured_image_display';
const SKVN_MARINE_FEATURED_IMAGE_DISPLAY_VALUES  = array( 'default', 'hidden', 'full_width_hero' );
const SKVN_MARINE_HERO_SHOW_TITLE_META           = '_skvn_hero_show_title';
const SKVN_MARINE_HERO_STRING_META               = array(
	'_skvn_hero_position'    => array( 'below_header', 'under_transparent_header' ),
	'_skvn_hero_height'      => array( 'small', 'medium', 'large' ),
	'_skvn_hero_focal_point' => array( 'left', 'center', 'right' ),
	'_skvn_hero_overlay'     => array( 'none', 'dark_gradient' ),
);
const SKVN_MARINE_HERO_STRING_META_DEFAULTS      = array(
	'_skvn_hero_position'    => 'below_header',
	'_skvn_hero_height'      => 'medium',
	'_skvn_hero_focal_point' => 'center',
	'_skvn_hero_overlay'     => 'none',
);
const SKVN_MARINE_PAGE_DISPLAY_PRESETS     = array(
	'default',
	'skvn_landing_canvas',
	'skvn_request_quote_page',
	'custom',
);

add_action( 'init', 'skvn_marine_register_page_display_meta' );
add_action( 'wp', 'skvn_marine_featured_image_display_setup' );
add_action( 'enqueue_block_editor_assets', 'skvn_marine_enqueue_page_display_controls' );
add_filter( 'block_editor_settings_all', 'skvn_marine_page_display_editor_canvas_styles', 10, 2 );
add_filter( 'body_class', 'skvn_marine_page_display_body_classes' );
add_filter( 'skvn_marine_sidebar_layout', 'skvn_marine_page_display_sidebar_layout' );

// Bridge GP → SKVN filter
if (defined('GENERATE_VERSION')){
	add_filter('generate_sidebar_layout', function($layout){
		return apply_filters('skvn_marine_sidebar_layout', $layout);
	});
}
/**
 * Register page display meta for editor sidebar controls.
 *
 * @return void
 */
function skvn_marine_register_page_display_meta() {
	foreach ( SKVN_MARINE_PAGE_DISPLAY_BOOLEAN_META as $meta_key ) {
		register_post_meta(
			'page',
			$meta_key,
			array(
				'type'              => 'boolean',
				'single'            => true,
				'default'           => false,
				'show_in_rest'      => true,
				'sanitize_callback' => 'rest_sanitize_boolean',
				'auth_callback'     => 'skvn_marine_can_edit_page_display_meta',
			)
		);
	}

	register_post_meta(
		'page',
		SKVN_MARINE_PAGE_DISPLAY_PRESET_META,
		array(
			'type'              => 'string',
			'single'            => true,
			'default'           => 'default',
			'show_in_rest'      => true,
			'sanitize_callback' => 'skvn_marine_sanitize_page_display_preset',
			'auth_callback'     => 'skvn_marine_can_edit_page_display_meta',
		)
	);

	register_post_meta(
		'page',
		SKVN_MARINE_FEATURED_IMAGE_DISPLAY_META,
		array(
			'type'              => 'string',
			'single'            => true,
			'default'           => 'default',
			'show_in_rest'      => true,
			'sanitize_callback' => 'skvn_marine_sanitize_featured_image_display',
			'auth_callback'     => 'skvn_marine_can_edit_page_display_meta',
		)
	);

	foreach ( SKVN_MARINE_HERO_STRING_META as $meta_key => $allowed_values ) {
		register_post_meta(
			'page',
			$meta_key,
			array(
				'type'              => 'string',
				'single'            => true,
				'default'           => SKVN_MARINE_HERO_STRING_META_DEFAULTS[ $meta_key ],
				'show_in_rest'      => true,
				'sanitize_callback' => static function ( $value ) use ( $meta_key, $allowed_values ) {
					return skvn_marine_sanitize_allowed_string( $value, $allowed_values, SKVN_MARINE_HERO_STRING_META_DEFAULTS[ $meta_key ] );
				},
				'auth_callback'     => 'skvn_marine_can_edit_page_display_meta',
			)
		);
	}

	register_post_meta(
		'page',
		SKVN_MARINE_HERO_SHOW_TITLE_META,
		array(
			'type'              => 'boolean',
			'single'            => true,
			'default'           => false,
			'show_in_rest'      => true,
			'sanitize_callback' => 'rest_sanitize_boolean',
			'auth_callback'     => 'skvn_marine_can_edit_page_display_meta',
		)
	);
}

/**
 * Sanitize the featured image display mode.
 *
 * @param mixed $value Raw value.
 * @return string
 */
function skvn_marine_sanitize_featured_image_display( $value ) {
	return skvn_marine_sanitize_allowed_string( $value, SKVN_MARINE_FEATURED_IMAGE_DISPLAY_VALUES, 'default' );
}

/**
 * Sanitize a string against an allowlist.
 *
 * @param mixed              $value     Raw value.
 * @param array<int,string>  $allowed   Allowed values.
 * @param string             $fallback  Fallback value.
 * @return string
 */
function skvn_marine_sanitize_allowed_string( $value, $allowed, $fallback ) {
	$value = is_string( $value ) ? sanitize_key( $value ) : $fallback;

	return in_array( $value, $allowed, true ) ? $value : $fallback;
}

/**
 * Sanitize the page display preset.
 *
 * @param mixed $value Raw preset value.
 * @return string
 */
function skvn_marine_sanitize_page_display_preset( $value ) {
	$value = is_string( $value ) ? sanitize_key( $value ) : 'default';

	if ( ! in_array( $value, SKVN_MARINE_PAGE_DISPLAY_PRESETS, true ) ) {
		return 'default';
	}

	return $value;
}

/**
 * Check edit permission for page display meta.
 *
 * @param bool   $allowed Whether the user can edit the meta value.
 * @param string $meta_key Meta key.
 * @param int    $post_id Post ID.
 * @return bool
 */
function skvn_marine_can_edit_page_display_meta( $allowed, $meta_key, $post_id ) {
	unset( $allowed, $meta_key );

	return current_user_can( 'edit_post', $post_id );
}

/**
 * Enqueue the block editor sidebar controls.
 *
 * @return void
 */
function skvn_marine_enqueue_page_display_controls() {
	$screen = get_current_screen();

	if ( ! $screen || 'page' !== $screen->post_type ) {
		return;
	}

	$theme_dir = get_stylesheet_directory();
	$theme_uri = get_stylesheet_directory_uri();
	$script_path = $theme_dir . '/assets/js/page-display-controls.js';
	$style_path  = $theme_dir . '/assets/css/page-display-controls-editor.css';

	if ( ! file_exists( $script_path ) ) {
		return;
	}

	wp_enqueue_script(
		'skvn-marine-page-display-controls',
		$theme_uri . '/assets/js/page-display-controls.js',
		array(
			'wp-components',
			'wp-compose',
			'wp-data',
			'wp-edit-post',
			'wp-element',
			'wp-i18n',
			'wp-plugins',
		),
		filemtime( $script_path ),
		true
	);

	if ( file_exists( $style_path ) ) {
		wp_enqueue_style(
			'skvn-marine-page-display-controls',
			$theme_uri . '/assets/css/page-display-controls-editor.css',
			array( 'wp-components' ),
			filemtime( $style_path )
		);
	}
}

/**
 * Mirror frontend canvas width inside the editor iframe.
 *
 * style.css rules need body.skvn-full-width-canvas and .entry-content.
 * The iframe has neither, so None / Wide / Full stay on the theme.json box
 * until these rules load. Only pages that actually use the canvas get them.
 *
 * @param array<string,mixed>     $settings Editor settings.
 * @param WP_Block_Editor_Context $context  Editor context.
 * @return array<string,mixed>
 */
function skvn_marine_page_display_editor_canvas_styles( $settings, $context ) {
	$post = ( $context instanceof WP_Block_Editor_Context ) ? $context->post : null;

	if ( ! $post instanceof WP_Post || 'page' !== $post->post_type ) {
		return $settings;
	}

	if ( ! skvn_marine_page_uses_display_feature( $post->ID, '_skvn_full_width_canvas' ) ) {
		return $settings;
	}

	$path = get_stylesheet_directory() . '/assets/css/full-width-canvas-editor.css';

	if ( ! is_readable( $path ) ) {
		return $settings;
	}

	$css = file_get_contents( $path );

	if ( ! is_string( $css ) || '' === $css ) {
		return $settings;
	}

	if ( ! isset( $settings['styles'] ) || ! is_array( $settings['styles'] ) ) {
		$settings['styles'] = array();
	}

	$settings['styles'][] = array(
		'css' => $css,
	);

	return $settings;
}

/**
 * Add frontend body classes based on page display meta.
 *
 * @param array<int,string> $classes Body classes.
 * @return array<int,string>
 */
function skvn_marine_page_display_body_classes( $classes ) {
	if ( ! is_page() ) {
		return $classes;
	}

	$post_id = get_queried_object_id();

	if ( ! $post_id ) {
		return $classes;
	}

	$class_map = array(
		'_skvn_hide_header'       => 'skvn-hide-header',
		'_skvn_hide_footer'       => 'skvn-hide-footer',
		'_skvn_hide_title'        => 'skvn-hide-title',
		'_skvn_full_width_canvas' => 'skvn-full-width-canvas',
	);

	foreach ( $class_map as $meta_key => $class_name ) {
		if ( skvn_marine_page_uses_display_feature( $post_id, $meta_key ) ) {
			$classes[] = $class_name;
		}
	}

	$display = skvn_marine_get_featured_image_display( $post_id );

	if ( 'hidden' === $display ) {
		$classes[] = 'skvn-hide-featured-image';
	}

	if ( 'full_width_hero' === $display ) {
		$classes[] = 'skvn-page-hero-active';

		$height = skvn_marine_get_hero_meta( $post_id, '_skvn_hero_height' );
		$focal  = skvn_marine_get_hero_meta( $post_id, '_skvn_hero_focal_point' );

		$classes[] = 'skvn-page-hero--h-' . $height;
		$classes[] = 'skvn-page-hero--focal-' . $focal;

		if ( 'dark_gradient' === skvn_marine_get_hero_meta( $post_id, '_skvn_hero_overlay' ) ) {
			$classes[] = 'skvn-page-hero--overlay-dark';
		}

		if ( 'under_transparent_header' === skvn_marine_get_hero_meta( $post_id, '_skvn_hero_position' ) ) {
			$classes[] = 'skvn-hero-under-transparent-header';
		}

		if ( get_post_meta( $post_id, SKVN_MARINE_HERO_SHOW_TITLE_META, true ) ) {
			$classes[] = 'skvn-hide-title';
		}
	}

	return $classes;
}

/**
 * Get the featured image display mode for a page.
 *
 * Manual meta only — presets must not silently change pages on the backend.
 *
 * @param int $post_id Post ID.
 * @return string default|hidden|full_width_hero
 */
function skvn_marine_get_featured_image_display( $post_id ) {
	$display = get_post_meta( $post_id, SKVN_MARINE_FEATURED_IMAGE_DISPLAY_META, true );

	if ( ! is_string( $display ) || '' === $display ) {
		return 'default';
	}

	$display = sanitize_key( $display );

	return in_array( $display, SKVN_MARINE_FEATURED_IMAGE_DISPLAY_VALUES, true ) ? $display : 'default';
}

/**
 * Get a validated hero string meta.
 *
 * @param int    $post_id  Post ID.
 * @param string $meta_key Hero meta key.
 * @return string
 */
function skvn_marine_get_hero_meta( $post_id, $meta_key ) {
	$allowed = isset( SKVN_MARINE_HERO_STRING_META[ $meta_key ] ) ? SKVN_MARINE_HERO_STRING_META[ $meta_key ] : array();

	if ( ! $allowed ) {
		return '';
	}

	$value = get_post_meta( $post_id, $meta_key, true );

	if ( ! is_string( $value ) || '' === $value ) {
		return SKVN_MARINE_HERO_STRING_META_DEFAULTS[ $meta_key ];
	}

	$value = sanitize_key( $value );

	return in_array( $value, $allowed, true ) ? $value : SKVN_MARINE_HERO_STRING_META_DEFAULTS[ $meta_key ];
}

/**
 * Wire the GeneratePress featured image output to the SKVN display mode.
 *
 * Hidden: stops generate_featured_page_header so no wrapper, image or
 * margin is rendered. Full-width hero: replaces it with the SKVN hero
 * section rendered directly after the site header.
 *
 * @return void
 */
function skvn_marine_featured_image_display_setup() {
	if ( ! is_page() ) {
		return;
	}

	$post_id = get_queried_object_id();

	if ( ! $post_id ) {
		return;
	}

	$display = skvn_marine_get_featured_image_display( $post_id );

	if ( 'default' === $display ) {
		return;
	}

	remove_action( 'generate_after_header', 'generate_featured_page_header', 10 );

	if ( 'full_width_hero' === $display ) {
		add_action( 'generate_after_header', 'skvn_marine_render_page_hero', 11 );
	}
}

/**
 * Render the full-width featured image hero.
 *
 * @return void
 */
function skvn_marine_render_page_hero() {
	$post_id = get_the_ID();

	if ( ! $post_id || ! is_page() || ! has_post_thumbnail( $post_id ) ) {
		return;
	}

	$height     = skvn_marine_get_hero_meta( $post_id, '_skvn_hero_height' );
	$focal      = skvn_marine_get_hero_meta( $post_id, '_skvn_hero_focal_point' );
	$overlay    = skvn_marine_get_hero_meta( $post_id, '_skvn_hero_overlay' );
	$position   = skvn_marine_get_hero_meta( $post_id, '_skvn_hero_position' );
	$show_title = (bool) get_post_meta( $post_id, SKVN_MARINE_HERO_SHOW_TITLE_META, true );

	$hero_classes = array(
		'skvn-page-hero',
		'skvn-page-hero--h-' . $height,
		'skvn-page-hero--focal-' . $focal,
		'skvn-page-hero--pos-' . $position,
	);

	if ( 'dark_gradient' === $overlay ) {
		$hero_classes[] = 'skvn-page-hero--overlay-dark';
	}

	if ( $show_title ) {
		$hero_classes[] = 'skvn-page-hero--has-title';
	}

	$image = wp_get_attachment_image(
		(int) get_post_thumbnail_id( $post_id ),
		'full',
		false,
		array(
			'class'         => 'skvn-page-hero__image',
			'loading'       => 'eager',
			'fetchpriority' => 'high',
			'decoding'      => 'async',
			'sizes'         => '100vw',
		)
	);

	if ( ! $image ) {
		return;
	}

	$classes_attr = esc_attr( implode( ' ', $hero_classes ) );

	// phpcs:ignore WordPress.Security.EscapeOutput -- attr escaped above, image via wp_get_attachment_image.
	echo '<section class="' . $classes_attr . '">';
	echo '<div class="skvn-page-hero__media">' . $image . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- core image HTML.

	if ( 'dark_gradient' === $overlay ) {
		echo '<div class="skvn-page-hero__overlay" aria-hidden="true"></div>';
	}

	if ( $show_title ) {
		echo '<div class="skvn-page-hero__inner"><div class="inside-page-hero"><h1 class="skvn-page-hero__title">' . esc_html( get_the_title( $post_id ) ) . '</h1></div></div>';
	}

	echo '</section>';
}

/**
 * Force the GeneratePress sidebar layout when the SKVN canvas owns page width.
 *
 * @param string $layout GeneratePress sidebar layout.
 * @return string
 */
function skvn_marine_page_display_sidebar_layout( $layout ) {
	if ( function_exists( 'is_product' ) && is_product() ) {
		return 'no-sidebar';
	}

	if ( ! is_page() ) {
		return $layout;
	}

	$post_id = get_queried_object_id();

	if ( $post_id && skvn_marine_page_uses_display_feature( $post_id, '_skvn_full_width_canvas' ) ) {
		return 'no-sidebar';
	}

	return $layout;
}

/**
 * Check whether a display feature is enabled directly or by preset.
 *
 * @param int    $post_id Post ID.
 * @param string $meta_key Display feature meta key.
 * @return bool
 */
function skvn_marine_page_uses_display_feature( $post_id, $meta_key ) {
	if ( (bool) get_post_meta( $post_id, $meta_key, true ) ) {
		return true;
	}

	$preset   = get_post_meta( $post_id, SKVN_MARINE_PAGE_DISPLAY_PRESET_META, true );
	$features = skvn_marine_get_page_display_preset_features( $preset );

	return ! empty( $features[ $meta_key ] );
}

/**
 * Get display features enabled by a preset.
 *
 * @param string $preset Page display preset.
 * @return array<string,bool>
 */
function skvn_marine_get_page_display_preset_features( $preset ) {
	if ( ! in_array( $preset, array( 'skvn_landing_canvas', 'skvn_request_quote_page' ), true ) ) {
		return array();
	}

	return array(
		'_skvn_hide_title'        => true,
		'_skvn_full_width_canvas' => true,
	);
}

<?php
/**
 * Let a Group's own wide size win over the site-wide CSS variable.
 *
 * Category Grid alignwide reads --wp--style--global--wide-size at a higher
 * specificity than core's per-Group max-width. Core's alignwide value is
 * layout.wideSize, or layout.contentSize when wide size is empty. Copy that
 * same value onto the Group. A constrained Group with neither size sets the
 * site-wide value so it does not inherit a parent Group's custom size.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter( 'render_block_core/group', 'skvn_marine_group_wide_size_style', 10, 2 );
add_action( 'enqueue_block_editor_assets', 'skvn_marine_enqueue_group_wide_size_editor' );

/**
 * Accept a CSS length the Group layout control can store.
 *
 * @param mixed $value Raw layout.wideSize.
 * @return string Empty when the value is not a length.
 */
function skvn_marine_sanitize_css_length( $value ) {
	if ( ! is_string( $value ) ) {
		return '';
	}

	$value = trim( $value );

	if ( ! preg_match( '/^(?:0|[0-9]*\.?[0-9]+)(?:px|em|rem|%|vw|vh)$/', $value ) ) {
		return '';
	}

	return $value;
}

/**
 * Read a Group layout attribute.
 *
 * @param array<string,mixed> $block Parsed block.
 * @return array<string,mixed>
 */
function skvn_marine_group_layout( $block ) {
	if ( ! isset( $block['attrs']['layout'] ) || ! is_array( $block['attrs']['layout'] ) ) {
		return array();
	}

	return $block['attrs']['layout'];
}

/**
 * Wide size core would print for this Group's alignwide children.
 *
 * wideSize wins. An empty wide size falls back to contentSize, matching
 * wp_get_layout_style() in wp-includes/block-supports/layout.php.
 *
 * @param array<string,mixed> $block Parsed block.
 * @return string
 */
function skvn_marine_group_custom_wide_size( $block ) {
	$layout = skvn_marine_group_layout( $block );
	$wide   = skvn_marine_sanitize_css_length( $layout['wideSize'] ?? '' );

	if ( '' !== $wide ) {
		return $wide;
	}

	return skvn_marine_sanitize_css_length( $layout['contentSize'] ?? '' );
}

/**
 * Site-wide wide size from merged theme.json / global styles.
 *
 * @return string
 */
function skvn_marine_global_wide_size() {
	static $wide_size = null;

	if ( null !== $wide_size ) {
		return $wide_size;
	}

	$wide_size = '1200px';

	if ( function_exists( 'wp_get_global_settings' ) ) {
		$from_theme = wp_get_global_settings( array( 'layout', 'wideSize' ) );
		$clean      = skvn_marine_sanitize_css_length( is_string( $from_theme ) ? $from_theme : '' );

		if ( '' !== $clean ) {
			$wide_size = $clean;
		}
	}

	return $wide_size;
}

/**
 * Write the wide-size variable onto the Group wrapper.
 *
 * @param string              $block_content Rendered HTML.
 * @param array<string,mixed> $block         Parsed block.
 * @return string
 */
function skvn_marine_group_wide_size_style( $block_content, $block ) {
	if ( ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
		return $block_content;
	}

	$processor = new WP_HTML_Tag_Processor( $block_content );

	if ( ! $processor->next_tag() ) {
		return $block_content;
	}

	$wide_size = skvn_marine_group_custom_wide_size( $block );

	if ( '' === $wide_size && true === $processor->has_class( 'is-layout-constrained' ) ) {
		$wide_size = skvn_marine_global_wide_size();
	}

	if ( '' === $wide_size ) {
		return $block_content;
	}

	$style       = $processor->get_attribute( 'style' );
	$style       = is_string( $style ) ? rtrim( $style, " \t\n\r;" ) : '';
	$declaration = '--wp--style--global--wide-size:' . $wide_size;
	$processor->set_attribute( 'style', '' === $style ? $declaration : $style . ';' . $declaration );

	return $processor->get_updated_html();
}

/**
 * Mirror the variable in the editor canvas.
 *
 * @return void
 */
function skvn_marine_enqueue_group_wide_size_editor() {
	$path = get_stylesheet_directory() . '/assets/js/group-wide-size-editor.js';

	if ( ! is_readable( $path ) ) {
		return;
	}

	wp_enqueue_script(
		'skvn-marine-group-wide-size',
		get_stylesheet_directory_uri() . '/assets/js/group-wide-size-editor.js',
		array(
			'wp-compose',
			'wp-data',
			'wp-element',
			'wp-hooks',
		),
		filemtime( $path ),
		true
	);

	wp_localize_script(
		'skvn-marine-group-wide-size',
		'skvnGroupWideSize',
		array(
			'globalWideSize' => skvn_marine_global_wide_size(),
		)
	);
}

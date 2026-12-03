<?php
/**
 * Let a Group's own wide size win over the site-wide CSS variable.
 *
 * Category Grid alignwide reads --wp--style--global--wide-size. Core prints a
 * custom wideSize as a low-specificity max-width on the child, so the plugin
 * variable stays 1200px. Setting the variable on the Group makes descendants
 * use that Group's value. Nested Groups set their own value.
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
 * Read a Group wide size at render time.
 *
 * @param array<string,mixed> $block Parsed block.
 * @return string
 */
function skvn_marine_group_wide_size( $block ) {
	if ( ! isset( $block['attrs']['layout'] ) || ! is_array( $block['attrs']['layout'] ) ) {
		return '';
	}

	return skvn_marine_sanitize_css_length( $block['attrs']['layout']['wideSize'] ?? '' );
}

/**
 * Write the wide-size variable onto the Group wrapper.
 *
 * @param string              $block_content Rendered HTML.
 * @param array<string,mixed> $block         Parsed block.
 * @return string
 */
function skvn_marine_group_wide_size_style( $block_content, $block ) {
	$wide_size = skvn_marine_group_wide_size( $block );

	if ( '' === $wide_size || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
		return $block_content;
	}

	$processor = new WP_HTML_Tag_Processor( $block_content );

	if ( ! $processor->next_tag() ) {
		return $block_content;
	}

	$style     = $processor->get_attribute( 'style' );
	$style     = is_string( $style ) ? rtrim( $style, " \t\n\r;" ) : '';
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
}

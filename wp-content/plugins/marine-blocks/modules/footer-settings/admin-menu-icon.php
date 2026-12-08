<?php
/**
 * wp-admin menu icon (20×20 mono) from ideation source Page 1.svg.
 *
 * @package marine-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Base64 SVG data URI for add_menu_page() icon argument.
 *
 * @return string Data URI or dashicons fallback if asset missing.
 */
function marine_blocks_get_admin_menu_icon_data_uri() {
	static $cached = null;

	if ( null !== $cached ) {
		return $cached;
	}

	$file = MARINE_BLOCKS_PLUGIN_DIR . '/assets/icons/marine-blocks-admin-menu-20.svg';

	if ( ! is_readable( $file ) ) {
		$cached = 'dashicons-admin-site-alt3';
		return $cached;
	}

	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local plugin asset.
	$svg = file_get_contents( $file );

	if ( false === $svg || '' === $svg ) {
		$cached = 'dashicons-admin-site-alt3';
		return $cached;
	}

	$cached = 'data:image/svg+xml;base64,' . base64_encode( $svg );

	return $cached;
}
<?php
/**
 * Public aliases for theme copies deployed before Marine Blocks 1.4.0.
 *
 * Remove after 1.4.0 once every consumer calls marine_blocks_*.
 * These wrappers stay quiet on purpose: product-card and preloader callers
 * run on the front of the site, so a deprecation notice would fire on every view.
 *
 * Declare them on plugins_loaded, not at file scope. This plugin's directory
 * sorts before skvn-marine-blocks, so a file-scope function_exists() is still
 * false when this file loads. The legacy plugin then declares the same names
 * with no guard (cards.php) and PHP fatals with "Cannot redeclare function".
 *
 * @package marine_blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Whether this admin request is turning the legacy plugin on.
 *
 * Aliases must stay undeclared for that request. Activating the legacy file
 * includes it again, and PHP cannot replace a function that already exists.
 *
 * @return bool
 */
function marine_blocks_is_legacy_activation_request() {
	if ( ! is_admin() || ! function_exists( 'wp_verify_nonce' ) ) {
		return false;
	}

	$legacy = function_exists( 'marine_blocks_legacy_plugin_basename' )
		? marine_blocks_legacy_plugin_basename()
		: 'skvn-marine-blocks/skvn-marine-blocks.php';
	$action = '';

	if ( isset( $_REQUEST['action'] ) ) {
		$action = sanitize_key( wp_unslash( $_REQUEST['action'] ) );
	}

	if ( ( '' === $action || '-1' === $action ) && isset( $_REQUEST['action2'] ) ) {
		$action = sanitize_key( wp_unslash( $_REQUEST['action2'] ) );
	}

	$nonce = isset( $_REQUEST['_wpnonce'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['_wpnonce'] ) ) : '';
	if ( '' === $nonce ) {
		return false;
	}

	if ( 'activate' === $action ) {
		$plugin = isset( $_REQUEST['plugin'] ) ? sanitize_text_field( wp_unslash( $_REQUEST['plugin'] ) ) : '';

		return $plugin === $legacy && (bool) wp_verify_nonce( $nonce, 'activate-plugin_' . $legacy );
	}

	if ( 'activate-selected' !== $action || ! wp_verify_nonce( $nonce, 'bulk-plugins' ) ) {
		return false;
	}

	$checked = isset( $_REQUEST['checked'] ) ? (array) wp_unslash( $_REQUEST['checked'] ) : array();
	foreach ( $checked as $plugin ) {
		if ( sanitize_text_field( $plugin ) === $legacy ) {
			return true;
		}
	}

	return false;
}

/**
 * Register legacy public aliases after every plugin file has been included.
 *
 * @return void
 */
function marine_blocks_register_legacy_public_functions() {
	static $registered = false;

	if ( $registered ) {
		return;
	}

	$registered = true;

	if ( marine_blocks_is_legacy_activation_request() ) {
		return;
	}

	if ( ! function_exists( 'skvn_marine_blocks_get_preloader' ) ) {
		/**
		 * @return array<string,mixed>
		 */
		function skvn_marine_blocks_get_preloader() {
			return marine_blocks_get_preloader();
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_get_typography' ) ) {
		/**
		 * @return array<string,mixed>
		 */
		function skvn_marine_blocks_get_typography() {
			return marine_blocks_get_typography();
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_get_product_design' ) ) {
		/**
		 * @param int $product_id Product post ID.
		 * @return array<string,mixed>
		 */
		function skvn_marine_blocks_get_product_design( $product_id ) {
			return marine_blocks_get_product_design( $product_id );
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_get_pdp_related' ) ) {
		/**
		 * @param int $product_id Product post ID.
		 * @return array<string,mixed>
		 */
		function skvn_marine_blocks_get_pdp_related( $product_id ) {
			return marine_blocks_get_pdp_related( $product_id );
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_pdp_related_is_active' ) ) {
		/**
		 * @param mixed $resolved Resolved profile.
		 * @return bool
		 */
		function skvn_marine_blocks_pdp_related_is_active( $resolved ) {
			return marine_blocks_pdp_related_is_active( $resolved );
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_render_product_card' ) ) {
		/**
		 * @param mixed  $product    Product object.
		 * @param array  $attributes Presentation options.
		 * @param string $context    archive|carousel|grid|related.
		 * @return string
		 */
		function skvn_marine_blocks_render_product_card( $product, $attributes = array(), $context = 'grid' ) {
			return marine_blocks_render_product_card( $product, $attributes, $context );
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_enqueue_product_card_assets' ) ) {
		function skvn_marine_blocks_enqueue_product_card_assets(): bool {
			return marine_blocks_enqueue_product_card_assets();
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_get_sidebar_content' ) ) {
		/**
		 * @return array<string,mixed>
		 */
		function skvn_marine_blocks_get_sidebar_content() {
			return marine_blocks_get_sidebar_content();
		}
	}

	if ( ! function_exists( 'skvn_marine_blocks_get_post_toc' ) ) {
		/**
		 * @param int $post_id Post ID.
		 * @return string
		 */
		function skvn_marine_blocks_get_post_toc( $post_id ) {
			return marine_blocks_get_post_toc( $post_id );
		}
	}
}

if ( did_action( 'plugins_loaded' ) ) {
	marine_blocks_register_legacy_public_functions();
} else {
	add_action( 'plugins_loaded', 'marine_blocks_register_legacy_public_functions', 0 );
}

<?php
/**
 * Public aliases for theme copies deployed before Marine Blocks 1.4.0.
 *
 * Remove after 1.4.0 once every consumer calls marine_blocks_*.
 * These wrappers stay quiet on purpose: product-card and preloader callers
 * run on the front of the site, so a deprecation notice would fire on every view.
 *
 * @package marine_blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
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

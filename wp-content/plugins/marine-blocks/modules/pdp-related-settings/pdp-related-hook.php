<?php
/**
 * PDP related products — Woo related-loop integration owned by the plugin.
 *
 * Decision B (plan 121): the whole hook chain that swaps Woo's native
 * related-item markup for the SKVN product card lives here, not in the
 * theme. Woo 10.7 has no `woocommerce_before_related_products` /
 * `woocommerce_after_related_products`; the swap is scoped with
 * `wc_get_loop_prop( 'name' ) === 'related'` plus a flag around
 * `single-product/related.php`. Upsells stay native.
 *
 * The theme keeps a fallback copy registered only while
 * `marine_blocks_pdp_related_register_hooks()` is missing (older plugin
 * deploy window). Remove the theme fallback together with `compat/` after
 * the Marine Blocks migration passes.
 *
 * @package marine-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Product ID for the related profile (main query, not the related item).
 */
function marine_blocks_pdp_related_product_id(): int {
	if ( ! empty( $GLOBALS['marine_blocks_pdp_related_product_id'] ) ) {
		return (int) $GLOBALS['marine_blocks_pdp_related_product_id'];
	}

	return (int) get_queried_object_id();
}

/**
 * Enqueue the shared card stylesheet only on a product page with an active profile.
 */
function marine_blocks_pdp_related_enqueue_card_assets() {
	$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = false;
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	if ( ! class_exists( 'WooCommerce' ) ) {
		return;
	}
	$GLOBALS['marine_blocks_pdp_related_product_id'] = (int) get_queried_object_id();
	if ( ! function_exists( 'marine_blocks_render_product_card' )
		|| ! function_exists( 'marine_blocks_pdp_related_is_active' )
		|| ! function_exists( 'marine_blocks_enqueue_product_card_assets' ) ) {
		return;
	}
	$resolved = marine_blocks_get_pdp_related( marine_blocks_pdp_related_product_id() );
	if ( ! marine_blocks_pdp_related_is_active( $resolved ) ) {
		return;
	}
	$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = marine_blocks_enqueue_product_card_assets();
}

/**
 * Flag the related.php template so content-product swaps stay inside that loop.
 *
 * @param string $template_name Woo template name.
 */
function marine_blocks_pdp_related_mark_loop( $template_name ) {
	if ( 'single-product/related.php' === $template_name ) {
		$GLOBALS['marine_blocks_pdp_related_card_loop'] = true;
	}
}

/**
 * Clear the related.php flag after the template returns.
 *
 * @param string $template_name Woo template name.
 */
function marine_blocks_pdp_related_unmark_loop( $template_name ) {
	if ( 'single-product/related.php' === $template_name ) {
		unset( $GLOBALS['marine_blocks_pdp_related_card_loop'] );
	}
}

/**
 * True when the SKVN related card may replace native related items.
 *
 * Owner on is enough to swap. CSS enqueue is retried here when the
 * wp_enqueue_scripts pass missed (is_active false in the header, path
 * compare later). A missing stylesheet still swaps — native markup with
 * no visual change is worse than unstyled SKVN cards.
 */
function marine_blocks_pdp_related_shared_card_ready(): bool {
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return false;
	}
	if ( ! class_exists( 'WooCommerce' ) ) {
		return false;
	}
	if ( ! function_exists( 'marine_blocks_render_product_card' )
		|| ! function_exists( 'marine_blocks_pdp_related_is_active' ) ) {
		return false;
	}
	$resolved = marine_blocks_get_pdp_related( marine_blocks_pdp_related_product_id() );
	if ( ! marine_blocks_pdp_related_is_active( $resolved ) ) {
		return false;
	}
	if ( empty( $GLOBALS['marine_blocks_pdp_related_card_assets_ready'] )
		&& function_exists( 'marine_blocks_enqueue_product_card_assets' ) ) {
		$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = marine_blocks_enqueue_product_card_assets();
	}

	return true;
}

/**
 * When active: posts_per_page = relatedCount, columns = clamp(count, 1, 4).
 * Inactive returns the Woo args unchanged.
 *
 * @param array $args Woo related args.
 * @return array
 */
function marine_blocks_pdp_related_products_args( $args ) {
	if ( ! marine_blocks_pdp_related_shared_card_ready() ) {
		return $args;
	}
	$resolved = marine_blocks_get_pdp_related( marine_blocks_pdp_related_product_id() );
	$count    = isset( $resolved['relatedCount'] ) && is_int( $resolved['relatedCount'] ) ? $resolved['relatedCount'] : 4;
	$count    = min( 10, max( 1, $count ) );
	if ( ! is_array( $args ) ) {
		$args = array();
	}
	$args['posts_per_page'] = $count;
	$args['columns']        = min( max( $count, 1 ), 4 );
	return $args;
}

/**
 * Swap only native content-product inside the related loop.
 *
 * @param string $template Located template path.
 * @param string $slug     Template slug.
 * @param string $name     Template name.
 * @return string
 */
function marine_blocks_pdp_related_template_part( $template, $slug, $name ) {
	if ( 'content' !== $slug || 'product' !== $name || ! marine_blocks_pdp_related_shared_card_ready() ) {
		return $template;
	}
	$in_related = ! empty( $GLOBALS['marine_blocks_pdp_related_card_loop'] )
		|| ( function_exists( 'wc_get_loop_prop' ) && 'related' === wc_get_loop_prop( 'name' ) );
	if ( ! $in_related ) {
		return $template;
	}
	if ( defined( 'WC_TEMPLATE_DEBUG_MODE' ) && WC_TEMPLATE_DEBUG_MODE ) {
		return $template;
	}
	if ( ! marine_blocks_pdp_related_is_woo_default_content_product( $template ) ) {
		return $template;
	}
	$adapter = __DIR__ . '/templates/related-product-card.php';
	return is_readable( $adapter ) ? $adapter : $template;
}

/**
 * True when $template is Woo's bundled content-product.php, not a theme override.
 *
 * Exact plugin_path() compare fails when locate/cache returns a realpath or
 * token-expanded WP_PLUGIN_DIR that differs only by symlink or slash mix.
 *
 * @param string $template Located template path.
 */
function marine_blocks_pdp_related_is_woo_default_content_product( $template ): bool {
	$normalized = wp_normalize_path( (string) $template );
	if ( '' === $normalized ) {
		return false;
	}
	$woocommerce = function_exists( 'WC' ) ? WC() : null;
	if ( ! $woocommerce || ! method_exists( $woocommerce, 'plugin_path' ) ) {
		return false;
	}
	$expected = wp_normalize_path( $woocommerce->plugin_path() . '/templates/content-product.php' );
	if ( $normalized === $expected ) {
		return true;
	}
	$real_template = realpath( $template );
	$real_expected = realpath( $expected );
	if ( $real_template && $real_expected
		&& wp_normalize_path( $real_template ) === wp_normalize_path( $real_expected ) ) {
		return true;
	}
	$suffix = '/woocommerce/templates/content-product.php';

	return substr( $normalized, -strlen( $suffix ) ) === $suffix;
}

/**
 * Retain Woo's five loop actions; suppress known native presentation callbacks
 * for this related item and restore them even if a hook fails.
 *
 * @param WC_Product $product Current related product.
 */
function marine_blocks_pdp_related_shared_product_content( $product ): void {
	$html      = marine_blocks_render_product_card( $product, marine_blocks_get_pdp_related( marine_blocks_pdp_related_product_id() ), 'related' );
	$callbacks = array(
		'woocommerce_before_shop_loop_item'       => array( 'woocommerce_template_loop_product_link_open' ),
		'woocommerce_before_shop_loop_item_title' => array( 'woocommerce_show_product_loop_sale_flash', 'woocommerce_template_loop_product_thumbnail' ),
		'woocommerce_shop_loop_item_title'        => array( 'woocommerce_template_loop_product_title' ),
		'woocommerce_after_shop_loop_item_title'  => array( 'woocommerce_template_loop_rating', 'woocommerce_template_loop_price' ),
		'woocommerce_after_shop_loop_item'        => array( 'woocommerce_template_loop_product_link_close', 'woocommerce_template_loop_add_to_cart' ),
	);
	$restore = array();
	foreach ( $callbacks as $hook => $functions ) {
		foreach ( $functions as $callback ) {
			$priority = has_action( $hook, $callback );
			if ( false !== $priority ) {
				$restore[] = array( $hook, $callback, $priority );
				remove_action( $hook, $callback, $priority );
			}
		}
	}
	try {
		do_action( 'woocommerce_before_shop_loop_item' );
		do_action( 'woocommerce_before_shop_loop_item_title' );
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- public presenter escapes all fields.
		do_action( 'woocommerce_shop_loop_item_title' );
		do_action( 'woocommerce_after_shop_loop_item_title' );
		do_action( 'woocommerce_after_shop_loop_item' );
	} finally {
		foreach ( $restore as $item ) {
			add_action( $item[0], $item[1], $item[2] );
		}
	}
}

/**
 * Register the Woo related-loop integration.
 *
 * The theme fallback checks for this function name, so it stays silent when
 * the plugin is up to date.
 */
function marine_blocks_pdp_related_register_hooks(): void {
	add_action( 'wp_enqueue_scripts', 'marine_blocks_pdp_related_enqueue_card_assets', 40 );
	add_action( 'woocommerce_before_template_part', 'marine_blocks_pdp_related_mark_loop', 10, 1 );
	add_action( 'woocommerce_after_template_part', 'marine_blocks_pdp_related_unmark_loop', 10, 1 );
	add_filter( 'woocommerce_output_related_products_args', 'marine_blocks_pdp_related_products_args' );
	add_filter( 'wc_get_template_part', 'marine_blocks_pdp_related_template_part', 50, 3 );
}

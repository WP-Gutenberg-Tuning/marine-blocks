<?php
/** Mock hook isolation for the plugin-owned related loop adapter (plan 121, Decision B). */
define( 'ABSPATH', __DIR__ );
$GLOBALS['hooks'] = array();
$GLOBALS['events'] = array();
$GLOBALS['product_flag'] = true;
$GLOBALS['related_assets_fixture'] = true;
$GLOBALS['related_profile_fixture'] = array(
	'useCustomRelatedCard' => true,
	'relatedCount'         => 5,
);
$GLOBALS['loop_name'] = 'related';
function add_action( $hook, $callback, $priority = 10, $accepted = 1 ) {
	$id = is_string( $callback ) ? $callback : spl_object_hash( $callback );
	$GLOBALS['hooks'][ $hook ][ $priority ][ $id ] = $callback;
}
function add_filter( ...$args ) { add_action( ...$args ); }
function has_action( $hook, $callback ) {
	foreach ( $GLOBALS['hooks'][ $hook ] ?? array() as $priority => $callbacks ) {
		if ( isset( $callbacks[ is_string( $callback ) ? $callback : spl_object_hash( $callback ) ] ) || in_array( $callback, $callbacks, true ) ) {
			return $priority;
		}
	}
	return false;
}
function remove_action( $hook, $callback, $priority ) {
	$id = is_string( $callback ) ? $callback : spl_object_hash( $callback );
	unset( $GLOBALS['hooks'][ $hook ][ $priority ][ $id ] );
}
function do_action( $hook, ...$args ) {
	$GLOBALS['events'][] = $hook;
	$priorities = $GLOBALS['hooks'][ $hook ] ?? array();
	ksort( $priorities );
	foreach ( $priorities as $callbacks ) {
		foreach ( $callbacks as $callback ) {
			$callback( ...$args );
		}
	}
}
function is_product() { return $GLOBALS['product_flag']; }
function get_queried_object_id() { return 9; }
function wc_get_loop_prop( $key ) { return 'name' === $key ? $GLOBALS['loop_name'] : null; }
function wp_normalize_path( $path ) { return str_replace( '\\', '/', $path ); }
class WooCommerce {}
class MockWooInstance { public function plugin_path() { return '/woo'; } }
function WC() { return new MockWooInstance(); }
function marine_blocks_pdp_related_is_active( $resolved ) {
	return is_array( $resolved ) && true === ( $resolved['useCustomRelatedCard'] ?? false );
}
function marine_blocks_get_pdp_related( $id ) { return $GLOBALS['related_profile_fixture']; }
function marine_blocks_render_product_card( ...$args ) { return '<article class="skvn-collection-card--related">Shared</article>'; }
function marine_blocks_enqueue_product_card_assets() { return ! empty( $GLOBALS['related_assets_fixture'] ); }
function woocommerce_template_loop_product_link_open() { echo '<native-link>'; }
function woocommerce_template_loop_add_to_cart() { echo '<native-cart>'; }

function check_hook( $ok, $message ) {
	if ( ! $ok ) { throw new RuntimeException( $message ); }
	echo 'PASS ' . $message . PHP_EOL;
}

require __DIR__ . '/../../wp-content/plugins/marine-blocks/modules/pdp-related-settings/pdp-related-hook.php';
marine_blocks_pdp_related_register_hooks();

check_hook( has_action( 'wc_get_template_part', 'marine_blocks_pdp_related_template_part' ) === 50, 'Plugin registers the related template filter' );
$template_filter = 'marine_blocks_pdp_related_template_part';
$adapter_path    = realpath( __DIR__ . '/../../wp-content/plugins/marine-blocks/modules/pdp-related-settings/templates/related-product-card.php' );
check_hook( is_string( $adapter_path ) && file_exists( $adapter_path ), 'Plugin adapter template exists' );

$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = true;
marine_blocks_pdp_related_mark_loop( 'single-product/related.php' );
check_hook( strpos( $template_filter( '/woo/templates/content-product.php', 'content', 'product' ), 'pdp-related-settings/templates/related-product-card.php' ) !== false, 'Related loop selects the plugin adapter' );
check_hook( $template_filter( '/custom/content-product.php', 'content', 'product' ) === '/custom/content-product.php', 'Existing related template override is respected' );
$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = false;
$GLOBALS['related_assets_fixture'] = false;
check_hook( strpos( $template_filter( '/woo/templates/content-product.php', 'content', 'product' ), 'pdp-related-settings/templates/related-product-card.php' ) !== false, 'Active owner swaps even when card CSS enqueue failed' );
$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = true;
$GLOBALS['related_assets_fixture'] = true;
$GLOBALS['loop_name'] = 'up-sells';
marine_blocks_pdp_related_unmark_loop( 'single-product/related.php' );
check_hook( $template_filter( '/woo/templates/content-product.php', 'content', 'product' ) === '/woo/templates/content-product.php', 'Upsells keep native content-product' );
$GLOBALS['loop_name'] = 'related';
marine_blocks_pdp_related_mark_loop( 'single-product/related.php' );
$GLOBALS['related_profile_fixture']['useCustomRelatedCard'] = false;
check_hook( $template_filter( '/woo/templates/content-product.php', 'content', 'product' ) === '/woo/templates/content-product.php', 'Inactive owner keeps native related items' );
$GLOBALS['related_profile_fixture']['useCustomRelatedCard'] = true;
$GLOBALS['related_profile_fixture']['relatedCount'] = 5;
$GLOBALS['marine_blocks_pdp_related_card_assets_ready'] = true;
$args = marine_blocks_pdp_related_products_args( array( 'posts_per_page' => 4, 'columns' => 4, 'orderby' => 'rand' ) );
check_hook( 5 === $args['posts_per_page'] && 4 === $args['columns'] && 'rand' === $args['orderby'], 'Active args set count 5 and clamp columns to 4' );

$GLOBALS['hooks']['woocommerce_before_shop_loop_item'] = array();
$GLOBALS['hooks']['woocommerce_after_shop_loop_item'] = array();
$GLOBALS['events'] = array();
add_action( 'woocommerce_before_shop_loop_item', 'woocommerce_template_loop_product_link_open', 10 );
add_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_add_to_cart', 10 );
ob_start();
marine_blocks_pdp_related_shared_product_content( new stdClass() );
$html = ob_get_clean();
check_hook( strpos( $html, '<native-' ) === false, 'Plugin adapter does not reprint native link/cart' );
check_hook( substr_count( $html, '<article' ) === 1, 'Plugin shared card renders once' );
check_hook( 5 === count( $GLOBALS['events'] ), 'All five native loop actions retained' );
check_hook( has_action( 'woocommerce_before_shop_loop_item', 'woocommerce_template_loop_product_link_open' ) === 10, 'Native callbacks restored after related item' );

// Theme fallback must stay silent once the plugin register hook exists.
require __DIR__ . '/../../wp-content/themes/skvn-marine/inc/pdp-related.php';
check_hook( false === has_action( 'wc_get_template_part', 'skvn_marine_related_template_part' ), 'Theme fallback stays silent when the plugin owns the hooks' );
check_hook( false === has_action( 'woocommerce_output_related_products_args', 'skvn_marine_related_products_args' ), 'Theme fallback registers no args filter when the plugin owns the hooks' );

echo '14 plugin related hook/template isolation checks passed (mocked only).' . PHP_EOL;

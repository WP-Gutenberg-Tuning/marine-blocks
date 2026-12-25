<?php
/**
 * Native related-item wrapper; optional card presenter, no product query.
 *
 * FALLBACK ONLY (plan 121, Decision B): the plugin now owns this adapter in
 * `marine-blocks/modules/pdp-related-settings/templates/related-product-card.php`.
 * Only used while the plugin deploy predates `marine_blocks_pdp_related_register_hooks()`.
 * Remove together with `compat/` after the Marine Blocks migration passes.
 */
defined( 'ABSPATH' ) || exit;
global $product;
if ( ! $product instanceof WC_Product || ! $product->is_visible() ) {
	return;
}
?>
<li <?php wc_product_class( 'skvn-related-shared-card', $product ); ?>>
	<?php skvn_marine_related_shared_product_content( $product ); ?>
</li>

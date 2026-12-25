<?php
/**
 * Native related-item wrapper; optional card presenter, no product query.
 *
 * Plugin-owned adapter (plan 121, Decision B). The theme copy is a fallback
 * for older plugin deploys; this file is the only one registered once
 * `marine_blocks_pdp_related_register_hooks()` exists.
 *
 * @package marine-blocks
 */

defined( 'ABSPATH' ) || exit;
global $product;
if ( ! $product instanceof WC_Product || ! $product->is_visible() ) {
	return;
}
?>
<li <?php wc_product_class( 'skvn-related-shared-card', $product ); ?>>
	<?php marine_blocks_pdp_related_shared_product_content( $product ); ?>
</li>

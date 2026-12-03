<?php
/**
 * Title: SKVN Section Band (full background, 1200px content)
 * Slug: skvn-marine/section-band-wide-content
 * Categories: skvn-marine
 * Description: Two-box band — outer Group is alignfull (background paints full canvas); constrained layout uses 1200px for all direct children. Insert a Category Grid or other blocks inside.
 */
?>
<!-- wp:group {"align":"full","backgroundColor":"skvn-sky-50","className":"skvn-section","layout":{"type":"constrained","contentSize":"1200px","wideSize":"1200px"}} -->
<div class="wp-block-group alignfull skvn-section has-skvn-sky-50-background-color has-background is-layout-constrained wp-block-group-is-layout-constrained">
	<!-- wp:heading {"textAlign":"center"} -->
	<h2 class="wp-block-heading has-text-align-center"><?php echo esc_html__( 'Section heading', 'skvn-marine' ); ?></h2>
	<!-- /wp:heading -->

	<!-- wp:paragraph {"align":"center"} -->
	<p class="has-text-align-center"><?php echo esc_html__( 'Optional lead copy. Add blocks below (e.g. Product Category Grid).', 'skvn-marine' ); ?></p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->
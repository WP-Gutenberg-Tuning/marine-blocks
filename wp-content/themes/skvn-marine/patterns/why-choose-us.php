<?php
/**
 * Title: SKVN Why Choose Us Grid
 * Slug: skvn-marine/why-choose-us
 * Categories: skvn-marine
 * Description: Four feature cards (icon, title, copy). Core blocks only — no section heading; pair with your own intro.
 */

$skvn_why_choose_icons = array(
	'leaf'  => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/leaf.svg' ),
	'medal' => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/medal.svg' ),
	'globe' => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/globe.svg' ),
	'trend' => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/trend.svg' ),
);
?>
<!-- wp:group {"className":"skvn-why-grid","layout":{"type":"default"}} -->
<div class="wp-block-group skvn-why-grid">
	<!-- wp:group {"className":"skvn-why-card skvn-reveal","layout":{"type":"constrained"}} -->
	<div class="wp-block-group skvn-why-card skvn-reveal">
		<!-- wp:image {"url":"<?php echo $skvn_why_choose_icons['leaf']; ?>","sizeSlug":"full","linkDestination":"none","className":"skvn-why-card__mark"} -->
		<figure class="wp-block-image size-full skvn-why-card__mark"><img src="<?php echo $skvn_why_choose_icons['leaf']; ?>" alt=""/></figure>
		<!-- /wp:image -->

		<!-- wp:heading {"level":3,"className":"skvn-why-card__title"} -->
		<h3 class="wp-block-heading skvn-why-card__title"><?php echo esc_html__( 'Sustainability', 'skvn-marine' ); ?></h3>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"skvn-why-card__copy"} -->
		<p class="skvn-why-card__copy"><?php echo esc_html__( 'ASC & BAP certified farms with responsible aquaculture practices', 'skvn-marine' ); ?></p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->

	<!-- wp:group {"className":"skvn-why-card skvn-reveal","layout":{"type":"constrained"}} -->
	<div class="wp-block-group skvn-why-card skvn-reveal">
		<!-- wp:image {"url":"<?php echo $skvn_why_choose_icons['medal']; ?>","sizeSlug":"full","linkDestination":"none","className":"skvn-why-card__mark"} -->
		<figure class="wp-block-image size-full skvn-why-card__mark"><img src="<?php echo $skvn_why_choose_icons['medal']; ?>" alt=""/></figure>
		<!-- /wp:image -->

		<!-- wp:heading {"level":3,"className":"skvn-why-card__title"} -->
		<h3 class="wp-block-heading skvn-why-card__title"><?php echo esc_html__( 'Premium Quality', 'skvn-marine' ); ?></h3>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"skvn-why-card__copy"} -->
		<p class="skvn-why-card__copy"><?php echo esc_html__( 'State-of-the-art processing facility with ISO 22000 standards', 'skvn-marine' ); ?></p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->

	<!-- wp:group {"className":"skvn-why-card skvn-reveal","layout":{"type":"constrained"}} -->
	<div class="wp-block-group skvn-why-card skvn-reveal">
		<!-- wp:image {"url":"<?php echo $skvn_why_choose_icons['globe']; ?>","sizeSlug":"full","linkDestination":"none","className":"skvn-why-card__mark"} -->
		<figure class="wp-block-image size-full skvn-why-card__mark"><img src="<?php echo $skvn_why_choose_icons['globe']; ?>" alt=""/></figure>
		<!-- /wp:image -->

		<!-- wp:heading {"level":3,"className":"skvn-why-card__title"} -->
		<h3 class="wp-block-heading skvn-why-card__title"><?php echo esc_html__( 'Global Compliance', 'skvn-marine' ); ?></h3>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"skvn-why-card__copy"} -->
		<p class="skvn-why-card__copy"><?php echo esc_html__( 'FDA, EU, HACCP, BRC certified for all major markets', 'skvn-marine' ); ?></p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->

	<!-- wp:group {"className":"skvn-why-card skvn-reveal","layout":{"type":"constrained"}} -->
	<div class="wp-block-group skvn-why-card skvn-reveal">
		<!-- wp:image {"url":"<?php echo $skvn_why_choose_icons['trend']; ?>","sizeSlug":"full","linkDestination":"none","className":"skvn-why-card__mark"} -->
		<figure class="wp-block-image size-full skvn-why-card__mark"><img src="<?php echo $skvn_why_choose_icons['trend']; ?>" alt=""/></figure>
		<!-- /wp:image -->

		<!-- wp:heading {"level":3,"className":"skvn-why-card__title"} -->
		<h3 class="wp-block-heading skvn-why-card__title"><?php echo esc_html__( 'Reliable Supply Chain', 'skvn-marine' ); ?></h3>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"skvn-why-card__copy"} -->
		<p class="skvn-why-card__copy"><?php echo esc_html__( '12,000 MT annual capacity with on-time delivery guarantee', 'skvn-marine' ); ?></p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->
</div>
<!-- /wp:group -->
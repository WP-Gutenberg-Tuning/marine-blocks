<?php
/**
 * Title: SKVN Why Choose Us
 * Slug: skvn-marine/why-choose-us
 * Categories: skvn-marine
 * Description: Centered section heading and four reason cards. Icons are theme SVG files in teal-600.
 */

$skvn_why_choose_icons = array(
	'leaf'  => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/leaf.svg' ),
	'medal' => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/medal.svg' ),
	'globe' => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/globe.svg' ),
	'trend' => esc_url( get_stylesheet_directory_uri() . '/assets/images/why-choose/trend.svg' ),
);
?>
<!-- wp:group {"anchor":"about","align":"wide","className":"skvn-section","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide skvn-section" id="about">
	<!-- wp:group {"className":"skvn-section__header--centered","layout":{"type":"constrained"}} -->
	<div class="wp-block-group skvn-section__header--centered">
		<!-- wp:heading {"className":"skvn-section__heading"} -->
		<h2 class="wp-block-heading skvn-section__heading"><?php echo esc_html__( 'Why Choose Us', 'skvn-marine' ); ?></h2>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"skvn-section__lead"} -->
		<p class="skvn-section__lead"><?php echo esc_html__( 'Your trusted partner for premium Vietnamese seafood exports', 'skvn-marine' ); ?></p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->

	<!-- wp:skvn-marine/card-grid {"columns":4,"mobileColumns":1,"gap":"md","cardStyle":"default","inset":"none","contentAlign":"left","equalHeights":true} -->
	<div class="wp-block-skvn-marine-card-grid skvn-card-grid skvn-card-grid--4 skvn-card-grid--mobile-1 skvn-card-grid--inset-none skvn-card-grid--content-left skvn-card-grid--equal-heights">
		<!-- wp:skvn-marine/card {"variant":"default","featured":false,"imageTreatment":"inset","motionPreset":"fade-up","motionTrigger":"on-scroll","motionDevices":{"desktop":true,"tablet":true,"mobile":false}} -->
		<div class="wp-block-skvn-marine-card skvn-card skvn-card--image-inset" data-skvn-motion="fade-up" data-skvn-motion-devices="desktop tablet" data-skvn-motion-trigger="on-scroll">
			<!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"skvn-card__mark"} -->
			<figure class="wp-block-image size-full skvn-card__mark"><img src="<?php echo esc_url( $skvn_why_choose_icons['leaf'] ); ?>" alt="" width="46" height="46"/></figure>
			<!-- /wp:image -->

			<!-- wp:heading {"level":3} -->
			<h3 class="wp-block-heading"><?php echo esc_html__( 'Sustainability', 'skvn-marine' ); ?></h3>
			<!-- /wp:heading -->

			<!-- wp:paragraph -->
			<p><?php echo esc_html__( 'ASC & BAP certified farms with responsible aquaculture practices', 'skvn-marine' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:skvn-marine/card -->

		<!-- wp:skvn-marine/card {"variant":"default","featured":false,"imageTreatment":"inset","motionPreset":"fade-up","motionTrigger":"on-scroll","motionDevices":{"desktop":true,"tablet":true,"mobile":false}} -->
		<div class="wp-block-skvn-marine-card skvn-card skvn-card--image-inset" data-skvn-motion="fade-up" data-skvn-motion-devices="desktop tablet" data-skvn-motion-trigger="on-scroll">
			<!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"skvn-card__mark"} -->
			<figure class="wp-block-image size-full skvn-card__mark"><img src="<?php echo esc_url( $skvn_why_choose_icons['medal'] ); ?>" alt="" width="46" height="46"/></figure>
			<!-- /wp:image -->

			<!-- wp:heading {"level":3} -->
			<h3 class="wp-block-heading"><?php echo esc_html__( 'Premium Quality', 'skvn-marine' ); ?></h3>
			<!-- /wp:heading -->

			<!-- wp:paragraph -->
			<p><?php echo esc_html__( 'State-of-the-art processing facility with ISO 22000 standards', 'skvn-marine' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:skvn-marine/card -->

		<!-- wp:skvn-marine/card {"variant":"default","featured":false,"imageTreatment":"inset","motionPreset":"fade-up","motionTrigger":"on-scroll","motionDevices":{"desktop":true,"tablet":true,"mobile":false}} -->
		<div class="wp-block-skvn-marine-card skvn-card skvn-card--image-inset" data-skvn-motion="fade-up" data-skvn-motion-devices="desktop tablet" data-skvn-motion-trigger="on-scroll">
			<!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"skvn-card__mark"} -->
			<figure class="wp-block-image size-full skvn-card__mark"><img src="<?php echo esc_url( $skvn_why_choose_icons['globe'] ); ?>" alt="" width="46" height="46"/></figure>
			<!-- /wp:image -->

			<!-- wp:heading {"level":3} -->
			<h3 class="wp-block-heading"><?php echo esc_html__( 'Global Compliance', 'skvn-marine' ); ?></h3>
			<!-- /wp:heading -->

			<!-- wp:paragraph -->
			<p><?php echo esc_html__( 'FDA, EU, HACCP, BRC certified for all major markets', 'skvn-marine' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:skvn-marine/card -->

		<!-- wp:skvn-marine/card {"variant":"default","featured":false,"imageTreatment":"inset","motionPreset":"fade-up","motionTrigger":"on-scroll","motionDevices":{"desktop":true,"tablet":true,"mobile":false}} -->
		<div class="wp-block-skvn-marine-card skvn-card skvn-card--image-inset" data-skvn-motion="fade-up" data-skvn-motion-devices="desktop tablet" data-skvn-motion-trigger="on-scroll">
			<!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"skvn-card__mark"} -->
			<figure class="wp-block-image size-full skvn-card__mark"><img src="<?php echo esc_url( $skvn_why_choose_icons['trend'] ); ?>" alt="" width="46" height="46"/></figure>
			<!-- /wp:image -->

			<!-- wp:heading {"level":3} -->
			<h3 class="wp-block-heading"><?php echo esc_html__( 'Reliable Supply Chain', 'skvn-marine' ); ?></h3>
			<!-- /wp:heading -->

			<!-- wp:paragraph -->
			<p><?php echo esc_html__( '12,000 MT annual capacity with on-time delivery guarantee', 'skvn-marine' ); ?></p>
			<!-- /wp:paragraph -->
		</div>
		<!-- /wp:skvn-marine/card -->
	</div>
	<!-- /wp:skvn-marine/card-grid -->
</div>
<!-- /wp:group -->

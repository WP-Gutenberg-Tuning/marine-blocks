<?php
/**
 * Group full-width background.
 *
 * Separates a core/group paint box from its text column. The editor stores
 * skvnFullWidthBackground and sets align to full. This file adds the marker
 * class on the frontend and ships the child-width and block-gap CSS with the
 * plugin. The same sheet is loaded in the editor canvas iframe.
 *
 * @package marine-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const MARINE_BLOCKS_GROUP_FULL_WIDTH_BACKGROUND_CLASS = 'has-skvn-full-width-background';

add_filter( 'render_block_core/group', 'marine_blocks_render_group_full_width_background', 10, 2 );
add_action( 'enqueue_block_assets', 'marine_blocks_enqueue_group_full_width_background_style' );

/**
 * Whether the saved group attribute asks for a full-width background.
 *
 * Sanitize at read. Only a real boolean true, or the integer/string 1 that
 * block JSON can produce, counts. Everything else stays off.
 *
 * @param array<string,mixed> $attrs Block attributes.
 * @return bool
 */
function marine_blocks_is_group_full_width_background( array $attrs ): bool {
	if ( ! array_key_exists( 'skvnFullWidthBackground', $attrs ) ) {
		return false;
	}

	$value = $attrs['skvnFullWidthBackground'];

	return true === $value || 1 === $value || '1' === $value;
}

/**
 * CSS for the marker class.
 *
 * Children use the theme wide token. The group itself only loses its block-gap
 * margin. Alignfull already owns the horizontal canvas margins; this sheet does
 * not set margin-left, margin-right, or margin-inline on the group.
 *
 * @return string
 */
function marine_blocks_group_full_width_background_css(): string {
	$class = MARINE_BLOCKS_GROUP_FULL_WIDTH_BACKGROUND_CLASS;

	/*
	 * Child cap. Core constrained layout is
	 * .is-layout-constrained > :where(:not(.alignleft):not(.alignright):not(.alignfull))
	 * at (0,1,0), with margin-left/right auto !important
	 * (wp-includes/block-supports/layout.php constrained baseStyles).
	 * :not(.is-layout-flex):not(.is-layout-grid) keeps this off rows and stacks.
	 * Flow groups are included, so children do not stretch to the alignfull box.
	 * !important is only on margin-left and margin-right, the properties core locks.
	 * max-width is the wide token, not a stored pixel.
	 *
	 * Group block gap. Background does not paint the margin box. Core applies
	 * :root :where(.is-layout-constrained) > * { margin-block-start: var(--wp--preset--spacing--40) }
	 * at (0,0,1) because :where() adds nothing. A per-container
	 * .wp-container-… > * + * rule is (0,1,0). The marker rule below is (0,2,0)
	 * and sets only margin-block-start and margin-block-end. No padding, no
	 * negative margin, no horizontal reset on the group.
	 */
	return <<<CSS
.wp-block-group.{$class}:not(.is-layout-flex):not(.is-layout-grid) > :where(:not(.alignleft):not(.alignright):not(.alignfull):not(.wp-block-group__inner-container)) {
	max-width: var(--skvn-wide-width, var(--wp--style--global--wide-size));
	margin-left: auto !important;
	margin-right: auto !important;
}
.wp-block-group.{$class}:not(.is-layout-flex):not(.is-layout-grid) > .wp-block-group__inner-container > :where(:not(.alignleft):not(.alignright):not(.alignfull)) {
	max-width: var(--skvn-wide-width, var(--wp--style--global--wide-size));
	margin-left: auto !important;
	margin-right: auto !important;
}
.wp-block-group.{$class} {
	margin-block-start: 0;
	margin-block-end: 0;
}
CSS;
}

/**
 * Enqueue the small feature sheet on its own handle.
 *
 * enqueue_block_assets runs on the frontend and again inside the editor iframe
 * asset collector, which swaps WP_Styles. Gate on the current queue, not a
 * request-static flag, so the iframe still receives the rules.
 *
 * @return void
 */
function marine_blocks_enqueue_group_full_width_background_style(): void {
	if ( wp_style_is( 'skvn-marine-group-full-width-background', 'enqueued' ) ) {
		return;
	}

	$deps = array();
	foreach ( array( 'wp-edit-blocks', 'wp-block-library', 'global-styles' ) as $handle ) {
		if ( wp_style_is( $handle, 'registered' ) || wp_style_is( $handle, 'enqueued' ) ) {
			$deps[] = $handle;
		}
	}

	wp_register_style( 'skvn-marine-group-full-width-background', false, $deps, null );
	wp_enqueue_style( 'skvn-marine-group-full-width-background' );
	wp_add_inline_style(
		'skvn-marine-group-full-width-background',
		marine_blocks_group_full_width_background_css()
	);
}

/**
 * Add the marker class to the group element that carries the background.
 *
 * @param string              $block_content Rendered group HTML.
 * @param array<string,mixed> $block         Block data.
 * @return string
 */
function marine_blocks_render_group_full_width_background( string $block_content, array $block ): string {
	$attrs = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : array();

	if ( ! marine_blocks_is_group_full_width_background( $attrs ) ) {
		return $block_content;
	}

	if ( '' === $block_content || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
		return $block_content;
	}

	$processor = new WP_HTML_Tag_Processor( $block_content );
	if ( ! $processor->next_tag() ) {
		return $block_content;
	}

	$processor->add_class( MARINE_BLOCKS_GROUP_FULL_WIDTH_BACKGROUND_CLASS );
	marine_blocks_enqueue_group_full_width_background_style();

	return $processor->get_updated_html();
}

<?php
/**
 * Core Group Canvas Color — frontend render adapter for Marine Blocks.
 *
 * Loaded only when the group_canvas_color feature is enabled via
 * skvn_core_controls. Hooks render_block_core/group to add the canvas marker
 * class and CSS variable on the .wp-block-group element itself, and enqueues
 * the frontend paint rules via wp_add_inline_style.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter( 'render_block_core/group', 'marine_blocks_render_group_canvas_color', 10, 2 );

/**
 * Enqueue frontend canvas paint rules once per request when a canvas group
 * renders.
 *
 * @return void
 */
function marine_blocks_enqueue_group_canvas_frontend_style(): void {
	static $enqueued = false;

	if ( $enqueued ) {
		return;
	}

	$enqueued = true;

	$deps = array();
	if ( wp_style_is( 'skvn-marine-style', 'registered' ) || wp_style_is( 'skvn-marine-style', 'enqueued' ) ) {
		$deps[] = 'skvn-marine-style';
	}

	wp_register_style(
		'marine-blocks-core-group-canvas',
		false,
		$deps,
		null
	);

	wp_enqueue_style( 'marine-blocks-core-group-canvas' );

	// 100vmax is only the box-shadow spread and clip-path inset that paint the
	// band outside the group box; it is never an element layout width
	// (docs/standards/css-layout-safety-contract.md). clip-path limits the band
	// vertically to the group's own render height. The :not(.has-background)
	// guard keeps the core Background winner inside the box when both colors
	// are set (spec skvn-canvas-color-spec.md §9.3/§13).
	$css = '
.wp-block-group.has-marine-blocks-canvas-color {
	box-shadow: 0 0 0 100vmax var(--marine-blocks-canvas-color);
	clip-path: inset(0 -100vmax);
}
.wp-block-group.has-marine-blocks-canvas-color:not(.has-background) {
	background: var(--marine-blocks-canvas-color);
}';

	wp_add_inline_style( 'marine-blocks-core-group-canvas', $css );
}

/**
 * Allow a theme.json preset slug inside a palette reference.
 *
 * @param string $value Raw slug.
 * @return string Sanitized slug, or empty string when invalid.
 */
function marine_blocks_sanitize_canvas_slug( string $value ): string {
	$slug = strtolower( trim( $value ) );

	if ( 1 === preg_match( '/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $slug ) ) {
		return $slug;
	}

	return '';
}

/**
 * Slugs from the active theme.json palette, read at render time so the list
 * never drifts from the theme.
 *
 * @return array<int,string>
 */
function marine_blocks_canvas_palette_slugs(): array {
	$settings = wp_get_global_settings( array( 'color', 'palette' ) );

	$groups = array( 'theme', 'default', 'user' );
	if ( is_array( $settings ) && isset( $settings['theme'] ) ) {
		$groups = array( 'theme' );
	}

	$slugs = array();
	foreach ( $groups as $group ) {
		$items = is_array( $settings ) ? ( $settings[ $group ] ?? array() ) : array();
		if ( ! is_array( $items ) ) {
			continue;
		}
		foreach ( $items as $item ) {
			if ( is_array( $item ) && isset( $item['slug'] ) && is_string( $item['slug'] ) ) {
				$slug = marine_blocks_sanitize_canvas_slug( $item['slug'] );
				if ( '' !== $slug ) {
					$slugs[ $slug ] = true;
				}
			}
		}
	}

	return array_keys( $slugs );
}

/**
 * Inject the canvas marker class + CSS variable for core/group blocks with a
 * valid palette canvas slug. Class and variable land on the same
 * .wp-block-group element per the block extension contract.
 *
 * @param string $block_content Rendered block HTML.
 * @param array  $block         Block data including attrs.
 * @return string
 */
function marine_blocks_render_group_canvas_color( string $block_content, array $block ): string {
	$attrs = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : array();
	$raw   = isset( $attrs['marineBlocksCanvasColor'] ) && is_string( $attrs['marineBlocksCanvasColor'] )
		? $attrs['marineBlocksCanvasColor']
		: '';

	$slug = marine_blocks_sanitize_canvas_slug( $raw );
	if ( '' === $slug || ! in_array( $slug, marine_blocks_canvas_palette_slugs(), true ) ) {
		return $block_content;
	}

	$marker   = 'has-marine-blocks-canvas-color';
	$css_var  = '--marine-blocks-canvas-color:var(--wp--preset--color--' . $slug . ');';
	$style_attr = $css_var;

	$block_content = preg_replace_callback(
		'/(<div\s+class="([^"]*wp-block-group[^"]*)")(\s+style="([^"]*)")?/i',
		static function ( array $matches ) use ( $style_attr, $marker ): string {
			$classes = $matches[2];

			// Already transformed (e.g. by an earlier pass) — leave unchanged.
			if ( preg_match( '/(^|\s)' . preg_quote( $marker, '/' ) . '(\s|$)/', $classes ) ) {
				return $matches[0];
			}

			$classes .= ' ' . $marker;

			$existing = isset( $matches[4] ) ? $matches[4] : '';
			$merged   = $existing;

			if ( '' !== $merged && ! str_ends_with( rtrim( $merged ), ';' ) ) {
				$merged .= ';';
			}

			$merged .= $style_attr;

			return '<div class="' . esc_attr( $classes ) . '" style="' . esc_attr( $merged ) . '"';
		},
		$block_content,
		1
	);

	marine_blocks_enqueue_group_canvas_frontend_style();

	return $block_content;
}

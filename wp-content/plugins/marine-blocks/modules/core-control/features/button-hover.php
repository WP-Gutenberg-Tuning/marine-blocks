<?php
/**
 * Core Button Hover Colors — frontend render adapter for SKVN Marine Blocks.
 *
 * Loaded only when the button_hover feature is enabled via skvn_core_controls.
 * Hooks render_block_core/button to inject inline CSS custom properties on the
 * wrapper and enqueue shared hover pseudo-class rules.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter( 'render_block_core/button', 'skvn_marine_blocks_render_button_hover', 10, 2 );

/**
 * Enqueue frontend hover rules once per request when a hover button renders.
 *
 * @return void
 */
function skvn_marine_blocks_enqueue_button_hover_frontend_style(): void {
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
		'skvn-marine-core-button-hover',
		false,
		$deps,
		null
	);

	wp_enqueue_style( 'skvn-marine-core-button-hover' );

	// Gated rules: only override the property that was actually configured.
	// has-skvn-button-hover + has-skvn-btn-hover-text/-bg are added by the
	// render filter per-button, so a text-only button never has its background
	// forced (no inherit reset). Rise (has-skvn-btn-hover-rise) moves the hover
	// background onto ::before. Selector carries .wp-element-button to beat WP
	// global-styles (.wp-element-button:hover) and the slider hero base rule.
	// (0,6,0) + !important on color/background ONLY: theme presets lock those
	// channels with !important (HMGP-010) and tie the editor at (0,4,0)
	// (HMGP-009/011). Plans 089/090; contract Quy tắc 1–2. Transition and
	// clip-path stay without !important. :not(.has-skvn-btn-hover-rise) is one
	// extra class on the non-rise background rule.
	$css = '
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-text .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-text .wp-block-button__link.wp-element-button:focus-visible {
	color: var(--skvn-btn-hover-text) !important;
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bg:not(.has-skvn-btn-hover-rise):not(.has-skvn-btn-hover-pop):not(.has-skvn-btn-hover-slide):not(.has-skvn-btn-hover-wipe):not(.has-skvn-btn-hover-bounce) .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bg:not(.has-skvn-btn-hover-rise):not(.has-skvn-btn-hover-pop):not(.has-skvn-btn-hover-slide):not(.has-skvn-btn-hover-wipe):not(.has-skvn-btn-hover-bounce) .wp-block-button__link.wp-element-button:focus-visible {
	background: var(--skvn-btn-hover-bg) !important;
}
.wp-block-button.has-skvn-button-hover:not(.has-skvn-btn-hover-rise):not(.has-skvn-btn-hover-pop):not(.has-skvn-btn-hover-slide):not(.has-skvn-btn-hover-wipe):not(.has-skvn-btn-hover-bounce) .wp-block-button__link {
	transition: color 0.15s ease, background 0.15s ease;
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button {
	position: relative;
	isolation: isolate;
	overflow: hidden;
	transition: color 0.15s ease;
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:focus-visible,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:focus-visible,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:focus-visible,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:focus-visible,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:hover,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link.wp-element-button:focus-visible {
	background: var(--skvn-btn-rest-bg, transparent) !important;
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link::before {
	content: "";
	position: absolute;
	inset: 0;
	z-index: -1;
	pointer-events: none;
	border-radius: inherit;
	background: var(--skvn-btn-hover-bg);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link::before {
	clip-path: inset(100% 0% 0% 0%);
	transition: clip-path 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link:hover::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise.has-skvn-btn-hover-bg .wp-block-button__link:focus-visible::before {
	clip-path: inset(0% 0% 0% 0%);
	transition: clip-path 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link::before {
	transform: scale(0.6);
	transform-origin: center;
	transition: transform 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link:hover::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop.has-skvn-btn-hover-bg .wp-block-button__link:focus-visible::before {
	transform: scale(1);
	transition: transform 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link::before {
	transform: translateX(-100%);
	transform-origin: left center;
	transition: transform 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link:hover::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide.has-skvn-btn-hover-bg .wp-block-button__link:focus-visible::before {
	transform: translateX(0);
	transition: transform 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link::before {
	clip-path: inset(0% 100% 0% 0%);
	transition: clip-path 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link:hover::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe.has-skvn-btn-hover-bg .wp-block-button__link:focus-visible::before {
	clip-path: inset(0% 0% 0% 0%);
	transition: clip-path 600ms var(--skvn-btn-hover-ease, ease-in-out);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link::before {
	transform: scale(0.6);
	transform-origin: center;
	transition: transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link:hover::before,
.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce.has-skvn-btn-hover-bg .wp-block-button__link:focus-visible::before {
	transform: scale(1);
	transition: transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
@media (prefers-reduced-motion: reduce) {
	.wp-block-button.has-skvn-button-hover .wp-block-button__link,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-rise .wp-block-button__link::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop .wp-block-button__link::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide .wp-block-button__link::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe .wp-block-button__link::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce .wp-block-button__link::before {
		transition: none;
	}
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop .wp-block-button__link:hover::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-pop .wp-block-button__link:focus-visible::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce .wp-block-button__link:hover::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-bounce .wp-block-button__link:focus-visible::before {
		transform: scale(1);
	}
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide .wp-block-button__link:hover::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-slide .wp-block-button__link:focus-visible::before {
		transform: translateX(0);
	}
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe .wp-block-button__link:hover::before,
	.wp-block-button.has-skvn-button-hover.has-skvn-btn-hover-wipe .wp-block-button__link:focus-visible::before {
		clip-path: inset(0% 0% 0% 0%);
	}
}';

	wp_add_inline_style( 'skvn-marine-core-button-hover', $css );
}

/**
 * Sanitize a hover background value from the block editor.
 *
 * Strict path: hex color via sanitize_hex_color().
 * Fallback path: trust Gutenberg-emitted patterns (gradient strings, rgb/rgba,
 * WP preset var references) after stripping tags and invalid UTF-8.
 *
 * @param string $value Raw attribute value from PanelColorGradientSettings.
 * @return string Sanitized value, or empty string if unrecognised.
 */
function skvn_marine_blocks_sanitize_hover_bg( string $value ): string {
	if ( '' === $value ) {
		return '';
	}

	$hex = sanitize_hex_color( $value );
	if ( $hex ) {
		return $hex;
	}

	// Minimal sanitize then match known Gutenberg output patterns.
	$clean = trim( wp_check_invalid_utf8( wp_strip_all_tags( $value ) ) );

	if ( preg_match( '/^(?:linear|radial|conic)-gradient\(/i', $clean ) ||
		preg_match( '/^rgba?\(/i', $clean ) ||
		preg_match( '/^var\(--wp--preset--(?:gradient|color)--[\w-]+\)/i', $clean ) ) {
		return $clean;
	}

	return '';
}

/**
 * Allow a theme.json preset slug inside a var() reference.
 *
 * @param string $value Raw slug.
 * @return string
 */
function skvn_marine_blocks_sanitize_preset_slug( string $value ): string {
	$slug = strtolower( trim( $value ) );

	if ( 1 === preg_match( '/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $slug ) ) {
		return $slug;
	}

	return '';
}

/**
 * Animation allowlist. Anything other than rise is no animation.
 *
 * @param mixed $value Raw attribute.
 * @return string
 */
function skvn_marine_blocks_sanitize_hover_animation( $value ): string {
	if ( ! is_string( $value ) ) {
		return '';
	}

	$motions = array( 'rise', 'pop', 'slide', 'wipe', 'bounce' );
	$value   = strtolower( trim( $value ) );

	return in_array( $value, $motions, true ) ? $value : '';
}

/**
 * Easing allowlist for Rise. Anything else is ease-in-out.
 *
 * @param mixed $value Raw attribute.
 * @return string
 */
function skvn_marine_blocks_sanitize_hover_easing( $value ): string {
	if ( ! is_string( $value ) ) {
		return 'ease-in-out';
	}

	$value = strtolower( trim( $value ) );
	if ( in_array( $value, array( 'ease-in', 'ease-out', 'ease-in-out' ), true ) ) {
		return $value;
	}

	return 'ease-in-out';
}

/**
 * Resting background of core/button, read at render.
 *
 * Gradient wins over a flat color. Empty when nothing readable is stored.
 *
 * @param array<string, mixed> $attrs Block attributes.
 * @return string
 */
function skvn_marine_blocks_button_rest_background( array $attrs ): string {
	$style = isset( $attrs['style'] ) && is_array( $attrs['style'] ) ? $attrs['style'] : array();
	$color = isset( $style['color'] ) && is_array( $style['color'] ) ? $style['color'] : array();

	if ( isset( $color['gradient'] ) && is_string( $color['gradient'] ) ) {
		$gradient = skvn_marine_blocks_sanitize_hover_bg( $color['gradient'] );
		if ( '' !== $gradient ) {
			return $gradient;
		}
	}

	if ( isset( $attrs['gradient'] ) && is_string( $attrs['gradient'] ) ) {
		$slug = skvn_marine_blocks_sanitize_preset_slug( $attrs['gradient'] );
		if ( '' !== $slug ) {
			return 'var(--wp--preset--gradient--' . $slug . ')';
		}
	}

	if ( isset( $color['background'] ) && is_string( $color['background'] ) ) {
		$background = skvn_marine_blocks_sanitize_hover_bg( $color['background'] );
		if ( '' !== $background ) {
			return $background;
		}
	}

	if ( isset( $attrs['backgroundColor'] ) && is_string( $attrs['backgroundColor'] ) ) {
		$slug = skvn_marine_blocks_sanitize_preset_slug( $attrs['backgroundColor'] );
		if ( '' !== $slug ) {
			return 'var(--wp--preset--color--' . $slug . ')';
		}
	}

	return '';
}

/**
 * Hover values for render.
 *
 * `style.skvnHover` wins. Copy/Paste styles only carries the core style
 * object, so the editor mirrors hover there. Top-level keys remain for
 * buttons saved before that mirror existed.
 *
 * @param array<string, mixed> $attrs Block attributes.
 * @return array{text:string,background:string,gradient:string,animation:mixed,easing:mixed}
 */
function skvn_marine_blocks_hover_field_source( array $attrs ): array {
	$style = isset( $attrs['style'] ) && is_array( $attrs['style'] ) ? $attrs['style'] : array();
	if ( isset( $style['skvnHover'] ) && is_array( $style['skvnHover'] ) ) {
		$mirror = $style['skvnHover'];
		return array(
			'text'       => isset( $mirror['text'] ) ? (string) $mirror['text'] : '',
			'background' => isset( $mirror['background'] ) ? (string) $mirror['background'] : '',
			'gradient'   => isset( $mirror['gradient'] ) ? (string) $mirror['gradient'] : '',
			'animation'  => $mirror['animation'] ?? '',
			'easing'     => $mirror['easing'] ?? '',
		);
	}

	return array(
		'text'       => isset( $attrs['skvnHoverTextColor'] ) ? (string) $attrs['skvnHoverTextColor'] : '',
		'background' => isset( $attrs['skvnHoverBgColor'] ) ? (string) $attrs['skvnHoverBgColor'] : '',
		'gradient'   => isset( $attrs['skvnHoverBgGradient'] ) ? (string) $attrs['skvnHoverBgGradient'] : '',
		'animation'  => $attrs['skvnHoverAnimation'] ?? '',
		'easing'     => $attrs['skvnHoverEasing'] ?? '',
	);
}

/**
 * Inject inline hover CSS variables for core/button blocks that have hover colors set.
 *
 * @param string $block_content Rendered block HTML.
 * @param array  $block         Block data including attrs.
 * @return string
 */
function skvn_marine_blocks_render_button_hover( string $block_content, array $block ): string {
	$attrs  = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : array();
	$fields = skvn_marine_blocks_hover_field_source( $attrs );
	$hover_text = sanitize_hex_color( $fields['text'] );

	// Gradient and solid color live in separate fields; gradient wins when set.
	$hover_bg_gradient = (string) $fields['gradient'];
	$hover_bg_solid    = (string) $fields['background'];
	$hover_bg_raw      = '' !== $hover_bg_gradient ? $hover_bg_gradient : $hover_bg_solid;
	$hover_bg          = skvn_marine_blocks_sanitize_hover_bg( $hover_bg_raw );

	if ( ! $hover_text && ! $hover_bg ) {
		return $block_content;
	}

	$css_vars = array();
	$markers  = array( 'has-skvn-button-hover' );

	if ( $hover_text ) {
		$css_vars[] = '--skvn-btn-hover-text:' . $hover_text;
		$markers[]  = 'has-skvn-btn-hover-text';
	}
	if ( $hover_bg ) {
		$css_vars[] = '--skvn-btn-hover-bg:' . $hover_bg;
		$markers[]  = 'has-skvn-btn-hover-bg';
	}

	$animation = skvn_marine_blocks_sanitize_hover_animation( $fields['animation'] );
	if ( in_array( $animation, array( 'rise', 'pop', 'slide', 'wipe', 'bounce' ), true ) && $hover_bg ) {
		$markers[] = 'has-skvn-btn-hover-' . $animation;
		if ( 'bounce' !== $animation ) {
			$css_vars[] = '--skvn-btn-hover-ease:' . skvn_marine_blocks_sanitize_hover_easing( $fields['easing'] );
		}
		$rest_bg    = skvn_marine_blocks_button_rest_background( $attrs );
		if ( '' !== $rest_bg ) {
			$css_vars[] = '--skvn-btn-rest-bg:' . $rest_bg;
			$markers[]  = 'has-skvn-btn-rest-bg';
		}
	}

	$style_attr = implode( ';', $css_vars ) . ';';

	$block_content = preg_replace_callback(
		'/(<div\s+class="([^"]*wp-block-button[^"]*)")(\s+style="([^"]*)")?/i',
		static function ( array $matches ) use ( $style_attr, $markers ): string {
			$classes = $matches[2];

			foreach ( $markers as $marker ) {
				if ( ! preg_match( '/(^|\s)' . preg_quote( $marker, '/' ) . '(\s|$)/', $classes ) ) {
					$classes .= ' ' . $marker;
				}
			}

			$existing = isset( $matches[4] ) ? $matches[4] : '';
			$merged   = $existing;

			if ( $merged !== '' && ! str_ends_with( rtrim( $merged ), ';' ) ) {
				$merged .= ';';
			}

			$merged .= $style_attr;

			return '<div class="' . esc_attr( $classes ) . '" style="' . esc_attr( $merged ) . '"';
		},
		$block_content,
		1
	);

	skvn_marine_blocks_enqueue_button_hover_frontend_style();

	return $block_content;
}
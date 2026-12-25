<?php
/**
 * Step Slide overlay PHP read path (plan 099, mocked — no WordPress boot).
 * Run: php tools/tests/step-slide-overlay-php.test.php
 *
 * Calls only the pure helpers. Does not call marine_blocks_render_step_slide().
 */
define( 'ABSPATH', __DIR__ );

require __DIR__ . '/../../wp-content/plugins/marine-blocks/modules/step-slider-render/step-slider-render.php';

$checks = 0;

/**
 * @param bool   $condition Assertion.
 * @param string $message   Label on failure.
 */
function check( $condition, $message ) {
	global $checks;
	if ( ! $condition ) {
		fwrite( STDERR, 'FAIL: ' . $message . PHP_EOL );
		exit( 1 );
	}
	++$checks;
}

/**
 * @param array<string,mixed> $attributes Block attributes.
 * @return array{color:string,text:int,far:int,style?:string}
 */
function resolved( $attributes ) {
	return marine_blocks_resolve_step_overlay( $attributes );
}

$full = resolved( array( 'overlayOpacity' => 100 ) );
check( '#040c14' === $full['color'] && 84 === $full['text'] && 0 === $full['far'], 'no stops, opacity 100 → #040c14 / 84 / 0' );
check(
	'--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:84;--skvn-step-overlay-far:0' === $full['style'],
	'opacity 100 style has the three variables as integers'
);
check( false === strpos( $full['style'], 'opacity:' ), 'style has no opacity:' );
check( false === strpos( $full['style'], 'linear-gradient' ), 'style has no gradient string' );

$missing_opacity = resolved( array() );
check(
	'#040c14' === $missing_opacity['color'] && 84 === $missing_opacity['text'] && 0 === $missing_opacity['far'] && isset( $missing_opacity['style'] ),
	'both stops absent and opacity absent counts as 100'
);

$non_numeric_opacity = resolved( array( 'overlayOpacity' => 'nope' ) );
check( 84 === $non_numeric_opacity['text'] && 0 === $non_numeric_opacity['far'], 'non-numeric opacity counts as 100' );

$scaled = resolved( array( 'overlayOpacity' => 50 ) );
check( 42 === $scaled['text'] && 0 === $scaled['far'], 'no stops, opacity 50 → text 42, far 0' );
check(
	'--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:42;--skvn-step-overlay-far:0' === $scaled['style'],
	'opacity 50 style is integers 42 and 0'
);

$string_opacity = resolved( array( 'overlayOpacity' => '50' ) );
check( 42 === $string_opacity['text'] && 0 === $string_opacity['far'], 'opacity string "50" scales like 50' );

$clamped_high = resolved( array( 'overlayOpacity' => 150 ) );
check( 84 === $clamped_high['text'] && 0 === $clamped_high['far'], 'opacity 150 clamps to 100' );

$zero = resolved( array( 'overlayOpacity' => 0 ) );
check( 0 === $zero['text'] && 0 === $zero['far'] && ! array_key_exists( 'style', $zero ), 'no stops, opacity 0 → no style' );

$clamped_low = resolved( array( 'overlayOpacity' => -5 ) );
check( 0 === $clamped_low['text'] && 0 === $clamped_low['far'] && ! array_key_exists( 'style', $clamped_low ), 'opacity -5 clamps to 0 → no style' );

$one_stop = resolved(
	array(
		'overlayTextOpacity' => 40,
		'overlayOpacity'     => 50,
	)
);
check( 40 === $one_stop['text'] && 0 === $one_stop['far'], 'text 40, far absent, opacity 50 is not applied again' );
check(
	'--skvn-step-overlay-color:#040c14;--skvn-step-overlay-text:40;--skvn-step-overlay-far:0' === $one_stop['style'],
	'present text 40 keeps far default 0 in the style'
);

$both_zero = resolved(
	array(
		'overlayTextOpacity' => 0,
		'overlayFarOpacity'  => 0,
		'overlayOpacity'     => 100,
	)
);
check( 0 === $both_zero['text'] && 0 === $both_zero['far'] && ! array_key_exists( 'style', $both_zero ), 'both stops 0 → no style' );

check( '#040c14' === marine_blocks_normalize_step_overlay_color( 'red' ), 'color red → #040c14' );
check( '#040c14' === marine_blocks_normalize_step_overlay_color( '#gg0000' ), 'color #gg0000 → #040c14' );
check( '#040c14' === marine_blocks_normalize_step_overlay_color( '' ), 'empty color → #040c14' );
check( '#abc' === marine_blocks_normalize_step_overlay_color( '#ABC' ), '#ABC → #abc' );

$bad_color = resolved(
	array(
		'overlayColor'   => 'not a color',
		'overlayOpacity' => 100,
	)
);
check( '#040c14' === $bad_color['color'] && false !== strpos( $bad_color['style'], '--skvn-step-overlay-color:#040c14;' ), 'invalid color in resolve stays #040c14' );

$short_hex = resolved(
	array(
		'overlayColor'   => '#ABC',
		'overlayOpacity' => 100,
	)
);
check( '#abc' === $short_hex['color'] && false !== strpos( $short_hex['style'], '--skvn-step-overlay-color:#abc;' ), '#ABC in resolve is lowercase #abc' );

$saved_zero = resolved(
	array(
		'overlayTextOpacity' => 0,
		'overlayOpacity'     => 50,
	)
);
check(
	0 === $saved_zero['text'] && 0 === $saved_zero['far'] && ! array_key_exists( 'style', $saved_zero ),
	'integer 0 is a saved stop, not absent'
);

$string_stop = resolved(
	array(
		'overlayTextOpacity' => '40',
		'overlayOpacity'     => 50,
	)
);
check( 40 === $string_stop['text'] && 0 === $string_stop['far'], 'string "40" is stop 40 and is not scaled' );

$out_of_range = resolved(
	array(
		'overlayTextOpacity' => 120,
		'overlayOpacity'     => 50,
	)
);
check( 84 === $out_of_range['text'] && 0 === $out_of_range['far'], 'text 120 falls back to 84 and is not scaled' );

$negative = resolved(
	array(
		'overlayTextOpacity' => 40,
		'overlayFarOpacity'  => -1,
		'overlayOpacity'     => 50,
	)
);
check( 40 === $negative['text'] && 0 === $negative['far'], 'far -1 falls back to 0' );

$slug = resolved(
	array(
		'overlayColor'   => 'Primary',
		'overlayOpacity' => 100,
	)
);
check( 'var(--wp--preset--color--primary)' === $slug['color'], 'slug Primary becomes the preset variable' );
check(
	false !== strpos( $slug['style'], '--skvn-step-overlay-color:var(--wp--preset--color--primary);' ),
	'slug style keeps the preset variable'
);

$custom_wins = resolved(
	array(
		'customOverlayColor' => '#112233',
		'overlayColor'       => 'primary',
		'overlayOpacity'     => 100,
	)
);
check( '#112233' === $custom_wins['color'], 'custom hex wins over a slug' );

$legacy_hex = resolved(
	array(
		'overlayColor'   => '#0AF',
		'overlayOpacity' => 100,
	)
);
check( '#0af' === $legacy_hex['color'], 'legacy hex in overlayColor stays a hex' );

echo $checks . ' checks passed (step slide overlay helpers only).' . PHP_EOL;

<?php
/** 3α model test — transparent fill class only when the slide has no background image. Mirrors src/slide/fill.ts and marine_blocks_should_apply_fill_transparent(). */
define( 'ABSPATH', __DIR__ );
function check_fill( $ok, $message ) {
	if ( ! $ok ) { throw new RuntimeException( $message ); }
	echo 'PASS ' . $message . PHP_EOL;
}
require __DIR__ . '/../../wp-content/plugins/marine-blocks/modules/slider-render/slider-render.php';

$cases = array(
	// [mode, has_image, expected class]
	array( 'transparent', true, false, 'transparent with image does not add fill-transparent class' ),
	array( 'transparent', false, true, 'transparent without image keeps fill-transparent class' ),
	array( 'custom', true, false, 'custom fill is unaffected by 3α guard' ),
	array( 'default', true, false, 'default fill is unaffected by 3α guard' ),
	array( '', false, false, 'empty mode normalizes to default' ),
);
foreach ( $cases as $case ) {
	$mode = $case[0] ? marine_blocks_normalize_slide_fill_mode( $case[0] ) : $case[0];
	check_fill( marine_blocks_should_apply_fill_transparent( $mode, $case[1] ) === $case[2], $case[3] );
}
echo '5 hero fill-transparent model checks passed (mocked only).' . PHP_EOL;

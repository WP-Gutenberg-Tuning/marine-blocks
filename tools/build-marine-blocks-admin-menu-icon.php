<?php
/**
 * Regenerate wp-admin menu icon from docs/ideations/icon logo/Page 1.svg
 *
 * Source canvas 512×512 with ~10px padding (human crop). Menu slot: 20×20, same padding ratio.
 */

$repo   = dirname( __DIR__ );
$src    = $repo . '/docs/ideations/icon logo/Page 1.svg';
$out    = $repo . '/wp-content/plugins/marine-blocks/assets/icons/marine-blocks-admin-menu-20.svg';

$src_svg = file_get_contents( $src );
if ( false === $src_svg ) {
	fwrite( STDERR, "Missing source: $src\n" );
	exit( 1 );
}

preg_match_all( '/<path[^>]*\bfill="[^"]*"[^>]*\bd="([^"]+)"[^>]*>|<path[^>]*\bd="([^"]+)"[^>]*\bfill="[^"]*"[^>]*>/', $src_svg, $m );
$paths = array();
foreach ( $m[1] as $i => $d1 ) {
	$paths[] = '' !== $d1 ? $d1 : $m[2][ $i ];
}
$paths = array_filter( $paths );

if ( count( $paths ) < 1 ) {
	fwrite( STDERR, "No paths found in source\n" );
	exit( 1 );
}

$group_transform = 'translate(-1.0519667,-2.0153531)';
if ( preg_match( '/<g[^>]*\bid="g5"[^>]*transform="([^"]+)"/', $src_svg, $gm ) ) {
	$group_transform = $gm[1];
}

$canvas     = 512;
$pad_source = 10;
$out_size   = 20;
$pad_out    = $pad_source * ( $out_size / $canvas );
$scale      = ( $out_size - 2 * $pad_out ) / $canvas;

$inner = '';
foreach ( $paths as $d ) {
	$inner .= '<path fill="currentColor" d="' . $d . '"/>';
}

$svg = '<?xml version="1.0" encoding="UTF-8"?>'
	. '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">'
	. '<g transform="translate(' . $pad_out . ' ' . $pad_out . ') scale(' . $scale . ')">'
	. '<g transform="' . htmlspecialchars( $group_transform, ENT_QUOTES, 'UTF-8' ) . '">'
	. $inner
	. '</g></g></svg>';

file_put_contents( $out, $svg );
echo 'paths: ' . count( $paths ) . "\n";
echo "pad_out: $pad_out scale: $scale group: $group_transform\n";
echo "wrote: $out (" . strlen( $svg ) . " bytes)\n";
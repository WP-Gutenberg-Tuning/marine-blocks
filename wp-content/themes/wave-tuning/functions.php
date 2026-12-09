<?php
/**
 * Wave Tuning child theme functions.
 *
 * @package Wave_Tuning
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wave_tuning_includes = array(
	'inc/setup.php',
	'inc/enqueue.php',
	'inc/page-display-controls.php',
);

foreach ( $wave_tuning_includes as $wave_tuning_include ) {
	$wave_tuning_path = get_stylesheet_directory() . '/' . $wave_tuning_include;

	if ( file_exists( $wave_tuning_path ) ) {
		require $wave_tuning_path;
	}
}

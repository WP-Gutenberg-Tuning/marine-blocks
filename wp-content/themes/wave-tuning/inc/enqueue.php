<?php
/**
 * Asset loading for Wave Tuning.
 *
 * Parent registers ipsum-style on the default priority. This callback runs at 11.
 *
 * @package Wave_Tuning
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_enqueue_scripts', 'wave_tuning_enqueue_assets', 11 );

/**
 * Enqueue the child stylesheet and the reveal runtime.
 *
 * @return void
 */
function wave_tuning_enqueue_assets() {
	$theme_dir = get_stylesheet_directory();
	$theme_uri = get_stylesheet_directory_uri();
	$style_path = $theme_dir . '/style.css';

	if ( file_exists( $style_path ) ) {
		wp_enqueue_style(
			'wave-tuning-style',
			$theme_uri . '/style.css',
			array( 'ipsum-style' ),
			filemtime( $style_path )
		);
	}

	$animations_path = $theme_dir . '/assets/js/animations.js';

	if ( ! file_exists( $animations_path ) ) {
		return;
	}

	wp_enqueue_script(
		'wave-tuning-animations',
		$theme_uri . '/assets/js/animations.js',
		array(),
		filemtime( $animations_path ),
		true
	);

	wp_set_script_translations( 'wave-tuning-animations', 'wave-tuning' );
}

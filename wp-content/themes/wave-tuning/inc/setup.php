<?php
/**
 * Theme setup for Wave Tuning.
 *
 * @package Wave_Tuning
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'after_setup_theme', 'wave_tuning_setup' );
add_action( 'init', 'wave_tuning_register_pattern_categories' );

/**
 * Load the child theme text domain.
 *
 * @return void
 */
function wave_tuning_setup() {
	load_theme_textdomain( 'wave-tuning', get_stylesheet_directory() . '/languages' );
}

/**
 * Register the Wave Tuning block pattern category.
 *
 * @return void
 */
function wave_tuning_register_pattern_categories() {
	register_block_pattern_category(
		'wave-tuning',
		array(
			'label' => esc_html__( 'Wave Tuning', 'wave-tuning' ),
		)
	);
}

<?php
/**
 * Marine Block Enhancer: per-product Trust overrides.
 *
 * @package marine-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const MARINE_BLOCKS_PRODUCT_SUMMARY_META = '_skvn_product_summary';

add_action( 'init', 'marine_blocks_register_product_summary_meta' );
add_action( 'add_meta_boxes', 'marine_blocks_product_summary_meta_box' );
add_action( 'save_post_product', 'marine_blocks_product_summary_save', 10, 2 );
add_action( 'admin_enqueue_scripts', 'marine_blocks_product_summary_admin_assets' );

/**
 * Register the per-product summary meta for REST and classic saves.
 *
 * @return void
 */
function marine_blocks_register_product_summary_meta() {
	if ( ! post_type_exists( 'product' ) ) {
		return;
	}

	register_post_meta(
		'product',
		MARINE_BLOCKS_PRODUCT_SUMMARY_META,
		array(
			'type'              => 'object',
			'single'            => true,
			'show_in_rest'      => array(
				'schema' => array(
					'type'                 => 'object',
					'additionalProperties' => false,
					'properties'           => array(
						'trustBackground' => array(
							'type' => 'string',
						),
						'trustText'       => array(
							'type' => 'string',
						),
						'badges'          => array(
							'type'     => 'array',
							'maxItems' => 3,
							'items'    => array(
								'type'                 => 'object',
								'additionalProperties' => false,
								'properties'           => array(
									'icon' => array(
										'type' => 'string',
									),
									'text' => array(
										'type' => 'string',
									),
								),
							),
						),
					),
				),
			),
			'auth_callback'     => static function ( $allowed, $meta_key, $post_id ) {
				unset( $allowed, $meta_key );
				return current_user_can( 'edit_post', $post_id );
			},
			'sanitize_callback' => 'marine_blocks_sanitize_product_summary_meta',
		)
	);
}

/**
 * Sanitize the per-product summary meta. Only keys with a real override survive.
 *
 * @param mixed $meta Raw meta value.
 * @return array<string,mixed>
 */
function marine_blocks_sanitize_product_summary_meta( $meta ) {
	$clean = array();
	if ( ! is_array( $meta ) ) {
		return $clean;
	}

	$slugs = marine_blocks_pdp_related_action_color_slugs();
	foreach ( array( 'trustBackground', 'trustText' ) as $key ) {
		$slug = isset( $meta[ $key ] ) && is_string( $meta[ $key ] ) ? sanitize_key( $meta[ $key ] ) : '';
		if ( '' !== $slug && in_array( $slug, $slugs, true ) ) {
			$clean[ $key ] = $slug;
		}
	}

	if ( ! empty( $meta['customBadges'] ) || array_key_exists( 'badges', $meta ) ) {
		$clean['badges'] = marine_blocks_sanitize_product_summary_badges( $meta['badges'] ?? array() );
	}

	return $clean;
}

/**
 * Sanitize a badge list. Empty text drops the pair. Maximum 3.
 *
 * @param mixed $raw Raw badge rows.
 * @return array<int,array{icon:string,text:string}>
 */
function marine_blocks_sanitize_product_summary_badges( $raw ) {
	$badges = array();
	if ( ! is_array( $raw ) ) {
		return $badges;
	}

	foreach ( $raw as $badge ) {
		if ( ! is_array( $badge ) ) {
			continue;
		}
		$icon = isset( $badge['icon'] ) && is_string( $badge['icon'] ) ? mb_substr( sanitize_text_field( $badge['icon'] ), 0, 16 ) : '';
		$text = isset( $badge['text'] ) && is_string( $badge['text'] ) ? mb_substr( sanitize_text_field( $badge['text'] ), 0, 80 ) : '';
		if ( '' === $text ) {
			continue;
		}
		$badges[] = array(
			'icon' => $icon,
			'text' => $text,
		);
		if ( count( $badges ) >= 3 ) {
			break;
		}
	}

	return $badges;
}

/**
 * Resolve the per-product summary overrides for rendering.
 *
 * @param int $product_id Product post ID.
 * @return array<string,mixed>
 */
function marine_blocks_get_product_summary( $product_id ) {
	$product_id = absint( $product_id );
	if ( $product_id < 1 ) {
		return array();
	}

	$meta = get_post_meta( $product_id, MARINE_BLOCKS_PRODUCT_SUMMARY_META, true );
	if ( ! is_array( $meta ) || array() === $meta ) {
		return array();
	}

	return marine_blocks_sanitize_product_summary_meta( $meta );
}

/**
 * Marine Block Enhancer meta box on products. Shown in classic and block editor.
 *
 * @return void
 */
function marine_blocks_product_summary_meta_box() {
	$callback_args = array();
	if ( function_exists( 'use_block_editor_for_post_type' ) && use_block_editor_for_post_type( 'product' ) ) {
		$callback_args['__back_compat_meta_box'] = true;
	}

	add_meta_box(
		'marine-block-enhancer',
		__( 'Marine Block Enhancer', 'marine-blocks' ),
		'marine_blocks_product_summary_meta_box_render',
		'product',
		'normal',
		'default',
		$callback_args
	);
}

/**
 * Render the Enhancer meta box with the Trust tab.
 *
 * @param WP_Post $post Product post.
 * @return void
 */
function marine_blocks_product_summary_meta_box_render( $post ) {
	wp_nonce_field( 'marine_blocks_product_summary', 'marine_blocks_product_summary_nonce' );

	$meta   = get_post_meta( $post->ID, MARINE_BLOCKS_PRODUCT_SUMMARY_META, true );
	$stored = is_array( $meta ) ? $meta : array();
	$custom = array_key_exists( 'badges', $stored );
	$badges = $custom && isset( $stored['badges'] ) && is_array( $stored['badges'] ) ? array_values( $stored['badges'] ) : array();
	$rows   = array();
	for ( $i = 0; $i < 3; $i++ ) {
		$rows[] = array(
			'icon' => isset( $badges[ $i ]['icon'] ) && is_string( $badges[ $i ]['icon'] ) ? $badges[ $i ]['icon'] : '',
			'text' => isset( $badges[ $i ]['text'] ) && is_string( $badges[ $i ]['text'] ) ? $badges[ $i ]['text'] : '',
		);
	}

	$options = array(
		array(
			'label' => __( 'Site default', 'marine-blocks' ),
			'value' => '',
		),
	);
	foreach ( array_values( array_filter( marine_blocks_pdp_related_action_color_slugs() ) ) as $slug ) {
		$options[] = array(
			'label' => $slug,
			'value' => $slug,
		);
	}

	$data = array(
		'bg'      => isset( $stored['trustBackground'] ) && is_string( $stored['trustBackground'] ) ? $stored['trustBackground'] : '',
		'text'    => isset( $stored['trustText'] ) && is_string( $stored['trustText'] ) ? $stored['trustText'] : '',
		'custom'  => $custom,
		'badges'  => $rows,
		'options' => $options,
		'labels'  => array(
			'layout'     => __( 'Layout', 'marine-blocks' ),
			'visibility' => __( 'Visibility', 'marine-blocks' ),
			'trust'      => __( 'Trust', 'marine-blocks' ),
			'related'    => __( 'Related', 'marine-blocks' ),
			'underDev'   => __( 'Under development.', 'marine-blocks' ),
			'group'  => __( 'Trust signals', 'marine-blocks' ),
			'hint'   => __( 'Quote URL, contact URL, autoplay and button labels are edited later for the whole site.', 'marine-blocks' ),
			'bg'     => __( 'Background color', 'marine-blocks' ),
			'text'   => __( 'Text color', 'marine-blocks' ),
			'custom' => __( 'Custom badges', 'marine-blocks' ),
			'max'    => __( 'A pair without text is dropped. Maximum 3 badges.', 'marine-blocks' ),
			'icon'   => __( 'Badge %d icon', 'marine-blocks' ),
			'label'  => __( 'Badge %d text', 'marine-blocks' ),
		),
	);

	echo '<div id="marine-blocks-enhancer"></div>';
	echo '<script type="application/json" id="marine-blocks-enhancer-data">' . wp_json_encode( $data ) . '</script>';
}

/**
 * Save the Enhancer meta box submission.
 *
 * @param int     $post_id Post ID.
 * @param WP_Post $post    Post object.
 * @return void
 */
function marine_blocks_product_summary_save( $post_id, $post ) {
	unset( $post );
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! isset( $_POST['marine_blocks_product_summary_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['marine_blocks_product_summary_nonce'] ) ), 'marine_blocks_product_summary' ) ) {
		return;
	}
	if ( ! isset( $_POST['marine_blocks_product_summary_present'] ) ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$raw = array(
		'trustBackground' => isset( $_POST['marine_blocks_product_summary_bg'] ) && is_string( $_POST['marine_blocks_product_summary_bg'] ) ? sanitize_text_field( wp_unslash( $_POST['marine_blocks_product_summary_bg'] ) ) : '',
		'trustText'       => isset( $_POST['marine_blocks_product_summary_text'] ) && is_string( $_POST['marine_blocks_product_summary_text'] ) ? sanitize_text_field( wp_unslash( $_POST['marine_blocks_product_summary_text'] ) ) : '',
	);

	if ( isset( $_POST['marine_blocks_product_summary_custom'] ) ) {
		$raw['customBadges'] = true;
		$raw['badges']       = isset( $_POST['marine_blocks_product_summary_badges'] ) && is_array( $_POST['marine_blocks_product_summary_badges'] ) ? wp_unslash( $_POST['marine_blocks_product_summary_badges'] ) : array();
	}

	update_post_meta( $post_id, MARINE_BLOCKS_PRODUCT_SUMMARY_META, marine_blocks_sanitize_product_summary_meta( $raw ) );
}

/**
 * Enqueue the Enhancer admin CSS on product edit screens only.
 *
 * @param string $hook_suffix Current admin page hook.
 * @return void
 */
function marine_blocks_product_summary_admin_assets( $hook_suffix ) {
	if ( ! in_array( $hook_suffix, array( 'post.php', 'post-new.php' ), true ) ) {
		return;
	}
	$screen = get_current_screen();
	if ( ! $screen || 'product' !== $screen->post_type ) {
		return;
	}

	$css = MARINE_BLOCKS_PLUGIN_DIR . '/modules/product-summary/enhancer-admin.css';
	wp_enqueue_style(
		'marine-blocks-enhancer-admin',
		plugins_url( 'modules/product-summary/enhancer-admin.css', MARINE_BLOCKS_PLUGIN_FILE ),
		array( 'wp-components' ),
		file_exists( $css ) ? (string) filemtime( $css ) : '0.1.0'
	);

	$js = MARINE_BLOCKS_PLUGIN_DIR . '/modules/product-summary/enhancer-admin.js';
	wp_enqueue_script(
		'marine-blocks-enhancer-admin',
		plugins_url( 'modules/product-summary/enhancer-admin.js', MARINE_BLOCKS_PLUGIN_FILE ),
		array( 'wp-element', 'wp-components', 'wp-i18n' ),
		file_exists( $js ) ? (string) filemtime( $js ) : '0.1.0',
		true
	);
}

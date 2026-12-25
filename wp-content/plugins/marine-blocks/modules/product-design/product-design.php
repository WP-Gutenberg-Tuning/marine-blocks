<?php
/**
 * Per-product page design meta and resolve getter.
 *
 * @package marine-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const MARINE_BLOCKS_PRODUCT_DESIGN_META = '_skvn_product_design';

add_action( 'init', 'marine_blocks_register_product_design_meta' );
add_action( 'add_meta_boxes', 'marine_blocks_product_design_meta_box' );
add_action( 'save_post_product', 'marine_blocks_product_design_save_classic', 10, 2 );

/**
 * Register product design post meta for the block editor REST API.
 *
 * @return void
 */
function marine_blocks_register_product_design_meta() {
	if ( ! post_type_exists( 'product' ) ) {
		return;
	}

	register_post_meta(
		'product',
		MARINE_BLOCKS_PRODUCT_DESIGN_META,
		array(
			'type'              => 'object',
			'single'            => true,
			'show_in_rest'      => array(
				'schema' => array(
					'type'                 => 'object',
					'additionalProperties' => false,
					'properties'           => marine_blocks_product_design_rest_schema_properties(),
				),
			),
			'auth_callback'     => static function ( $allowed, $meta_key, $post_id ) {
				unset( $allowed, $meta_key );
				return current_user_can( 'edit_post', $post_id );
			},
			'sanitize_callback' => 'marine_blocks_sanitize_product_design_meta',
		)
	);
}

/**
 * REST schema properties for product design meta.
 *
 * @return array<string,array<string,mixed>>
 */
function marine_blocks_product_design_rest_schema_properties() {
	$props = array(
		'override' => array(
			'type' => 'boolean',
		),
	);
	$enums = array(
		'columns'    => array( 'gallery-left', 'gallery-right', 'stacked' ),
		'ratio'      => array( '1-1', '3-2', '2-3' ),
		'width'      => array( 'wide', 'content' ),
		'titleScale' => array( 'current', 'h2', 'h3', 'h4' ),
		'summaryGap' => array( 'current', 'tight', 'loose' ),
		'specs'      => array( 'default', 'compact' ),
		'ctaStyle'   => array( 'current', 'primary' ),
	);
	foreach ( marine_blocks_get_default_product_design() as $key => $default ) {
		if ( 'override' === $key ) {
			continue;
		}
		if ( str_starts_with( $key, 'show' ) ) {
			$props[ $key ] = array( 'type' => 'boolean' );
		} elseif ( isset( $enums[ $key ] ) ) {
			$props[ $key ] = array(
				'type' => 'string',
				'enum' => $enums[ $key ],
			);
		}
	}
	return $props;
}

/**
 * Resolve effective product page design for rendering.
 *
 * @param int $product_id Product post ID.
 * @return array<string,mixed>
 */
function marine_blocks_get_product_design( $product_id ) {
	$site = marine_blocks_sanitize_product_design(
		get_option( MARINE_BLOCKS_PRODUCT_DESIGN_OPTION, array() )
	);

	$product_id = absint( $product_id );
	if ( $product_id < 1 ) {
		return $site;
	}

	$meta = get_post_meta( $product_id, MARINE_BLOCKS_PRODUCT_DESIGN_META, true );
	if ( ! is_array( $meta ) || ! marine_blocks_sanitize_product_design_bool( $meta['override'] ?? false ) ) {
		return $site;
	}

	return marine_blocks_sanitize_product_design( $meta );
}

/**
 * Classic editor meta box when the block editor is off for products.
 *
 * @return void
 */
function marine_blocks_product_design_meta_box() {
	if ( function_exists( 'use_block_editor_for_post_type' ) && use_block_editor_for_post_type( 'product' ) ) {
		return;
	}

	add_meta_box(
		'skvn-product-design',
		__( 'Product page', 'marine-blocks' ),
		'marine_blocks_product_design_meta_box_render',
		'product',
		'side',
		'default'
	);
}

/**
 * Render classic product design meta box.
 *
 * @param WP_Post $post Product post.
 * @return void
 */
function marine_blocks_product_design_meta_box_render( $post ) {
	wp_nonce_field( 'skvn_product_design_nonce', 'skvn_product_design_nonce' );
	$meta    = get_post_meta( $post->ID, MARINE_BLOCKS_PRODUCT_DESIGN_META, true );
	$stored  = is_array( $meta ) ? $meta : array( 'override' => false );
	$enabled = ! empty( $stored['override'] );
	$design  = $enabled ? marine_blocks_sanitize_product_design( $stored ) : marine_blocks_get_default_product_design();

	marine_blocks_product_design_classic_fields( $design, $enabled, 'skvn_product_design_' );
}

/**
 * Output shared classic fields.
 *
 * @param array<string,mixed> $design  Design values.
 * @param bool                $enabled Whether override is on.
 * @param string              $prefix  Field name prefix.
 * @return void
 */
function marine_blocks_product_design_classic_fields( array $design, bool $enabled, string $prefix ) {
	$disabled = $enabled ? '' : ' disabled="disabled"';
	?>
	<p>
		<label>
			<input type="checkbox" name="<?php echo esc_attr( $prefix ); ?>override" value="1" <?php checked( $enabled ); ?> />
			<?php esc_html_e( 'Override this product', 'marine-blocks' ); ?>
		</label>
	</p>
	<?php if ( ! $enabled ) : ?>
		<p><?php esc_html_e( 'Using the site default.', 'marine-blocks' ); ?></p>
	<?php endif; ?>
	<?php
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $disabled is a fixed attribute fragment.
	echo marine_blocks_product_design_classic_controls_html( $design, $prefix, $disabled );
}

/**
 * Build classic control markup.
 *
 * @param array<string,mixed> $design   Values.
 * @param string              $prefix   Name prefix.
 * @param string              $disabled Disabled attribute fragment.
 * @return string
 */
function marine_blocks_product_design_classic_controls_html( array $design, string $prefix, string $disabled ) {
	ob_start();
	$selects = array(
		'columns'    => array(
			'label'   => __( 'Columns', 'marine-blocks' ),
			'options' => array(
				'gallery-left'  => __( 'Gallery left', 'marine-blocks' ),
				'gallery-right' => __( 'Gallery right', 'marine-blocks' ),
				'stacked'       => __( 'Stacked', 'marine-blocks' ),
			),
		),
		'ratio'      => array(
			'label'   => __( 'Column ratio', 'marine-blocks' ),
			'options' => array( '1-1' => '1:1', '3-2' => '3:2', '2-3' => '2:3' ),
		),
		'width'      => array(
			'label'   => __( 'Width', 'marine-blocks' ),
			'options' => array(
				'wide'    => __( 'Wide', 'marine-blocks' ),
				'content' => __( 'Content', 'marine-blocks' ),
			),
		),
		'titleScale' => array(
			'label'   => __( 'Title size', 'marine-blocks' ),
			'options' => array(
				'current' => __( 'Current', 'marine-blocks' ),
				'h2'      => __( 'Heading 2', 'marine-blocks' ),
				'h3'      => __( 'Heading 3', 'marine-blocks' ),
				'h4'      => __( 'Heading 4', 'marine-blocks' ),
			),
		),
		'summaryGap' => array(
			'label'   => __( 'Column gap', 'marine-blocks' ),
			'options' => array(
				'current' => __( 'Current', 'marine-blocks' ),
				'tight'   => __( 'Tight', 'marine-blocks' ),
				'loose'   => __( 'Loose', 'marine-blocks' ),
			),
		),
		'specs'      => array(
			'label'   => __( 'Specifications', 'marine-blocks' ),
			'options' => array(
				'default' => __( 'Default', 'marine-blocks' ),
				'compact' => __( 'Compact', 'marine-blocks' ),
			),
		),
		'ctaStyle'   => array(
			'label'   => __( 'Quote button style', 'marine-blocks' ),
			'options' => array(
				'current' => __( 'Current', 'marine-blocks' ),
				'primary' => __( 'Primary', 'marine-blocks' ),
			),
		),
	);
	foreach ( $selects as $key => $field ) {
		echo '<p><label for="' . esc_attr( $prefix . $key ) . '">' . esc_html( $field['label'] ) . '</label><br />';
		echo '<select id="' . esc_attr( $prefix . $key ) . '" name="' . esc_attr( $prefix . $key ) . '"' . $disabled . '>';
		foreach ( $field['options'] as $value => $label ) {
			echo '<option value="' . esc_attr( $value ) . '"' . selected( $design[ $key ] ?? '', $value, false ) . '>' . esc_html( $label ) . '</option>';
		}
		echo '</select></p>';
	}
	$toggles = array(
		'showGallery' => __( 'Show gallery', 'marine-blocks' ),
		'showPrice'   => __( 'Show price', 'marine-blocks' ),
		'showExcerpt' => __( 'Show excerpt', 'marine-blocks' ),
		'showMeta'    => __( 'Show product meta', 'marine-blocks' ),
		'showTabs'    => __( 'Show tabs', 'marine-blocks' ),
		'showTrust'   => __( 'Show trust signals', 'marine-blocks' ),
		'showContact' => __( 'Show contact link', 'marine-blocks' ),
		'showQuote'   => __( 'Show quote button', 'marine-blocks' ),
	);
	foreach ( $toggles as $key => $label ) {
		$checked = ! empty( $design[ $key ] ) ? ' checked="checked"' : '';
		echo '<p><label><input type="checkbox" name="' . esc_attr( $prefix . $key ) . '" value="1"' . $checked . $disabled . ' /> ' . esc_html( $label ) . '</label></p>';
	}
	return (string) ob_get_clean();
}

/**
 * Save classic meta box submission.
 *
 * @param int     $post_id Post ID.
 * @param WP_Post $post    Post object.
 * @return void
 */
function marine_blocks_product_design_save_classic( $post_id, $post ) {
	unset( $post );
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! isset( $_POST['skvn_product_design_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['skvn_product_design_nonce'] ) ), 'skvn_product_design_nonce' ) ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$prefix   = 'skvn_product_design_';
	$override = isset( $_POST[ $prefix . 'override' ] );
	if ( ! $override ) {
		update_post_meta( $post_id, MARINE_BLOCKS_PRODUCT_DESIGN_META, array( 'override' => false ) );
		return;
	}

	$raw = array( 'override' => true );
	foreach ( array_keys( marine_blocks_get_default_product_design() ) as $key ) {
		if ( str_starts_with( $key, 'show' ) ) {
			$raw[ $key ] = isset( $_POST[ $prefix . $key ] );
		} elseif ( isset( $_POST[ $prefix . $key ] ) && is_string( $_POST[ $prefix . $key ] ) ) {
			$raw[ $key ] = sanitize_text_field( wp_unslash( $_POST[ $prefix . $key ] ) );
		}
	}

	update_post_meta( $post_id, MARINE_BLOCKS_PRODUCT_DESIGN_META, marine_blocks_sanitize_product_design_meta( $raw ) );
}

<?php
/**
 * Image upload SEO — title and alt for new image attachments.
 *
 * Option skvn_image_upload_seo (autoload off): enabled 0|1, prefix string.
 * A missing option reads as enabled 1 and prefix ''.
 *
 * @package marine_blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const MARINE_BLOCKS_IMAGE_UPLOAD_SEO_OPTION     = 'skvn_image_upload_seo';
const MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PREFIX_MAX = 80;
const MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PENDING    = '_skvn_image_upload_seo_pending';

add_action( 'admin_menu', 'marine_blocks_seo_settings_menu' );
add_action( 'admin_init', 'marine_blocks_register_seo_settings' );
add_action( 'after_setup_theme', 'marine_blocks_remove_legacy_image_alt_action' );
add_filter( 'wp_insert_attachment_data', 'marine_blocks_filter_image_upload_attachment_data', 10, 4 );
add_action( 'add_attachment', 'marine_blocks_mark_image_upload_seo_pending' );
add_filter( 'wp_generate_attachment_metadata', 'marine_blocks_apply_image_upload_seo_alt', 10, 2 );

/**
 * Remove the theme alt callback when an older theme still registers it.
 *
 * Theme setup includes that callback before after_setup_theme. plugins_loaded
 * is too early because the plugin loads before the theme.
 *
 * @return void
 */
function marine_blocks_remove_legacy_image_alt_action() {
	if ( function_exists( 'skvn_marine_auto_set_image_alt_from_title' ) ) {
		remove_action( 'add_attachment', 'skvn_marine_auto_set_image_alt_from_title' );
	}
}

/**
 * Defaults used when the option row is missing.
 *
 * Enabled stays on so the first read, before Save, matches the old theme.
 *
 * @return array{enabled: int, prefix: string}
 */
function marine_blocks_default_image_upload_seo() {
	return array(
		'enabled' => 1,
		'prefix'  => '',
	);
}

/**
 * Register the SEO submenu under SKVN Marine.
 *
 * @return void
 */
function marine_blocks_seo_settings_menu() {
	add_submenu_page(
		'skvn-marine',
		esc_html__( 'SEO', 'marine-blocks' ),
		esc_html__( 'SEO', 'marine-blocks' ),
		'manage_options',
		'skvn-marine-seo',
		'marine_blocks_render_seo_settings_page'
	);
}

/**
 * Register the image-upload option.
 *
 * register_setting() has no autoload argument; autoload is forced off at write
 * time with update_option( …, false ). The default is enabled with an empty
 * prefix so a read before Save is not treated as off.
 *
 * @return void
 */
function marine_blocks_register_seo_settings() {
	register_setting(
		'marine_blocks_seo_settings',
		MARINE_BLOCKS_IMAGE_UPLOAD_SEO_OPTION,
		array(
			'type'              => 'array',
			'sanitize_callback' => 'marine_blocks_sanitize_image_upload_seo',
			'default'           => marine_blocks_default_image_upload_seo(),
			'show_in_rest'      => false,
		)
	);

	add_settings_section(
		'marine_blocks_image_upload_seo',
		esc_html__( 'Uploaded images', 'marine-blocks' ),
		'__return_empty_string',
		'skvn-marine-seo-settings'
	);

	add_settings_field(
		'enabled',
		esc_html__( 'Fill image title and alt on upload', 'marine-blocks' ),
		'marine_blocks_render_image_upload_seo_enabled_field',
		'skvn-marine-seo-settings',
		'marine_blocks_image_upload_seo',
		array(
			'label_for' => 'skvn-image-upload-seo-enabled',
		)
	);

	add_settings_field(
		'prefix',
		esc_html__( 'Prefix', 'marine-blocks' ),
		'marine_blocks_render_image_upload_seo_prefix_field',
		'skvn-marine-seo-settings',
		'marine_blocks_image_upload_seo',
		array(
			'label_for' => 'skvn-image-upload-seo-prefix',
		)
	);
}

/**
 * @param mixed $prefix Raw prefix.
 * @return string
 */
function marine_blocks_sanitize_image_upload_prefix( $prefix ) {
	if ( ! is_string( $prefix ) ) {
		return '';
	}

	return sanitize_text_field( $prefix );
}

/**
 * Character length. mb_strlen counts characters; strlen is the byte fallback.
 *
 * @param string $prefix Sanitized prefix.
 * @return int
 */
function marine_blocks_image_upload_prefix_length( $prefix ) {
	if ( function_exists( 'mb_strlen' ) ) {
		$length = mb_strlen( $prefix, 'UTF-8' );
		if ( false !== $length ) {
			return (int) $length;
		}
	}

	return strlen( $prefix );
}

/**
 * Store 1 or 0. The string "false" is off.
 *
 * @param mixed $flag Raw enabled flag.
 * @return int
 */
function marine_blocks_image_upload_seo_enabled_flag( $flag ) {
	if ( true === $flag || 1 === $flag || '1' === $flag ) {
		return 1;
	}

	return 0;
}

/**
 * Read the option. Missing row: enabled 1, prefix ''.
 *
 * Passing null skips the registered default so a missing row stays detectable.
 * The registered default is the same pair, so either path stays enabled.
 *
 * @return array{enabled: int, prefix: string}
 */
function marine_blocks_get_image_upload_seo() {
	$stored = get_option( MARINE_BLOCKS_IMAGE_UPLOAD_SEO_OPTION, null );
	if ( ! is_array( $stored ) ) {
		return marine_blocks_default_image_upload_seo();
	}

	$prefix = isset( $stored['prefix'] ) ? marine_blocks_sanitize_image_upload_prefix( $stored['prefix'] ) : '';

	return array(
		'enabled' => marine_blocks_image_upload_seo_enabled_flag( isset( $stored['enabled'] ) ? $stored['enabled'] : 0 ),
		'prefix'  => $prefix,
	);
}

/**
 * Prefix used when composing title or alt. Over 80 characters is not applied.
 *
 * @param string $prefix Stored prefix, already sanitized.
 * @return string
 */
function marine_blocks_image_upload_prefix_for_use( $prefix ) {
	$prefix = marine_blocks_sanitize_image_upload_prefix( wp_unslash( $prefix ) );
	if ( marine_blocks_image_upload_prefix_length( $prefix ) > MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PREFIX_MAX ) {
		return '';
	}

	return $prefix;
}

/**
 * True when $text already begins with the prefix plus one space.
 *
 * @param string $text   Unslashed text.
 * @param string $prefix Unslashed prefix.
 * @return bool
 */
function marine_blocks_image_upload_text_has_prefix( $text, $prefix ) {
	if ( '' === $prefix ) {
		return false;
	}

	$lead   = $prefix . ' ';
	$length = strlen( $lead );

	return strlen( $text ) >= $length && substr( $text, 0, $length ) === $lead;
}

/**
 * Title as it was before this plugin prepended the prefix once.
 *
 * @param string $title  Current attachment title.
 * @param string $prefix Prefix that may already be on the title.
 * @return string
 */
function marine_blocks_image_upload_title_before_prefix( $title, $prefix ) {
	if ( ! marine_blocks_image_upload_text_has_prefix( $title, $prefix ) ) {
		return $title;
	}

	return substr( $title, strlen( $prefix ) + 1 );
}

/**
 * Sanitize the settings form and force autoload off.
 *
 * The write calls this callback again. The static guard returns the value
 * already built so the second pass does not loop or add a second error.
 *
 * @param mixed $value Raw option value.
 * @return array{enabled: int, prefix: string}
 */
function marine_blocks_sanitize_image_upload_seo( $value ) {
	static $writing = false;

	if ( $writing ) {
		return is_array( $value ) ? $value : marine_blocks_default_image_upload_seo();
	}

	$previous = marine_blocks_get_image_upload_seo();
	$value    = is_array( $value ) ? wp_unslash( $value ) : array();

	$enabled = marine_blocks_image_upload_seo_enabled_flag( isset( $value['enabled'] ) ? $value['enabled'] : 0 );
	$prefix  = marine_blocks_sanitize_image_upload_prefix( isset( $value['prefix'] ) && is_string( $value['prefix'] ) ? $value['prefix'] : '' );

	if ( marine_blocks_image_upload_prefix_length( $prefix ) > MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PREFIX_MAX ) {
		add_settings_error(
			'skvn_image_upload_seo_prefix',
			'skvn_image_upload_seo_prefix_length',
			esc_html__( 'Prefix must be 80 characters or fewer. The previous prefix was kept.', 'marine-blocks' ),
			'error'
		);
		$prefix = $previous['prefix'];
	}

	$settings = array(
		'enabled' => $enabled,
		'prefix'  => $prefix,
	);

	$writing = true;
	try {
		update_option( MARINE_BLOCKS_IMAGE_UPLOAD_SEO_OPTION, $settings, false );
	} finally {
		$writing = false;
	}

	return $settings;
}

/**
 * @return void
 */
function marine_blocks_render_image_upload_seo_enabled_field() {
	$settings = marine_blocks_get_image_upload_seo();
	$name     = MARINE_BLOCKS_IMAGE_UPLOAD_SEO_OPTION . '[enabled]';
	?>
	<input type="checkbox" id="skvn-image-upload-seo-enabled" name="<?php echo esc_attr( $name ); ?>" value="1" <?php checked( 1, (int) $settings['enabled'] ); ?>>
	<p class="description"><?php echo esc_html__( 'New image uploads use these rules. Images already in the Media Library stay as they are.', 'marine-blocks' ); ?></p>
	<?php
}

/**
 * Sample title for valve-dn50.jpg from the stored prefix.
 *
 * @param string $prefix Stored prefix.
 * @return string
 */
function marine_blocks_image_upload_seo_example_title( $prefix ) {
	$base = 'valve-dn50';
	if ( '' === $prefix ) {
		return $base;
	}

	return $prefix . ' ' . $base;
}

/**
 * @return void
 */
function marine_blocks_render_image_upload_seo_prefix_field() {
	$settings = marine_blocks_get_image_upload_seo();
	$prefix   = $settings['prefix'];
	$name     = MARINE_BLOCKS_IMAGE_UPLOAD_SEO_OPTION . '[prefix]';
	$example  = marine_blocks_image_upload_seo_example_title( $prefix );
	?>
	<input type="text" class="regular-text" id="skvn-image-upload-seo-prefix" name="<?php echo esc_attr( $name ); ?>" value="<?php echo esc_attr( $prefix ); ?>">
	<p class="description"><?php echo esc_html__( 'Added once to the start of the attachment title and alt text, followed by a space. Leave empty to keep the title and fill only an empty alt from the title.', 'marine-blocks' ); ?></p>
	<p class="description">
		<?php
		echo esc_html(
			sprintf(
				/* translators: 1: sample file name, 2: attachment title produced from the stored prefix */
				__( 'Example: %1$s becomes the title "%2$s".', 'marine-blocks' ),
				'valve-dn50.jpg',
				$example
			)
		);
		?>
	</p>
	<?php
	settings_errors( 'skvn_image_upload_seo_prefix' );
}

/**
 * @return void
 */
function marine_blocks_render_seo_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php echo esc_html__( 'SEO', 'marine-blocks' ); ?></h1>
		<?php settings_errors( 'general' ); ?>
		<form action="<?php echo esc_url( admin_url( 'options.php' ) ); ?>" method="post">
			<?php
			settings_fields( 'marine_blocks_seo_settings' );
			do_settings_sections( 'skvn-marine-seo-settings' );
			submit_button();
			?>
		</form>
	</div>
	<?php
}

/**
 * Prepend the prefix to a new image title once. Does not change post_name.
 *
 * $data is slashed. Compare unslashed strings and write the title slashed
 * again; core unslashes the array after this filter.
 *
 * @param array $data                Slashed attachment post data.
 * @param array $postarr             Slashed sanitized attachment post data.
 * @param array $unsanitized_postarr Slashed unsanitized attachment post data.
 * @param bool  $update              True when updating an existing attachment.
 * @return array
 */
function marine_blocks_filter_image_upload_attachment_data( $data, $postarr, $unsanitized_postarr, $update ) {
	unset( $postarr, $unsanitized_postarr );

	if ( false !== $update || ! is_array( $data ) ) {
		return $data;
	}

	$mime = isset( $data['post_mime_type'] ) && is_string( $data['post_mime_type'] ) ? $data['post_mime_type'] : '';
	if ( 0 !== strpos( $mime, 'image/' ) ) {
		return $data;
	}

	$settings = marine_blocks_get_image_upload_seo();
	if ( 1 !== (int) $settings['enabled'] ) {
		return $data;
	}

	$prefix = marine_blocks_image_upload_prefix_for_use( $settings['prefix'] );
	if ( '' === $prefix ) {
		return $data;
	}

	$title = isset( $data['post_title'] ) && is_string( $data['post_title'] ) ? wp_unslash( $data['post_title'] ) : '';
	if ( '' === $title || marine_blocks_image_upload_text_has_prefix( $title, $prefix ) ) {
		return $data;
	}

	$data['post_title'] = wp_slash( $prefix . ' ' . $title );

	return $data;
}

/**
 * Mark a brand-new image so the later metadata pass can set alt.
 *
 * add_attachment runs only on create. PDF and video never get this meta.
 *
 * @param int $attachment_id Attachment ID.
 * @return void
 */
function marine_blocks_mark_image_upload_seo_pending( $attachment_id ) {
	$attachment_id = (int) $attachment_id;
	if ( $attachment_id <= 0 ) {
		return;
	}

	$mime = get_post_mime_type( $attachment_id );
	if ( ! is_string( $mime ) || 0 !== strpos( $mime, 'image/' ) ) {
		return;
	}

	update_post_meta( $attachment_id, MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PENDING, '1' );
}

/**
 * Apply alt rules once, then drop the pending flag.
 *
 * No pending meta: return metadata unchanged (regenerate and later passes).
 * Pending while the toggle is off: delete the flag and leave alt alone.
 *
 * @param mixed $metadata      Attachment metadata. Returned unchanged.
 * @param int   $attachment_id Attachment ID.
 * @return mixed
 */
function marine_blocks_apply_image_upload_seo_alt( $metadata, $attachment_id ) {
	$attachment_id = (int) $attachment_id;
	if ( $attachment_id <= 0 ) {
		return $metadata;
	}

	$pending = get_post_meta( $attachment_id, MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PENDING, true );
	if ( '1' !== (string) $pending ) {
		return $metadata;
	}

	$settings = marine_blocks_get_image_upload_seo();
	if ( 1 !== (int) $settings['enabled'] ) {
		delete_post_meta( $attachment_id, MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PENDING );
		return $metadata;
	}

	marine_blocks_write_image_upload_alt( $attachment_id, $settings['prefix'] );
	delete_post_meta( $attachment_id, MARINE_BLOCKS_IMAGE_UPLOAD_SEO_PENDING );

	return $metadata;
}

/**
 * Write _wp_attachment_image_alt from the upload rules.
 *
 * update_post_meta receives an unslashed string sanitized with sanitize_text_field.
 *
 * @param int    $attachment_id Attachment ID.
 * @param string $prefix        Stored prefix.
 * @return void
 */
function marine_blocks_write_image_upload_alt( $attachment_id, $prefix ) {
	$prefix = marine_blocks_image_upload_prefix_for_use( $prefix );
	$post   = get_post( $attachment_id );
	$title  = ( $post instanceof WP_Post && is_string( $post->post_title ) ) ? wp_unslash( $post->post_title ) : '';

	$existing_raw = get_post_meta( $attachment_id, '_wp_attachment_image_alt', true );
	$existing     = is_string( $existing_raw ) ? wp_unslash( $existing_raw ) : '';

	if ( '' === $prefix ) {
		if ( '' !== $existing || '' === $title ) {
			return;
		}
		update_post_meta( $attachment_id, '_wp_attachment_image_alt', sanitize_text_field( $title ) );
		return;
	}

	if ( '' === $existing ) {
		$original_title = marine_blocks_image_upload_title_before_prefix( $title, $prefix );
		if ( '' === $original_title ) {
			return;
		}
		$next = $prefix . ' ' . $original_title;
	} elseif ( marine_blocks_image_upload_text_has_prefix( $existing, $prefix ) ) {
		return;
	} else {
		$next = $prefix . ' ' . $existing;
	}

	update_post_meta( $attachment_id, '_wp_attachment_image_alt', sanitize_text_field( $next ) );
}

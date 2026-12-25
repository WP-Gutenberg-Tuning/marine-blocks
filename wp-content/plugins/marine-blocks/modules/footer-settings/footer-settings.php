<?php
/**
 * Footer page settings for SKVN Marine Blocks.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/admin-menu-icon.php';

const MARINE_BLOCKS_FOOTER_PAGE_OPTION = 'skvn_footer_page_id';
const MARINE_BLOCKS_FOOTER_BACKGROUND_OPTION = 'skvn_footer_background_preset';

add_action( 'admin_menu', 'marine_blocks_footer_settings_menu' );
add_action( 'admin_init', 'marine_blocks_register_footer_settings' );

/**
 * Register the footer settings admin page.
 *
 * @return void
 */
function marine_blocks_footer_settings_menu() {
	add_menu_page(
		esc_html__( 'Marine Blocks', 'marine-blocks' ),
		esc_html__( 'Marine Blocks', 'marine-blocks' ),
		'manage_options',
		'skvn-marine',
		'marine_blocks_render_footer_settings_page',
		marine_blocks_get_admin_menu_icon_data_uri()
	);

	add_submenu_page(
		'skvn-marine',
		esc_html__( 'SKVN Footer Settings', 'marine-blocks' ),
		esc_html__( 'Footer', 'marine-blocks' ),
		'manage_options',
		'skvn-marine',
		'marine_blocks_render_footer_settings_page'
	);
}

/**
 * Register the footer page option.
 *
 * @return void
 */
function marine_blocks_register_footer_settings() {
	register_setting(
		'marine_blocks_footer_settings',
		MARINE_BLOCKS_FOOTER_PAGE_OPTION,
		array(
			'type'              => 'integer',
			'sanitize_callback' => 'marine_blocks_sanitize_footer_page_id',
			'default'           => 0,
		)
	);

	register_setting(
		'marine_blocks_footer_settings',
		MARINE_BLOCKS_FOOTER_BACKGROUND_OPTION,
		array(
			'type'              => 'string',
			'sanitize_callback' => 'marine_blocks_sanitize_footer_background_preset',
			'default'           => 'default',
		)
	);

	add_settings_section(
		'marine_blocks_footer_settings_main',
		esc_html__( 'Reusable Footer', 'marine-blocks' ),
		'marine_blocks_render_footer_settings_section',
		'skvn-marine-footer-settings'
	);

	add_settings_field(
		MARINE_BLOCKS_FOOTER_PAGE_OPTION,
		esc_html__( 'Footer page', 'marine-blocks' ),
		'marine_blocks_render_footer_page_field',
		'skvn-marine-footer-settings',
		'marine_blocks_footer_settings_main'
	);

	add_settings_field(
		MARINE_BLOCKS_FOOTER_BACKGROUND_OPTION,
		esc_html__( 'Footer background', 'marine-blocks' ),
		'marine_blocks_render_footer_background_field',
		'skvn-marine-footer-settings',
		'marine_blocks_footer_settings_main'
	);
}

/**
 * Sanitize the selected footer page ID.
 *
 * @param mixed $value Raw option value.
 * @return int
 */
function marine_blocks_sanitize_footer_page_id( $value ) {
	$page_id = absint( $value );

	if ( 0 === $page_id ) {
		return 0;
	}

	$page = get_post( $page_id );

	if ( ! $page || 'page' !== $page->post_type || 'publish' !== $page->post_status ) {
		return 0;
	}

	return $page_id;
}

/**
 * Get approved footer background presets.
 *
 * @return array<string,string>
 */
function marine_blocks_get_footer_background_presets() {
	return array(
		'default'    => esc_html__( 'Default', 'marine-blocks' ),
		'deep-navy'  => esc_html__( 'Deep navy', 'marine-blocks' ),
		'trust-blue' => esc_html__( 'Trust blue', 'marine-blocks' ),
		'white'      => esc_html__( 'White', 'marine-blocks' ),
		'fresh-sky'  => esc_html__( 'Fresh sky', 'marine-blocks' ),
	);
}

/**
 * Get approved footer background preview colors.
 *
 * @return array<string,array{background:string,color:string,border:string}>
 */
function marine_blocks_get_footer_background_preview_styles() {
	return array(
		'default'    => array(
			'background' => '#073b5a',
			'color'      => '#ffffff',
			'border'     => '#073b5a',
		),
		'deep-navy'  => array(
			'background' => '#073b5a',
			'color'      => '#ffffff',
			'border'     => '#073b5a',
		),
		'trust-blue' => array(
			'background' => '#0f5c8c',
			'color'      => '#ffffff',
			'border'     => '#0f5c8c',
		),
		'white'      => array(
			'background' => '#ffffff',
			'color'      => '#0f172a',
			'border'     => '#cbd5e1',
		),
		'fresh-sky'  => array(
			'background' => '#eaf7ff',
			'color'      => '#0f172a',
			'border'     => '#bfdbfe',
		),
	);
}

/**
 * Sanitize the selected footer background preset.
 *
 * @param mixed $value Raw option value.
 * @return string
 */
function marine_blocks_sanitize_footer_background_preset( $value ) {
	$preset  = sanitize_key( wp_unslash( (string) $value ) );
	$allowed = marine_blocks_get_footer_background_presets();

	if ( ! isset( $allowed[ $preset ] ) ) {
		return 'default';
	}

	return $preset;
}

/**
 * Render the settings page intro.
 *
 * @return void
 */
function marine_blocks_render_footer_settings_section() {
	echo '<p>' . esc_html__( 'Choose a published WordPress page to render as the site footer. Leave empty to use the default GeneratePress footer.', 'marine-blocks' ) . '</p>';
}

/**
 * Render the footer page select field.
 *
 * @return void
 */
function marine_blocks_render_footer_page_field() {
	$selected_page_id = marine_blocks_get_footer_page_id();

	wp_dropdown_pages(
		array(
			'name'              => esc_attr( MARINE_BLOCKS_FOOTER_PAGE_OPTION ),
			'id'                => esc_attr( MARINE_BLOCKS_FOOTER_PAGE_OPTION ),
			'selected'          => $selected_page_id,
			'post_status'       => 'publish',
			'show_option_none'  => esc_html__( 'Use default GeneratePress footer', 'marine-blocks' ),
			'option_none_value' => '0',
		)
	);
}

/**
 * Render the footer background preset select field.
 *
 * @return void
 */
function marine_blocks_render_footer_background_field() {
	$selected_preset = marine_blocks_get_footer_background_preset();
	$presets         = marine_blocks_get_footer_background_presets();
	$preview_styles  = marine_blocks_get_footer_background_preview_styles();
	?>
	<select
		name="<?php echo esc_attr( MARINE_BLOCKS_FOOTER_BACKGROUND_OPTION ); ?>"
		id="<?php echo esc_attr( MARINE_BLOCKS_FOOTER_BACKGROUND_OPTION ); ?>"
	>
		<?php foreach ( $presets as $value => $label ) : ?>
			<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $selected_preset, $value ); ?>>
				<?php echo esc_html( $label ); ?>
			</option>
		<?php endforeach; ?>
	</select>
	<div
		class="skvn-footer-background-previews"
		style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:12px;max-width:760px;"
		aria-label="<?php echo esc_attr__( 'Footer background preset previews', 'marine-blocks' ); ?>"
	>
		<?php foreach ( $presets as $value => $label ) : ?>
			<?php
			$style       = isset( $preview_styles[ $value ] ) ? $preview_styles[ $value ] : $preview_styles['default'];
			$is_selected = $selected_preset === $value;
			?>
			<div
				class="skvn-footer-background-preview"
				<?php echo $is_selected ? 'aria-current="true"' : ''; ?>
				style="<?php echo esc_attr( sprintf( 'background:%1$s;color:%2$s;border:1px solid %3$s;border-radius:6px;padding:10px 12px;min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:10px;', $style['background'], $style['color'], $style['border'] ) ); ?>"
			>
				<span><?php echo esc_html( $label ); ?></span>
				<?php if ( $is_selected ) : ?>
					<strong style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;"><?php echo esc_html__( 'Selected', 'marine-blocks' ); ?></strong>
				<?php endif; ?>
			</div>
		<?php endforeach; ?>
	</div>
	<?php
}

/**
 * Render the footer settings admin page.
 *
 * @return void
 */
function marine_blocks_render_footer_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php echo esc_html__( 'SKVN Marine Footer', 'marine-blocks' ); ?></h1>
		<form action="<?php echo esc_url( admin_url( 'options.php' ) ); ?>" method="post">
			<?php
			settings_fields( 'marine_blocks_footer_settings' );
			do_settings_sections( 'skvn-marine-footer-settings' );
			submit_button();
			?>
		</form>
	</div>
	<?php
}

/**
 * Get the sanitized selected footer page ID.
 *
 * @return int
 */
function marine_blocks_get_footer_page_id() {
	return marine_blocks_sanitize_footer_page_id(
		get_option( MARINE_BLOCKS_FOOTER_PAGE_OPTION, 0 )
	);
}

/**
 * Get the sanitized selected footer background preset.
 *
 * @return string
 */
function marine_blocks_get_footer_background_preset() {
	return marine_blocks_sanitize_footer_background_preset(
		get_option( MARINE_BLOCKS_FOOTER_BACKGROUND_OPTION, 'default' )
	);
}

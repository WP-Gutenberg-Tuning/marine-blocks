<?php
/**
 * PDP related products card profile — schema, sanitize and resolve.
 *
 * Site default: option `skvn_pdp_related` (admin SKVN Marine → Related products; plan077).
 * Per-product override: post meta `_skvn_pdp_related` with an `override` key.
 * The owner switch `useCustomRelatedCard` gates all custom related rendering;
 * everything else renders native WooCommerce output.
 * Woo related-loop hooks live in `pdp-related-hook.php` (plan 121, Decision B);
 * the theme keeps a fallback copy only.
 *
 * @package marine-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const MARINE_BLOCKS_PDP_RELATED_OPTION = 'skvn_pdp_related';
const MARINE_BLOCKS_PDP_RELATED_META   = '_skvn_pdp_related';

/** Gutenberg block name used as copy source (plan076 §6). */
const MARINE_BLOCKS_PDP_RELATED_COLLECTION_BLOCK = 'marine-blocks/product-collection';

/** Saved content still uses this name until the 1.4.0 content tool runs. */
const MARINE_BLOCKS_PDP_RELATED_COLLECTION_BLOCK_LEGACY = 'skvn-marine/product-collection';

/** Serialized block opener in post_content (plan076 §6 list + copy preflight). */
const MARINE_BLOCKS_PDP_RELATED_COLLECTION_MARKER = '<!-- wp:marine-blocks/product-collection';

/** Opener written before the block namespace rename. */
const MARINE_BLOCKS_PDP_RELATED_COLLECTION_MARKER_LEGACY = '<!-- wp:skvn-marine/product-collection';

add_action( 'init', 'marine_blocks_register_pdp_related_meta' );
add_action( 'add_meta_boxes', 'marine_blocks_pdp_related_meta_box' );
add_action( 'save_post_product', 'marine_blocks_pdp_related_save_classic', 10, 2 );
add_action( 'admin_menu', 'marine_blocks_pdp_related_admin_menu', 20 );
add_action( 'admin_post_marine_blocks_pdp_related_save', 'marine_blocks_pdp_related_admin_save' );
add_action( 'admin_post_marine_blocks_pdp_related_copy', 'marine_blocks_pdp_related_admin_copy' );
add_action( 'wp_ajax_marine_blocks_pdp_related_promote', 'marine_blocks_pdp_related_promote_ajax' );
add_action( 'wp_ajax_marine_blocks_pdp_related_copy_pages', 'marine_blocks_pdp_related_copy_pages_ajax' );
add_action( 'enqueue_block_editor_assets', 'marine_blocks_pdp_related_editor_bootstrap', 20 );

require_once __DIR__ . '/pdp-related-hook.php';
marine_blocks_pdp_related_register_hooks();

/**
 * Collection CTA palette slugs (empty = inherit card CSS).
 *
 * Keep in sync with COLOR_PALETTE_OPTIONS and cards.php $color_allowed.
 *
 * @return array<int,string>
 */
function marine_blocks_pdp_related_action_color_slugs() {
	return array(
		'',
		'skvn-blue-950',
		'skvn-blue-900',
		'skvn-blue-700',
		'skvn-mint-100',
		'skvn-gold-300',
		'skvn-teal-600',
		'skvn-sky-50',
		'skvn-slate-700',
		'skvn-slate-900',
		'skvn-white',
	);
}

/**
 * Default related card profile (19 keys, no override).
 *
 * Keep in sync with skvn_marine_get_default_pdp_related() in theme.
 *
 * @return array<string,mixed>
 */
function marine_blocks_get_default_pdp_related() {
	return array(
		'useCustomRelatedCard'       => false,
		'showImage'                  => true,
		'imageRatio'                 => '1:1',
		'mediaLayout'                => 'flush',
		'showProductTags'            => true,
		'showProductCategories'      => false,
		'showSpecChips'              => true,
		'chipStyle'                  => 'tag',
		'chipColorScheme'            => '',
		'productActionMode'          => 'quote',
		'customActionUrl'            => '',
		'actionBackgroundColor'      => '',
		'actionTextColor'            => '',
		'actionHoverBackgroundColor' => '',
		'actionHoverTextColor'       => '',
		'chipAllowTags'              => true,
		'chipAllowCategories'        => false,
		'displayTagLimit'            => 3,
		'relatedCount'               => 4,
	);
}

/**
 * Sanitize a bool related profile flag.
 *
 * Only true and 1 are true; string 'false', 'true' and '' all become false.
 *
 * @param mixed $value Raw value.
 * @return bool
 */
function marine_blocks_sanitize_pdp_related_bool( $value ) {
	return true === $value || 1 === $value;
}

/**
 * Sanitize a bounded integer related profile key.
 *
 * Whole numbers only; non-integer or out-of-range values fall back to the
 * default. 0 stays valid where the bound allows it (displayTagLimit).
 * Deliberately not absint() because 0 is meaningful.
 *
 * @param mixed $raw     Raw value.
 * @param int   $default Default when invalid.
 * @param int   $min     Inclusive lower bound.
 * @param int   $max     Inclusive upper bound.
 * @return int
 */
function marine_blocks_sanitize_pdp_related_int( $raw, $default, $min, $max ) {
	if ( is_int( $raw ) ) {
		$value = $raw;
	} elseif ( is_string( $raw ) && preg_match( '/^-?\d+$/', $raw ) ) {
		$value = (int) $raw;
	} else {
		return $default;
	}

	if ( $value < $min || $value > $max ) {
		return $default;
	}

	return $value;
}

/**
 * Sanitize a related card profile array.
 *
 * Every key of the default set is always present afterwards; a bad key value
 * falls back to that key's default and unknown keys are dropped. A single
 * bad key never discards the whole array.
 *
 * Keep in sync with skvn_marine_sanitize_pdp_related() in theme.
 *
 * @param mixed $raw Raw stored value.
 * @return array<string,mixed>
 */
function marine_blocks_sanitize_pdp_related( $raw ) {
	$defaults = marine_blocks_get_default_pdp_related();

	if ( ! is_array( $raw ) ) {
		return $defaults;
	}

	$action_colors = marine_blocks_pdp_related_action_color_slugs();
	$enums         = array(
		'imageRatio'                 => array( '1:1', '4:3', '3:2', '16:9', 'auto' ),
		'mediaLayout'                => array( 'flush', 'padded', 'floating' ),
		'chipStyle'                  => array( 'tag', 'hashtag', 'dot', 'plain' ),
		'productActionMode'          => array( 'view', 'quote', 'both', 'custom' ),
		'actionBackgroundColor'      => $action_colors,
		'actionTextColor'            => $action_colors,
		'actionHoverBackgroundColor' => $action_colors,
		'actionHoverTextColor'       => $action_colors,
	);

	$bools = array(
		'useCustomRelatedCard'  => true,
		'showImage'             => true,
		'showProductTags'       => true,
		'showProductCategories' => true,
		'showSpecChips'         => true,
		'chipAllowTags'         => true,
		'chipAllowCategories'   => true,
	);

	$ints = array(
		'displayTagLimit' => array( 'min' => 0, 'max' => 10 ),
		'relatedCount'    => array( 'min' => 1, 'max' => 10 ),
	);

	$out = array();

	foreach ( $defaults as $key => $default ) {
		if ( isset( $bools[ $key ] ) ) {
			$out[ $key ] = isset( $raw[ $key ] ) ? marine_blocks_sanitize_pdp_related_bool( $raw[ $key ] ) : $default;
			continue;
		}

		if ( isset( $enums[ $key ] ) ) {
			$out[ $key ] = ( isset( $raw[ $key ] ) && is_string( $raw[ $key ] ) && in_array( $raw[ $key ], $enums[ $key ], true ) )
				? $raw[ $key ]
				: $default;
			continue;
		}

		if ( isset( $ints[ $key ] ) ) {
			$out[ $key ] = isset( $raw[ $key ] )
				? marine_blocks_sanitize_pdp_related_int( $raw[ $key ], $default, $ints[ $key ]['min'], $ints[ $key ]['max'] )
				: $default;
			continue;
		}

		if ( 'customActionUrl' === $key ) {
			$out[ $key ] = isset( $raw[ $key ] ) && is_string( $raw[ $key ] ) ? esc_url_raw( $raw[ $key ] ) : $default;
			continue;
		}

		if ( 'chipColorScheme' === $key ) {
			$scheme      = isset( $raw[ $key ] ) && is_string( $raw[ $key ] ) ? $raw[ $key ] : '';
			$out[ $key ] = ( '' === $scheme || 1 === preg_match( '/^[a-z0-9_-]+$/', $scheme ) ) ? $scheme : $default;
			continue;
		}
	}

	return $out;
}

/**
 * Sanitize per-product override meta.
 *
 * Missing/broken override drops every other key; a valid override keeps the
 * sanitized 19 keys and pulls nothing from the site option.
 *
 * @param mixed $raw Raw meta value.
 * @return array<string,mixed>
 */
function marine_blocks_sanitize_pdp_related_meta( $raw ) {
	if ( ! is_array( $raw ) || ! marine_blocks_sanitize_pdp_related_bool( $raw['override'] ?? false ) ) {
		return array( 'override' => false );
	}

	return array_merge(
		array( 'override' => true ),
		marine_blocks_sanitize_pdp_related( $raw )
	);
}

/**
 * Resolve the effective related card profile for a product ID.
 *
 * Only this plugin reads the option/meta storage; theme calls this getter
 * when it exists and otherwise uses safe defaults.
 *
 * @param int $product_id Product post ID.
 * @return array<string,mixed>
 */
function marine_blocks_get_pdp_related( $product_id ) {
	$site = marine_blocks_sanitize_pdp_related(
		get_option( MARINE_BLOCKS_PDP_RELATED_OPTION, array() )
	);

	$product_id = absint( $product_id );
	if ( $product_id < 1 ) {
		return $site;
	}

	$meta = marine_blocks_pdp_related_cast_stored(
		get_post_meta( $product_id, MARINE_BLOCKS_PDP_RELATED_META, true )
	);
	if ( ! is_array( $meta ) || ! marine_blocks_sanitize_pdp_related_bool( $meta['override'] ?? false ) ) {
		return $site;
	}

	return marine_blocks_sanitize_pdp_related( $meta );
}

/**
 * Coerce stored related meta into an array.
 *
 * REST/object meta is usually a PHP array. Gutenberg or a JSON column can
 * leave a JSON string or stdClass; those must not fall through to the site
 * default (owner off → native related, editor still shows the saved object).
 *
 * @param mixed $raw get_post_meta() value.
 * @return array<string,mixed>|null
 */
function marine_blocks_pdp_related_cast_stored( $raw ) {
	if ( is_object( $raw ) ) {
		$raw = get_object_vars( $raw );
	}
	if ( is_string( $raw ) && '' !== $raw ) {
		$decoded = json_decode( $raw, true );
		$raw     = is_array( $decoded ) ? $decoded : null;
	}

	return is_array( $raw ) ? $raw : null;
}

/**
 * Whether the SKVN related card is active for a resolved profile.
 *
 * Only an explicit owner switch turns the SKVN card on; an option saved with
 * all defaults (switch off) still renders native WooCommerce output.
 * Pass output from marine_blocks_get_pdp_related() (or sanitize first);
 * raw DB shapes such as useCustomRelatedCard => 1 are treated as inactive.
 *
 * @param mixed $resolved Resolved profile from marine_blocks_get_pdp_related().
 * @return bool
 */
function marine_blocks_pdp_related_is_active( $resolved ) {
	return is_array( $resolved ) && true === ( $resolved['useCustomRelatedCard'] ?? false );
}

/**
 * Whether post content contains a serialized Product Collection block opener.
 *
 * @param string $content Raw post_content.
 * @return bool
 */
function marine_blocks_pdp_related_page_has_collection_marker( $content ) {
	return is_string( $content ) && '' !== $content && (
		str_contains( $content, MARINE_BLOCKS_PDP_RELATED_COLLECTION_MARKER )
		|| str_contains( $content, MARINE_BLOCKS_PDP_RELATED_COLLECTION_MARKER_LEGACY )
	);
}

/**
 * First product-collection block in document order (depth-first), including nested innerBlocks.
 *
 * @param array<int,array<string,mixed>> $blocks Top-level or inner block list from parse_blocks().
 * @return array<string,mixed>|null Block array or null when none found.
 */
function marine_blocks_pdp_related_first_collection_block( array $blocks ) {
	foreach ( $blocks as $block ) {
		if ( ! is_array( $block ) ) {
			continue;
		}

		$name = $block['blockName'] ?? '';
		if ( is_string( $name ) && '' !== $name && (
			MARINE_BLOCKS_PDP_RELATED_COLLECTION_BLOCK === $name
			|| MARINE_BLOCKS_PDP_RELATED_COLLECTION_BLOCK_LEGACY === $name
		) ) {
			return $block;
		}

		$inner = $block['innerBlocks'] ?? array();
		if ( is_array( $inner ) && array() !== $inner ) {
			$found = marine_blocks_pdp_related_first_collection_block( $inner );
			if ( null !== $found ) {
				return $found;
			}
		}
	}

	return null;
}

/**
 * Published pages containing a product-collection block.
 *
 * Native WP_Query for published pages only (≤200); membership checked via
 * post_content marker in PHP — no custom SQL and no WP search tokenization.
 *
 * @return array<int,array<string,string>> Select options: value = page ID, label = title.
 */
function marine_blocks_pdp_related_collection_pages() {
	$query = new WP_Query(
		array(
			'post_type'              => 'page',
			'post_status'            => 'publish',
			'posts_per_page'         => 200,
			'orderby'                => 'title',
			'order'                  => 'ASC',
			'no_found_rows'          => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
		)
	);

	$pages = array();
	foreach ( $query->posts as $page ) {
		if ( ! marine_blocks_pdp_related_page_has_collection_marker( (string) $page->post_content ) ) {
			continue;
		}

		$pages[] = array(
			'value' => (string) $page->ID,
			'label' => trim( sanitize_text_field( get_the_title( $page ) ) . ' (#' . absint( $page->ID ) . ')' ),
		);
	}

	return $pages;
}

/**
 * Copy card settings from the first product-collection block on one page.
 *
 * One-shot snapshot copy, never a link: the saved option owns the values
 * afterwards. Only schema keys are taken from the block; query/heading/
 * layout/typography-token attributes are dropped by the same sanitize used
 * for the option itself. The owner switch is forced on after the copy.
 *
 * @param int $page_id Page post ID to read the source block from.
 * @return array<string,mixed>|WP_Error Sanitized saved profile, or WP_Error.
 */
function marine_blocks_pdp_related_copy_from_page( $page_id ) {
	$page_id = absint( $page_id );
	$page    = $page_id ? get_post( $page_id ) : null;

	if ( ! $page instanceof WP_Post || 'page' !== $page->post_type || 'publish' !== $page->post_status ) {
		return new WP_Error( 'invalid_page', __( 'Choose a published page that contains a Product Collection block.', 'marine-blocks' ) );
	}

	$content = (string) $page->post_content;
	if ( ! marine_blocks_pdp_related_page_has_collection_marker( $content ) ) {
		return new WP_Error( 'no_block', __( 'No Product Collection block was found on that page.', 'marine-blocks' ) );
	}

	$blocks = parse_blocks( $content );
	$source = marine_blocks_pdp_related_first_collection_block( $blocks );

	if ( null === $source || ! is_array( $source['attrs'] ?? null ) ) {
		return new WP_Error( 'no_block', __( 'No Product Collection block was found on that page.', 'marine-blocks' ) );
	}

	$current = marine_blocks_sanitize_pdp_related(
		get_option( MARINE_BLOCKS_PDP_RELATED_OPTION, array() )
	);

	$picked = array();
	foreach ( marine_blocks_get_default_pdp_related() as $key => $default ) {
		if ( 'useCustomRelatedCard' === $key ) {
			continue;
		}
		if ( array_key_exists( $key, $source['attrs'] ) ) {
			$picked[ $key ] = $source['attrs'][ $key ];
		}
	}

	$merged                         = array_merge( $current, $picked );
	$merged['useCustomRelatedCard'] = true;

	$value = marine_blocks_sanitize_pdp_related( $merged );

	update_option( MARINE_BLOCKS_PDP_RELATED_OPTION, $value );

	return $value;
}

/**
 * Copy a product override snapshot into the site default option (plan077).
 *
 * Reads saved post meta only; never accepts a client payload. Forces owner on.
 * Does not change the source product meta or other products.
 *
 * @param int $product_id Product post ID.
 * @return array<string,mixed>|WP_Error Sanitized option value or error.
 */
function marine_blocks_pdp_related_promote_from_product( $product_id ) {
	$product_id = absint( $product_id );
	$post       = $product_id ? get_post( $product_id ) : null;

	if ( ! $post instanceof WP_Post || 'product' !== $post->post_type ) {
		return new WP_Error( 'invalid_product', __( 'Choose a valid product.', 'marine-blocks' ) );
	}

	$meta = marine_blocks_pdp_related_cast_stored(
		get_post_meta( $product_id, MARINE_BLOCKS_PDP_RELATED_META, true )
	);

	if ( ! is_array( $meta ) || ! marine_blocks_sanitize_pdp_related_bool( $meta['override'] ?? false ) ) {
		return new WP_Error( 'no_override', __( 'Turn on product override and save before promoting to the site default.', 'marine-blocks' ) );
	}

	$value = marine_blocks_sanitize_pdp_related( $meta );
	if ( ! marine_blocks_pdp_related_is_active( $value ) ) {
		return new WP_Error( 'inactive', __( 'Turn on SKVN related cards on this product before promoting.', 'marine-blocks' ) );
	}

	$value['useCustomRelatedCard'] = true;
	update_option( MARINE_BLOCKS_PDP_RELATED_OPTION, $value );

	return $value;
}

/**
 * Ensure Promote AJAX config on product editor (merges into skvnMarineDesign).
 *
 * @return void
 */
function marine_blocks_pdp_related_editor_bootstrap() {
	if ( ! wp_script_is( 'marine-blocks-editor', 'registered' ) ) {
		return;
	}

	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || 'product' !== $screen->post_type ) {
		return;
	}

	$patch = array(
		'url'              => admin_url( 'admin-ajax.php' ),
		'promoteNonce'     => wp_create_nonce( 'marine_blocks_pdp_related_promote' ),
		'canManageOptions' => current_user_can( 'manage_options' ),
	);
	$json  = wp_json_encode( $patch, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES );
	if ( ! is_string( $json ) ) {
		return;
	}

	wp_add_inline_script(
		'marine-blocks-editor',
		'(function(c){window.skvnMarineDesign=Object.assign({},window.skvnMarineDesign||{},c);})(' . $json . ');',
		'before'
	);
}

/**
 * AJAX: promote product related settings to site default.
 *
 * @return void
 */
function marine_blocks_pdp_related_promote_ajax() {
	nocache_headers();
	if ( false === check_ajax_referer( 'marine_blocks_pdp_related_promote', 'nonce', false ) ) {
		wp_send_json_error( array( 'message' => __( 'Your session expired. Reload the editor and try again.', 'marine-blocks' ) ), 403 );
	}
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( array( 'message' => __( 'You need administrator access to apply settings site-wide.', 'marine-blocks' ) ), 403 );
	}

	$product_id = isset( $_POST['productId'] ) && is_scalar( $_POST['productId'] ) ? absint( $_POST['productId'] ) : 0;
	$result     = marine_blocks_pdp_related_promote_from_product( $product_id );

	if ( is_wp_error( $result ) ) {
		wp_send_json_error(
			array(
				'code'    => $result->get_error_code(),
				'message' => $result->get_error_message(),
			),
			400
		);
	}

	wp_send_json_success( array( 'value' => $result ) );
}

/**
 * AJAX: list pages for copy-from-collection (admin + legacy consumers).
 *
 * @return void
 */
function marine_blocks_pdp_related_copy_pages_ajax() {
	nocache_headers();
	if ( false === check_ajax_referer( 'marine_blocks_pdp_related_admin', 'nonce', false ) ) {
		wp_send_json_error( array( 'message' => __( 'Your session expired. Reload the page and try again.', 'marine-blocks' ) ), 403 );
	}
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( array( 'message' => __( 'You cannot copy card settings.', 'marine-blocks' ) ), 403 );
	}
	wp_send_json_success( array( 'pages' => marine_blocks_pdp_related_collection_pages() ) );
}

/**
 * Admin submenu under SKVN Marine.
 *
 * @return void
 */
function marine_blocks_pdp_related_admin_menu() {
	add_submenu_page(
		'skvn-marine',
		esc_html__( 'Related products', 'marine-blocks' ),
		esc_html__( 'Related products', 'marine-blocks' ),
		'manage_options',
		'skvn-marine-pdp-related',
		'marine_blocks_pdp_related_admin_render_page'
	);
}

/**
 * Collect related profile fields from an admin POST body.
 *
 * @return array<string,mixed>
 */
function marine_blocks_pdp_related_collect_admin_post() {
	$prefix = 'skvn_pdp_related_';
	$raw    = array();

	foreach ( array( 'useCustomRelatedCard', 'showImage', 'showProductTags', 'showProductCategories', 'showSpecChips', 'chipAllowTags', 'chipAllowCategories' ) as $key ) {
		$raw[ $key ] = isset( $_POST[ $prefix . $key ] );
	}
	foreach ( array( 'imageRatio', 'mediaLayout', 'chipStyle', 'chipColorScheme', 'productActionMode', 'customActionUrl', 'actionBackgroundColor', 'actionTextColor', 'actionHoverBackgroundColor', 'actionHoverTextColor', 'displayTagLimit', 'relatedCount' ) as $key ) {
		$raw[ $key ] = isset( $_POST[ $prefix . $key ] ) && is_string( $_POST[ $prefix . $key ] )
			? sanitize_text_field( wp_unslash( $_POST[ $prefix . $key ] ) )
			: '';
	}

	return $raw;
}

/**
 * Save site default from the admin form.
 *
 * @return void
 */
function marine_blocks_pdp_related_admin_save() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to save related product settings.', 'marine-blocks' ) );
	}
	check_admin_referer( 'marine_blocks_pdp_related_admin' );

	update_option(
		MARINE_BLOCKS_PDP_RELATED_OPTION,
		marine_blocks_sanitize_pdp_related( marine_blocks_pdp_related_collect_admin_post() )
	);

	wp_safe_redirect(
		add_query_arg(
			array(
				'page'    => 'skvn-marine-pdp-related',
				'updated' => 'true',
			),
			admin_url( 'admin.php' )
		)
	);
	exit;
}

/**
 * Copy card settings from a page (admin form).
 *
 * @return void
 */
function marine_blocks_pdp_related_admin_copy() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to copy card settings.', 'marine-blocks' ) );
	}
	check_admin_referer( 'marine_blocks_pdp_related_copy' );

	$page_id = isset( $_POST['copy_page_id'] ) && is_scalar( $_POST['copy_page_id'] ) ? absint( $_POST['copy_page_id'] ) : 0;
	$copied  = marine_blocks_pdp_related_copy_from_page( $page_id );

	$args = array( 'page' => 'skvn-marine-pdp-related' );
	if ( is_wp_error( $copied ) ) {
		$args['copy_error'] = rawurlencode( $copied->get_error_code() );
	} else {
		$args['copied'] = 'true';
	}

	wp_safe_redirect( add_query_arg( $args, admin_url( 'admin.php' ) ) );
	exit;
}

/**
 * Render the site default related products settings page.
 *
 * @return void
 */
function marine_blocks_pdp_related_admin_render_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	$profile  = marine_blocks_sanitize_pdp_related(
		get_option( MARINE_BLOCKS_PDP_RELATED_OPTION, array() )
	);
	$owner_on = marine_blocks_pdp_related_is_active( $profile );
	$disabled = $owner_on ? '' : ' disabled="disabled"';
	$pages    = marine_blocks_pdp_related_collection_pages();
	?>
	<div class="wrap">
		<h1><?php echo esc_html__( 'Related products', 'marine-blocks' ); ?></h1>
		<p><?php echo esc_html__( 'Site default for PDP related cards. Products with Override stay on their own profile until you use site default or promote from another product.', 'marine-blocks' ); ?></p>
		<?php if ( isset( $_GET['updated'] ) && 'true' === $_GET['updated'] ) : ?>
			<div class="notice notice-success is-dismissible"><p><?php echo esc_html__( 'Settings saved.', 'marine-blocks' ); ?></p></div>
		<?php endif; ?>
		<?php if ( isset( $_GET['copied'] ) && 'true' === $_GET['copied'] ) : ?>
			<div class="notice notice-success is-dismissible"><p><?php echo esc_html__( 'Copied from the page. Not linked to the source block.', 'marine-blocks' ); ?></p></div>
		<?php endif; ?>
		<?php if ( isset( $_GET['copy_error'] ) && is_string( $_GET['copy_error'] ) ) : ?>
			<div class="notice notice-error is-dismissible"><p><?php echo esc_html__( 'Copy failed. Check the page and try again.', 'marine-blocks' ); ?></p></div>
		<?php endif; ?>

		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="marine_blocks_pdp_related_save" />
			<?php wp_nonce_field( 'marine_blocks_pdp_related_admin' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><?php echo esc_html__( 'SKVN related cards', 'marine-blocks' ); ?></th>
					<td>
						<label>
							<input type="checkbox" name="skvn_pdp_related_useCustomRelatedCard" value="1" <?php checked( $owner_on ); ?> />
							<?php echo esc_html__( 'Use SKVN related cards', 'marine-blocks' ); ?>
						</label>
						<p class="description"><?php echo esc_html__( 'When off, WooCommerce native related products render on the storefront.', 'marine-blocks' ); ?></p>
					</td>
				</tr>
			</table>
			<?php
			// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- classic HTML builder escapes internally.
			echo marine_blocks_pdp_related_classic_controls_html( $profile, 'skvn_pdp_related_', $disabled );
			?>
			<?php submit_button( __( 'Save settings', 'marine-blocks' ) ); ?>
		</form>

		<hr />
		<h2><?php echo esc_html__( 'Copy card settings (from a page)', 'marine-blocks' ); ?></h2>
		<p><?php echo esc_html__( 'Optional bootstrap from a marketing page — not Promote. To apply settings tested on a product, use the product editor: Related products → Update → Apply to all products.', 'marine-blocks' ); ?></p>
		<p><?php echo esc_html__( 'Uses the first Product Collection block on the page only. Card styling is copied; query, layout and typography token keys are not.', 'marine-blocks' ); ?></p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="marine_blocks_pdp_related_copy" />
			<?php wp_nonce_field( 'marine_blocks_pdp_related_copy' ); ?>
			<p>
				<label for="skvn-copy-page-id"><?php echo esc_html__( 'Source page', 'marine-blocks' ); ?></label><br />
				<select id="skvn-copy-page-id" name="copy_page_id" required>
					<option value=""><?php echo esc_html__( 'Select a page', 'marine-blocks' ); ?></option>
					<?php foreach ( $pages as $page ) : ?>
						<option value="<?php echo esc_attr( $page['value'] ); ?>"><?php echo esc_html( $page['label'] ); ?></option>
					<?php endforeach; ?>
				</select>
			</p>
			<?php if ( array() === $pages ) : ?>
				<p><?php echo esc_html__( 'No published pages with a Product Collection block were found.', 'marine-blocks' ); ?></p>
			<?php else : ?>
				<?php submit_button( __( 'Copy card settings', 'marine-blocks' ), 'secondary', 'submit', false ); ?>
			<?php endif; ?>
		</form>
	</div>
	<?php
}

// ---------------------------------------------------------------------------
// Per-product override meta — REST + classic editor (plan076 §9)
// ---------------------------------------------------------------------------

/**
 * Register the per-product related override meta for the block editor REST API.
 *
 * @return void
 */
function marine_blocks_register_pdp_related_meta() {
	if ( ! post_type_exists( 'product' ) ) {
		return;
	}

	register_post_meta(
		'product',
		MARINE_BLOCKS_PDP_RELATED_META,
		array(
			'type'              => 'object',
			'single'            => true,
			'show_in_rest'      => array(
				'schema' => array(
					'type'                 => 'object',
					'additionalProperties' => false,
					'properties'           => marine_blocks_pdp_related_rest_schema_properties(),
				),
			),
			'auth_callback'     => static function ( $allowed, $meta_key, $post_id ) {
				unset( $allowed, $meta_key );
				return current_user_can( 'edit_post', $post_id );
			},
			'sanitize_callback' => 'marine_blocks_sanitize_pdp_related_meta',
		)
	);
}

/**
 * REST schema properties for the per-product related override meta.
 *
 * @return array<string,array<string,mixed>>
 */
function marine_blocks_pdp_related_rest_schema_properties() {
	$props = array(
		'override' => array(
			'type' => 'boolean',
		),
	);
	$action_colors = marine_blocks_pdp_related_action_color_slugs();
	$enums         = array(
		'imageRatio'                 => array( '1:1', '4:3', '3:2', '16:9', 'auto' ),
		'mediaLayout'                => array( 'flush', 'padded', 'floating' ),
		'chipStyle'                  => array( 'tag', 'hashtag', 'dot', 'plain' ),
		'productActionMode'          => array( 'view', 'quote', 'both', 'custom' ),
		'actionBackgroundColor'      => $action_colors,
		'actionTextColor'            => $action_colors,
		'actionHoverBackgroundColor' => $action_colors,
		'actionHoverTextColor'       => $action_colors,
	);
	$bools = array(
		'useCustomRelatedCard', 'showImage', 'showProductTags', 'showProductCategories',
		'showSpecChips', 'chipAllowTags', 'chipAllowCategories',
	);
	$ints = array(
		'displayTagLimit' => array( 'min' => 0, 'max' => 10 ),
		'relatedCount'    => array( 'min' => 1, 'max' => 10 ),
	);

	foreach ( marine_blocks_get_default_pdp_related() as $key => $default ) {
		if ( in_array( $key, $bools, true ) ) {
			$props[ $key ] = array( 'type' => 'boolean' );
			continue;
		}
		if ( isset( $enums[ $key ] ) ) {
			$props[ $key ] = array(
				'type' => 'string',
				'enum' => $enums[ $key ],
			);
			continue;
		}
		if ( isset( $ints[ $key ] ) ) {
			$props[ $key ] = array(
				'type'    => 'integer',
				'minimum' => $ints[ $key ]['min'],
				'maximum' => $ints[ $key ]['max'],
			);
			continue;
		}
		if ( 'customActionUrl' === $key || 'chipColorScheme' === $key ) {
			$props[ $key ] = array( 'type' => 'string' );
		}
	}

	return $props;
}

/**
 * Classic editor meta box when the block editor is off for products.
 *
 * @return void
 */
function marine_blocks_pdp_related_meta_box() {
	if ( function_exists( 'use_block_editor_for_post_type' ) && use_block_editor_for_post_type( 'product' ) ) {
		return;
	}

	add_meta_box(
		'skvn-pdp-related',
		__( 'Related products', 'marine-blocks' ),
		'marine_blocks_pdp_related_meta_box_render',
		'product',
		'side',
		'default'
	);
}

/**
 * Render classic related override meta box.
 *
 * @param WP_Post $post Product post.
 * @return void
 */
function marine_blocks_pdp_related_meta_box_render( $post ) {
	wp_nonce_field( 'skvn_pdp_related_nonce', 'skvn_pdp_related_nonce' );
	$meta    = get_post_meta( $post->ID, MARINE_BLOCKS_PDP_RELATED_META, true );
	$stored  = is_array( $meta ) ? $meta : array( 'override' => false );
	$enabled = ! empty( $stored['override'] );
	$profile = $enabled ? marine_blocks_sanitize_pdp_related( $stored ) : marine_blocks_get_default_pdp_related();

	marine_blocks_pdp_related_classic_fields( $profile, $enabled, 'skvn_pdp_related_' );
}

/**
 * Output shared classic related fields.
 *
 * Classic keeps every field active while the override is on; the disabled
 * rules (allowlist follows its show switch) stay in the block editor panel
 * only, so a classic save never silently drops a stored key whose companion
 * switch is currently off.
 *
 * @param array<string,mixed> $profile Profile values.
 * @param bool                $enabled Whether override is on.
 * @param string              $prefix  Field name prefix.
 * @return void
 */
function marine_blocks_pdp_related_classic_fields( array $profile, bool $enabled, string $prefix ) {
	$disabled = $enabled ? '' : ' disabled="disabled"';
	?>
	<p>
		<label>
			<input type="checkbox" name="<?php echo esc_attr( $prefix ); ?>override" value="1" <?php checked( $enabled ); ?> />
			<?php esc_html_e( 'Override related products', 'marine-blocks' ); ?>
		</label>
	</p>
	<?php if ( ! $enabled ) : ?>
		<p><?php esc_html_e( 'Using the site default.', 'marine-blocks' ); ?></p>
	<?php endif; ?>
	<p>
		<label><input type="checkbox" name="<?php echo esc_attr( $prefix ); ?>useCustomRelatedCard" value="1" <?php checked( ! empty( $profile['useCustomRelatedCard'] ) ); echo $disabled; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $disabled is a fixed attribute fragment. ?> /> <?php esc_html_e( 'Use SKVN related cards', 'marine-blocks' ); ?></label>
	</p>
	<?php
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $disabled is a fixed attribute fragment.
	echo marine_blocks_pdp_related_classic_controls_html( $profile, $prefix, $disabled );
}

/**
 * Build classic related control markup.
 *
 * @param array<string,mixed> $profile  Profile values.
 * @param string              $prefix   Field name prefix.
 * @param string              $disabled Disabled attribute fragment.
 * @return string
 */
function marine_blocks_pdp_related_classic_controls_html( array $profile, string $prefix, string $disabled ) {
	ob_start();

	$action_color_options = array(
		''               => __( 'Inherit (default)', 'marine-blocks' ),
		'skvn-blue-950'  => __( 'SKVN Blue 950', 'marine-blocks' ),
		'skvn-blue-900'  => __( 'SKVN Blue 900', 'marine-blocks' ),
		'skvn-blue-700'  => __( 'SKVN Blue 700', 'marine-blocks' ),
		'skvn-mint-100'  => __( 'SKVN Mint 100', 'marine-blocks' ),
		'skvn-gold-300'  => __( 'SKVN Gold 300', 'marine-blocks' ),
		'skvn-teal-600'  => __( 'SKVN Teal 600', 'marine-blocks' ),
		'skvn-sky-50'    => __( 'SKVN Sky 50', 'marine-blocks' ),
		'skvn-slate-700' => __( 'SKVN Slate 700', 'marine-blocks' ),
		'skvn-slate-900' => __( 'SKVN Slate 900', 'marine-blocks' ),
		'skvn-white'     => __( 'SKVN White', 'marine-blocks' ),
	);

	$selects = array(
		'imageRatio'        => array(
			'label'   => __( 'Image ratio', 'marine-blocks' ),
			'options' => array( '1:1' => '1:1', '4:3' => '4:3', '3:2' => '3:2', '16:9' => '16:9', 'auto' => __( 'Auto', 'marine-blocks' ) ),
		),
		'mediaLayout'       => array(
			'label'   => __( 'Media layout', 'marine-blocks' ),
			'options' => array(
				'flush'    => __( 'Flush', 'marine-blocks' ),
				'padded'   => __( 'Padded', 'marine-blocks' ),
				'floating' => __( 'Floating', 'marine-blocks' ),
			),
		),
		'chipStyle'         => array(
			'label'   => __( 'Chip style', 'marine-blocks' ),
			'options' => array(
				'tag'     => __( 'Tag', 'marine-blocks' ),
				'hashtag' => __( 'Hashtag', 'marine-blocks' ),
				'dot'     => __( 'Dot', 'marine-blocks' ),
				'plain'   => __( 'Plain', 'marine-blocks' ),
			),
		),
		'chipColorScheme'   => array(
			'label'   => __( 'Chip color', 'marine-blocks' ),
			'options' => array(
				''        => __( 'None', 'marine-blocks' ),
				'primary' => __( 'Primary', 'marine-blocks' ),
				'accent'  => __( 'Accent', 'marine-blocks' ),
				'surface' => __( 'Surface', 'marine-blocks' ),
				'text'    => __( 'Text', 'marine-blocks' ),
			),
		),
		'productActionMode' => array(
			'label'   => __( 'Card action', 'marine-blocks' ),
			'options' => array(
				'view'   => __( 'View product', 'marine-blocks' ),
				'quote'  => __( 'Request quote', 'marine-blocks' ),
				'both'   => __( 'Both', 'marine-blocks' ),
				'custom' => __( 'Custom URL', 'marine-blocks' ),
			),
		),
		'actionBackgroundColor' => array(
			'label'   => __( 'Button background', 'marine-blocks' ),
			'options' => $action_color_options,
		),
		'actionTextColor' => array(
			'label'   => __( 'Button text', 'marine-blocks' ),
			'options' => $action_color_options,
		),
		'actionHoverBackgroundColor' => array(
			'label'   => __( 'Button hover background', 'marine-blocks' ),
			'options' => $action_color_options,
		),
		'actionHoverTextColor' => array(
			'label'   => __( 'Button hover text', 'marine-blocks' ),
			'options' => $action_color_options,
		),
	);

	foreach ( $selects as $key => $field ) {
		echo '<p><label for="' . esc_attr( $prefix . $key ) . '">' . esc_html( $field['label'] ) . '</label><br />';
		echo '<select id="' . esc_attr( $prefix . $key ) . '" name="' . esc_attr( $prefix . $key ) . '"' . $disabled . '>';
		foreach ( $field['options'] as $value => $label ) {
			echo '<option value="' . esc_attr( $value ) . '"' . selected( $profile[ $key ] ?? '', $value, false ) . '>' . esc_html( $label ) . '</option>';
		}
		echo '</select></p>';
	}

	echo '<p><label for="' . esc_attr( $prefix . 'customActionUrl' ) . '">' . esc_html__( 'Custom action URL', 'marine-blocks' ) . '</label><br />';
	echo '<input type="text" id="' . esc_attr( $prefix . 'customActionUrl' ) . '" name="' . esc_attr( $prefix . 'customActionUrl' ) . '" value="' . esc_attr( (string) ( $profile['customActionUrl'] ?? '' ) ) . '" class="widefat"' . $disabled . ' /></p>';

	echo '<p><label for="' . esc_attr( $prefix . 'displayTagLimit' ) . '">' . esc_html__( 'Chip limit per product', 'marine-blocks' ) . '</label><br />';
	echo '<input type="number" id="' . esc_attr( $prefix . 'displayTagLimit' ) . '" name="' . esc_attr( $prefix . 'displayTagLimit' ) . '" min="0" max="10" step="1" value="' . esc_attr( (string) ( $profile['displayTagLimit'] ?? 3 ) ) . '"' . $disabled . ' /></p>';

	echo '<p><label for="' . esc_attr( $prefix . 'relatedCount' ) . '">' . esc_html__( 'Related products count', 'marine-blocks' ) . '</label><br />';
	echo '<input type="number" id="' . esc_attr( $prefix . 'relatedCount' ) . '" name="' . esc_attr( $prefix . 'relatedCount' ) . '" min="1" max="10" step="1" value="' . esc_attr( (string) ( $profile['relatedCount'] ?? 4 ) ) . '"' . $disabled . ' /></p>';

	$toggles = array(
		'showImage'             => __( 'Show image', 'marine-blocks' ),
		'showProductTags'       => __( 'Show product tags', 'marine-blocks' ),
		'showProductCategories' => __( 'Show product categories', 'marine-blocks' ),
		'showSpecChips'         => __( 'Show specification chips', 'marine-blocks' ),
		'chipAllowTags'         => __( 'Allow product tags', 'marine-blocks' ),
		'chipAllowCategories'   => __( 'Allow product categories', 'marine-blocks' ),
	);

	foreach ( $toggles as $key => $label ) {
		$checked = ! empty( $profile[ $key ] ) ? ' checked="checked"' : '';
		echo '<p><label><input type="checkbox" name="' . esc_attr( $prefix . $key ) . '" value="1"' . $checked . $disabled . ' /> ' . esc_html( $label ) . '</label></p>';
	}

	return (string) ob_get_clean();
}

/**
 * Save classic meta box submission.
 *
 * The block editor never sends this nonce, so the handler returns there and
 * REST keeps write ownership with the meta sanitize callback.
 *
 * @param int     $post_id Post ID.
 * @param WP_Post $post    Post object.
 * @return void
 */
function marine_blocks_pdp_related_save_classic( $post_id, $post ) {
	unset( $post );
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! isset( $_POST['skvn_pdp_related_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['skvn_pdp_related_nonce'] ) ), 'skvn_pdp_related_nonce' ) ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$prefix   = 'skvn_pdp_related_';
	$override = isset( $_POST[ $prefix . 'override' ] );
	if ( ! $override ) {
		update_post_meta( $post_id, MARINE_BLOCKS_PDP_RELATED_META, array( 'override' => false ) );
		return;
	}

	$raw = array( 'override' => true );
	foreach ( array( 'useCustomRelatedCard', 'showImage', 'showProductTags', 'showProductCategories', 'showSpecChips', 'chipAllowTags', 'chipAllowCategories' ) as $key ) {
		$raw[ $key ] = isset( $_POST[ $prefix . $key ] );
	}
	foreach ( array( 'imageRatio', 'mediaLayout', 'chipStyle', 'chipColorScheme', 'productActionMode', 'customActionUrl', 'actionBackgroundColor', 'actionTextColor', 'actionHoverBackgroundColor', 'actionHoverTextColor', 'displayTagLimit', 'relatedCount' ) as $key ) {
		$raw[ $key ] = isset( $_POST[ $prefix . $key ] ) && is_string( $_POST[ $prefix . $key ] ) ? sanitize_text_field( wp_unslash( $_POST[ $prefix . $key ] ) ) : '';
	}

	update_post_meta( $post_id, MARINE_BLOCKS_PDP_RELATED_META, marine_blocks_sanitize_pdp_related_meta( $raw ) );
}

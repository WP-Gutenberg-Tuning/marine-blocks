<?php
/**
 * Plugin Name: Marine Blocks
 * Description: Custom Gutenberg blocks for Marine Blocks.
 * Version: 1.4.1
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Text Domain: marine-blocks
 * Update URI: false
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'MARINE_BLOCKS_PLUGIN_FILE' ) ) {
	define( 'MARINE_BLOCKS_PLUGIN_FILE', __FILE__ );
}

if ( ! defined( 'MARINE_BLOCKS_PLUGIN_DIR' ) ) {
	define( 'MARINE_BLOCKS_PLUGIN_DIR', __DIR__ );
}

/**
 * Basename of the pre-1.4.0 plugin.
 *
 * That copy declares the same skvn_marine_blocks_* functions with no function_exists() guard.
 *
 * @return string
 */
function marine_blocks_legacy_plugin_basename() {
	return 'skvn-marine-blocks/skvn-marine-blocks.php';
}

/**
 * Deactivate SKVN Marine Blocks when this plugin is active.
 *
 * The active-plugin list for the current request is already fixed, so the legacy
 * file can still be included once. The shared function names are declared later.
 *
 * @return void
 */
function marine_blocks_deactivate_legacy_plugin() {
	$legacy  = marine_blocks_legacy_plugin_basename();
	$plugins = (array) get_option( 'active_plugins', array() );
	$network = is_multisite() ? (array) get_site_option( 'active_sitewide_plugins', array() ) : array();

	if ( ! in_array( $legacy, $plugins, true ) && ! isset( $network[ $legacy ] ) ) {
		return;
	}

	if ( ! function_exists( 'deactivate_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}

	deactivate_plugins( $legacy, true );
	set_transient( 'marine_blocks_legacy_plugin_deactivated', 1, DAY_IN_SECONDS );
}

/**
 * Keep the legacy plugin out of the site active list.
 *
 * @param mixed $plugins Plugin list being saved.
 * @return mixed
 */
function marine_blocks_strip_legacy_active_plugin( $plugins ) {
	$legacy = marine_blocks_legacy_plugin_basename();

	if ( is_array( $plugins ) && in_array( $legacy, $plugins, true ) ) {
		$plugins = array_values( array_diff( $plugins, array( $legacy ) ) );
		set_transient( 'marine_blocks_legacy_plugin_deactivated', 1, DAY_IN_SECONDS );
	}

	return $plugins;
}

/**
 * Keep the legacy plugin out of the network active list.
 *
 * @param mixed $plugins Network plugin map being saved.
 * @return mixed
 */
function marine_blocks_strip_legacy_network_plugin( $plugins ) {
	$legacy = marine_blocks_legacy_plugin_basename();

	if ( is_array( $plugins ) && isset( $plugins[ $legacy ] ) ) {
		unset( $plugins[ $legacy ] );
		set_transient( 'marine_blocks_legacy_plugin_deactivated', 1, DAY_IN_SECONDS );
	}

	return $plugins;
}

/**
 * Tell an admin that the legacy plugin was turned off.
 *
 * @return void
 */
function marine_blocks_legacy_plugin_deactivated_notice() {
	if ( ! current_user_can( 'activate_plugins' ) ) {
		return;
	}

	if ( ! get_transient( 'marine_blocks_legacy_plugin_deactivated' ) ) {
		return;
	}

	delete_transient( 'marine_blocks_legacy_plugin_deactivated' );

	echo '<div class="notice notice-warning"><p>';
	esc_html_e( 'SKVN Marine Blocks was deactivated because Marine Blocks replaces it.', 'marine-blocks' );
	echo '</p></div>';
}

marine_blocks_deactivate_legacy_plugin();
add_filter( 'pre_update_option_active_plugins', 'marine_blocks_strip_legacy_active_plugin' );
add_filter( 'pre_update_site_option_active_sitewide_plugins', 'marine_blocks_strip_legacy_network_plugin' );
add_action( 'admin_notices', 'marine_blocks_legacy_plugin_deactivated_notice' );
add_action( 'network_admin_notices', 'marine_blocks_legacy_plugin_deactivated_notice' );

require_once __DIR__ . '/modules/footer-settings/footer-settings.php';
require_once __DIR__ . '/modules/header-settings/header-settings.php';
require_once __DIR__ . '/modules/seo-settings/seo-settings.php';
require_once __DIR__ . '/modules/collection-render/collection-render.php';
require_once __DIR__ . '/modules/category-grid/category-grid.php';
require_once __DIR__ . '/modules/slider-render/slider-render.php';
require_once __DIR__ . '/modules/step-slider-render/step-slider-render.php';
require_once __DIR__ . '/modules/step-fill-presets/step-fill-presets.php';
require_once __DIR__ . '/modules/feature-showcase-render/feature-showcase-render.php';
require_once __DIR__ . '/modules/typography-settings/typography-settings.php';
require_once __DIR__ . '/modules/product-design/product-design.php';
require_once __DIR__ . '/modules/product-summary/product-summary.php';
require_once __DIR__ . '/modules/pdp-related-settings/pdp-related-settings.php';
require_once __DIR__ . '/modules/core-control/core-control.php';
require_once __DIR__ . '/modules/sidebar-blog-content/sidebar-blog-content.php';
require_once __DIR__ . '/modules/preloader-settings/preloader-settings.php';

add_action( 'init', 'marine_blocks_register_blocks' );
add_action( 'enqueue_block_editor_assets', 'marine_blocks_enqueue_editor_script', 1 );
// Priority 20: runs after the SKVN theme enqueues skvn-marine-style (priority 10).
add_action( 'wp_enqueue_scripts', 'marine_blocks_card_chrome_theme_dependency', 20 );
add_filter( 'block_categories_all', 'marine_blocks_register_category' );

/**
 * Enqueue editor bundle with registered dependency order (see index.ts.asset.php).
 *
 * @return void
 */
function marine_blocks_enqueue_editor_script() {
	if ( wp_script_is( 'marine-blocks-editor', 'registered' ) ) {
		wp_enqueue_script( 'marine-blocks-editor' );
	}
}

/**
 * Register Marine inserter categories at the front of the inserter.
 *
 * Order is Marine Slider, Marine Collection, Marine Layout. No empty
 * Marine Blocks / skvn-marine category. Icons stay deferred (plan 056).
 *
 * @param array $categories Existing block categories.
 * @return array
 */
function marine_blocks_register_category( $categories ) {
	foreach ( $categories as $category ) {
		if ( isset( $category['slug'] ) && 'marine-slider' === $category['slug'] ) {
			return $categories;
		}
	}

	array_unshift(
		$categories,
		array(
			'slug'  => 'marine-slider',
			'title' => __( 'Marine Slider', 'marine-blocks' ),
		),
		array(
			'slug'  => 'marine-collection',
			'title' => __( 'Marine Collection', 'marine-blocks' ),
		),
		array(
			'slug'  => 'marine-layout',
			'title' => __( 'Marine Layout', 'marine-blocks' ),
		)
	);

	return $categories;
}

/**
 * Editor bundle dependencies when build/index.ts.asset.php is missing from deploy.
 *
 * Mirror @wordpress/scripts output; stale list is better than empty deps (race → React #130).
 *
 * @return string[]
 */
function marine_blocks_editor_script_fallback_dependencies() {
	return array(
		'react-jsx-runtime',
		'wp-api-fetch',
		'wp-block-editor',
		'wp-blocks',
		'wp-components',
		'wp-core-data',
		'wp-data',
		'wp-edit-post',
		'wp-editor',
		'wp-element',
		'wp-hooks',
		'wp-html-entities',
		'wp-i18n',
		'wp-notices',
		'wp-plugins',
		'wp-primitives',
		'wp-rich-text',
		'wp-url',
	);
}

/**
 * Point a block-name list at the pre-1.4.0 namespace.
 *
 * @param mixed $names Block names from the current registration.
 * @return mixed
 */
function marine_blocks_legacy_block_names( $names ) {
	if ( ! is_array( $names ) ) {
		return $names;
	}

	$legacy = array();
	foreach ( $names as $name ) {
		$legacy[] = is_string( $name ) ? str_replace( 'marine-blocks/', 'skvn-marine/', $name ) : $name;
	}

	return $legacy;
}

/**
 * Register skvn-marine/{slug} beside marine-blocks/{slug}.
 *
 * Saved content keeps the old name until the content tool runs. The alias is
 * hidden from the inserter. Remove the registration with that tool, not in 1.4.0.
 *
 * @param string $slug Block directory slug.
 * @return void
 */
function marine_blocks_register_legacy_block( $slug ) {
	if ( ! class_exists( 'WP_Block_Type_Registry' ) ) {
		return;
	}

	$registry     = WP_Block_Type_Registry::get_instance();
	$primary_name = 'marine-blocks/' . $slug;
	$legacy_name  = 'skvn-marine/' . $slug;
	if ( ! $registry->is_registered( $primary_name ) || $registry->is_registered( $legacy_name ) ) {
		return;
	}

	$primary  = $registry->get_registered( $primary_name );
	$supports = is_array( $primary->supports ) ? $primary->supports : array();
	$supports['inserter'] = false;
	$args     = array(
		'api_version'      => $primary->api_version,
		'title'            => $primary->title,
		'description'      => $primary->description,
		'category'         => $primary->category,
		'attributes'       => $primary->attributes,
		'supports'         => $supports,
		'uses_context'     => $primary->uses_context,
		'provides_context' => $primary->provides_context,
		'parent'           => marine_blocks_legacy_block_names( $primary->parent ),
	);

	if ( is_callable( $primary->render_callback ) ) {
		$args['render_callback'] = $primary->render_callback;
	}
	if ( property_exists( $primary, 'skip_inner_blocks' ) && ! empty( $primary->skip_inner_blocks ) ) {
		$args['skip_inner_blocks'] = true;
	}
	if ( property_exists( $primary, 'allowed_blocks' ) && is_array( $primary->allowed_blocks ) ) {
		$args['allowed_blocks'] = marine_blocks_legacy_block_names( $primary->allowed_blocks );
	}

	// Saved skvn-marine/* blocks render through this alias. Asset handles live on
	// the primary type; without this copy the frontend prints the markup and
	// never enqueues the slider CSS or view script.
	$asset_handles = array(
		'editor_script_handles',
		'script_handles',
		'view_script_handles',
		'view_script_module_ids',
		'editor_style_handles',
		'style_handles',
		'view_style_handles',
	);
	foreach ( $asset_handles as $handle_key ) {
		if ( ! empty( $primary->$handle_key ) && is_array( $primary->$handle_key ) ) {
			$args[ $handle_key ] = $primary->$handle_key;
		}
	}

	register_block_type( $legacy_name, $args );
}

/**
 * Attach the SKVN theme stylesheet dependency to the card chrome handle, but
 * only when that handle is actually registered (SKVN theme active, frontend).
 *
 * WordPress 6.9.1+ drops assets whose dependency is not registered, so the
 * dependency must stay conditional: theme inactive or block editor context
 * (which never registers skvn-marine-style) must load card chrome standalone.
 * The dependency is what makes plugin chrome load after the theme stylesheet
 * and win equal-specificity ties (theme still ships duplicate card rules).
 *
 * @return void
 */
function marine_blocks_card_chrome_theme_dependency() {
	if ( ! wp_style_is( 'skvn-marine-card-chrome', 'registered' ) ) {
		return;
	}

	if ( ! wp_style_is( 'skvn-marine-style', 'registered' ) ) {
		return;
	}

	$card_chrome = wp_styles()->query( 'skvn-marine-card-chrome' );

	if ( $card_chrome && ! in_array( 'skvn-marine-style', $card_chrome->deps, true ) ) {
		$card_chrome->deps[] = 'skvn-marine-style';
	}
}

/**
 * Register Marine Blocks custom blocks.
 *
 * @return void
 */
function marine_blocks_register_blocks() {
	if ( ! function_exists( 'register_block_type' ) ) {
		return;
	}
	$card_style_deps = marine_blocks_register_product_card_assets() ? array( 'skvn-marine-product-card' ) : array();

	$editor_script = __DIR__ . '/build/index.ts.js';
	$editor_asset  = __DIR__ . '/build/index.ts.asset.php';
	$editor_deps   = array();
	$editor_ver    = file_exists( $editor_script ) ? filemtime( $editor_script ) : '0.1.0';

	if ( file_exists( $editor_asset ) ) {
		$asset       = require $editor_asset;
		$editor_deps = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
		$editor_ver  = isset( $asset['version'] ) ? $asset['version'] : $editor_ver;
		// wp-scripts may omit wp-editor / wp-edit-post; missing file on deploy used to clear deps (DP-20 → React #130).
		$editor_deps = array_values(
			array_unique(
				array_merge( $editor_deps, marine_blocks_editor_script_fallback_dependencies() )
			)
		);
	} elseif ( file_exists( $editor_script ) ) {
		$editor_deps = marine_blocks_editor_script_fallback_dependencies();
	}

	if ( file_exists( $editor_script ) ) {
		wp_register_script(
			'marine-blocks-editor',
			plugins_url( 'build/index.ts.js', __FILE__ ),
			$editor_deps,
			$editor_ver,
			true
		);

	}

	$editor_style = __DIR__ . '/build/style-index.ts.css';

	if ( file_exists( $editor_style ) ) {
		wp_register_style(
			'marine-blocks-editor',
			plugins_url( 'build/style-index.ts.css', __FILE__ ),
			$card_style_deps,
			filemtime( $editor_style )
		);
	}

	$view_script = __DIR__ . '/build/view.ts.js';
	$view_asset  = __DIR__ . '/build/view.ts.asset.php';
	$view_deps   = array();
	$view_ver    = file_exists( $view_script ) ? filemtime( $view_script ) : '0.1.0';

	if ( file_exists( $view_asset ) ) {
		$asset     = require $view_asset;
		$view_deps = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
		$view_ver  = isset( $asset['version'] ) ? $asset['version'] : $view_ver;
	} elseif ( file_exists( $view_script ) ) {
		$view_deps = array( 'wp-i18n' );
	}

	if ( file_exists( $view_script ) ) {
		wp_register_script(
			'skvn-marine-slider-view',
			plugins_url( 'build/view.ts.js', __FILE__ ),
			$view_deps,
			$view_ver,
			true
		);
	}

	$slider_core_style = __DIR__ . '/build/view.ts.css';

	if ( file_exists( $slider_core_style ) ) {
		wp_register_style(
			'skvn-marine-slider-core',
			plugins_url( 'build/view.ts.css', __FILE__ ),
			array(),
			filemtime( $slider_core_style )
		);
	}

	$slider_style = __DIR__ . '/build/style-view.ts.css';

	if ( file_exists( $slider_style ) ) {
		wp_register_style(
			'skvn-marine-slider-view',
			plugins_url( 'build/style-view.ts.css', __FILE__ ),
			wp_style_is( 'skvn-marine-slider-core', 'registered' )
				? array( 'skvn-marine-slider-core' )
				: array(),
			filemtime( $slider_style )
		);
	}

	$slider_editor_style = __DIR__ . '/assets/css/slider-editor.css';
	if ( file_exists( $slider_editor_style ) ) {
		wp_register_style(
			'skvn-marine-slider-editor',
			plugins_url( 'assets/css/slider-editor.css', __FILE__ ),
			wp_style_is( 'skvn-marine-slider-view', 'registered' )
				? array( 'skvn-marine-slider-view' )
				: array(),
			filemtime( $slider_editor_style )
		);
	}

	$step_slider_view_script = __DIR__ . '/build/frontend.ts.js';
	$step_slider_view_asset  = __DIR__ . '/build/frontend.ts.asset.php';
	$step_slider_view_deps   = array();
	$step_slider_view_ver    = file_exists( $step_slider_view_script ) ? filemtime( $step_slider_view_script ) : '1.3.23';

	if ( file_exists( $step_slider_view_asset ) ) {
		$asset                = require $step_slider_view_asset;
		$step_slider_view_deps = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
		$step_slider_view_ver  = isset( $asset['version'] ) ? $asset['version'] : $step_slider_view_ver;
	}

	if ( file_exists( $step_slider_view_script ) ) {
		wp_register_script(
			'skvn-marine-step-slider-view',
			plugins_url( 'build/frontend.ts.js', __FILE__ ),
			$step_slider_view_deps,
			$step_slider_view_ver,
			true
		);
		wp_add_inline_script(
			'skvn-marine-step-slider-view',
			marine_blocks_step_slider_boot_fallback_js(),
			'before'
		);
		if ( ! has_filter( 'wp_preload_resources', 'marine_blocks_preload_step_slider_view' ) ) {
			add_filter( 'wp_preload_resources', 'marine_blocks_preload_step_slider_view' );
		}
	}

	$step_slider_core_style = __DIR__ . '/build/frontend.ts.css';

	if ( file_exists( $step_slider_core_style ) ) {
		wp_register_style(
			'skvn-marine-step-slider-core',
			plugins_url( 'build/frontend.ts.css', __FILE__ ),
			array(),
			filemtime( $step_slider_core_style )
		);
	}

	$step_slider_style = __DIR__ . '/build/style-frontend.ts.css';

	if ( file_exists( $step_slider_style ) ) {
		wp_register_style(
			'skvn-marine-step-slider-view',
			plugins_url( 'build/style-frontend.ts.css', __FILE__ ),
			wp_style_is( 'skvn-marine-step-slider-core', 'registered' )
				? array( 'skvn-marine-step-slider-core' )
				: array(),
			filemtime( $step_slider_style )
		);
	}

	// editor.css is not named style.css, so wp-scripts emits it as index.ts.css.
	// The shared editor handle only loads style-index.ts.css.
	$step_slider_editor_style = __DIR__ . '/build/index.ts.css';

	if ( file_exists( $step_slider_editor_style ) ) {
		wp_register_style(
			'skvn-marine-step-slider-editor',
			plugins_url( 'build/index.ts.css', __FILE__ ),
			wp_style_is( 'marine-blocks-editor', 'registered' )
				? array( 'marine-blocks-editor' )
				: array(),
			filemtime( $step_slider_editor_style )
		);
	}

	$motion_script = __DIR__ . '/build/motion-view.ts.js';
	$motion_asset  = __DIR__ . '/build/motion-view.ts.asset.php';
	$motion_deps   = array();
	$motion_ver    = file_exists( $motion_script ) ? filemtime( $motion_script ) : '1.2.0';

	if ( file_exists( $motion_asset ) ) {
		$asset       = require $motion_asset;
		$motion_deps = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
		$motion_ver  = isset( $asset['version'] ) ? $asset['version'] : $motion_ver;
	}

	if ( file_exists( $motion_script ) ) {
		wp_register_script(
			'marine-blocks-motion-view',
			plugins_url( 'build/motion-view.ts.js', __FILE__ ),
			$motion_deps,
			$motion_ver,
			true
		);
	}

	$motion_style = __DIR__ . '/build/motion-view.ts.css';

	if ( file_exists( $motion_style ) ) {
		wp_register_style(
			'marine-blocks-motion',
			plugins_url( 'build/motion-view.ts.css', __FILE__ ),
			array(),
			filemtime( $motion_style )
		);
	}

	$collection_view_script = __DIR__ . '/build/collection-view.ts.js';
	$collection_view_asset  = __DIR__ . '/build/collection-view.ts.asset.php';
	$collection_view_deps   = array();
	$collection_view_ver    = file_exists( $collection_view_script ) ? filemtime( $collection_view_script ) : '1.3.3';

	if ( file_exists( $collection_view_asset ) ) {
		$asset                = require $collection_view_asset;
		$collection_view_deps = isset( $asset['dependencies'] ) ? $asset['dependencies'] : array();
		$collection_view_ver  = isset( $asset['version'] ) ? $asset['version'] : $collection_view_ver;
	}

	if ( file_exists( $collection_view_script ) ) {
		wp_register_script(
			'marine-blocks-collection-view',
			plugins_url( 'build/collection-view.ts.js', __FILE__ ),
			$collection_view_deps,
			$collection_view_ver,
			true
		);
	}

	$collection_view_style = __DIR__ . '/build/collection-view.ts.css';

	if ( file_exists( $collection_view_style ) ) {
		wp_register_style(
			'marine-blocks-collection-view',
			plugins_url( 'build/collection-view.ts.css', __FILE__ ),
			$card_style_deps,
			filemtime( $collection_view_style )
		);
	}

	// Small static block: its frontend needs CSS only, never the editor bundle.
	$spacer_style = __DIR__ . '/assets/css/responsive-spacer.css';
	if ( file_exists( $spacer_style ) ) {
		wp_register_style(
			'skvn-marine-responsive-spacer',
			plugins_url( 'assets/css/responsive-spacer.css', __FILE__ ),
			array(),
			filemtime( $spacer_style )
		);
	}

	$accordion_style = __DIR__ . '/assets/css/accordion.css';
	if ( file_exists( $accordion_style ) ) {
		wp_register_style(
			'skvn-marine-accordion',
			plugins_url( 'assets/css/accordion.css', __FILE__ ),
			array(),
			filemtime( $accordion_style )
		);
	}

	$card_chrome_style = __DIR__ . '/assets/css/card-chrome.css';
	if ( file_exists( $card_chrome_style ) ) {
		// Registered WITHOUT the theme dependency here (init runs before the theme
		// enqueues skvn-marine-style on wp_enqueue_scripts). The dependency is attached
		// later by marine_blocks_card_chrome_theme_dependency() so plugin card chrome
		// loads after the theme stylesheet and wins equal-specificity ties (theme still
		// ships duplicate card rules). WordPress 6.9.1+ DROPS assets whose dependency is
		// not registered, so an unconditional dep would unload card chrome whenever the
		// SKVN theme is inactive (and in the editor, which never registers it).
		wp_register_style(
			'skvn-marine-card-chrome',
			plugins_url( 'assets/css/card-chrome.css', __FILE__ ),
			array(),
			filemtime( $card_chrome_style )
		);
	}

	$blocks = array(
		'responsive-spacer',
		'slider',
		'slide',
		'step-slider',
		'step-slide',
		'accordion',
		'card-grid',
		'card',
		'feature-showcase',
		'post-collection',
		'product-collection',
		'product-category-grid',
	);

	foreach ( $blocks as $block ) {
		$block_path = __DIR__ . '/build/' . $block;

		if ( file_exists( $block_path . '/block.json' ) ) {
			$args = array();

			if ( wp_script_is( 'marine-blocks-editor', 'registered' ) ) {
				$args['editor_script'] = 'marine-blocks-editor';
			}

			if (
				in_array( $block, array( 'slider', 'slide', 'feature-showcase', 'responsive-spacer' ), true ) &&
				wp_style_is( 'marine-blocks-editor', 'registered' )
			) {
				$args['editor_style_handles'] = array( 'marine-blocks-editor' );
			}

			if (
				in_array( $block, array( 'slider', 'slide' ), true ) &&
				wp_style_is( 'skvn-marine-slider-view', 'registered' )
			) {
				$args['editor_style_handles'][] = 'skvn-marine-slider-view';
			}

			if (
				in_array( $block, array( 'slider', 'slide' ), true ) &&
				wp_style_is( 'skvn-marine-slider-editor', 'registered' )
			) {
				$args['editor_style_handles'][] = 'skvn-marine-slider-editor';
			}

			if ( 'slider' === $block && wp_script_is( 'skvn-marine-slider-view', 'registered' ) ) {
				$args['view_script'] = 'skvn-marine-slider-view';
			}

			if ( 'slider' === $block ) {
				$args['render_callback']  = 'marine_blocks_render_slider';
				$args['skip_inner_blocks'] = true;
			}

			if ( 'slide' === $block ) {
				$args['render_callback']  = 'marine_blocks_render_slide';
				$args['skip_inner_blocks'] = true;
			}

			if (
				in_array( $block, array( 'slider', 'slide' ), true ) &&
				wp_style_is( 'skvn-marine-slider-view', 'registered' )
			) {
				$args['style_handles'] = array( 'skvn-marine-slider-view' );
			}

			if (
				in_array( $block, array( 'step-slider', 'step-slide' ), true ) &&
				wp_style_is( 'marine-blocks-editor', 'registered' ) &&
				! isset( $args['editor_style_handles'] )
			) {
				$args['editor_style_handles'] = array( 'marine-blocks-editor' );
			}

			if (
				in_array( $block, array( 'step-slider', 'step-slide' ), true ) &&
				wp_style_is( 'skvn-marine-step-slider-editor', 'registered' )
			) {
				if ( ! isset( $args['editor_style_handles'] ) ) {
					$args['editor_style_handles'] = array();
				}

				$args['editor_style_handles'][] = 'skvn-marine-step-slider-editor';
			}

			if (
				in_array( $block, array( 'step-slider', 'step-slide' ), true ) &&
				wp_style_is( 'skvn-marine-step-slider-view', 'registered' )
			) {
				$args['style_handles'] = array( 'skvn-marine-step-slider-view' );
			}

			if ( 'step-slider' === $block && wp_script_is( 'skvn-marine-step-slider-view', 'registered' ) ) {
				$args['view_script'] = 'skvn-marine-step-slider-view';
			}

			if ( 'step-slider' === $block ) {
				$args['render_callback']   = 'marine_blocks_render_step_slider';
				$args['skip_inner_blocks'] = true;
			}

			if ( 'step-slide' === $block ) {
				$args['render_callback']   = 'marine_blocks_render_step_slide';
				$args['skip_inner_blocks'] = true;
			}

			if ( 'feature-showcase' === $block ) {
				$args['render_callback'] = 'marine_blocks_render_feature_showcase';

				if ( wp_style_is( 'marine-blocks-editor', 'registered' ) ) {
					$args['style_handles'] = array( 'marine-blocks-editor' );
				}
			}

			if (
				in_array( $block, array( 'post-collection', 'product-collection', 'product-category-grid' ), true ) &&
				wp_style_is( 'marine-blocks-editor', 'registered' )
			) {
				$args['editor_style_handles'] = array( 'marine-blocks-editor' );
				$args['style_handles']        = array( 'marine-blocks-editor' );
			}

			if ( 'post-collection' === $block ) {
				$args['render_callback'] = 'marine_blocks_render_post_collection';
			}

			if ( 'product-collection' === $block ) {
				$args['render_callback'] = 'marine_blocks_render_product_collection';
			}

			if ( 'product-category-grid' === $block ) {
				$args['render_callback']   = 'marine_blocks_render_product_category_grid';
				$args['skip_inner_blocks'] = true;
			}

			if (
				in_array( $block, array( 'accordion', 'card', 'feature-showcase' ), true ) &&
				wp_script_is( 'marine-blocks-motion-view', 'registered' )
			) {
				$args['view_script_handles'] = array( 'marine-blocks-motion-view' );
			}

			if (
				in_array( $block, array( 'accordion', 'card' ), true ) &&
				wp_style_is( 'marine-blocks-motion', 'registered' )
			) {
				$args['style_handles'] = array( 'marine-blocks-motion' );

				if ( 'accordion' === $block && wp_style_is( 'skvn-marine-accordion', 'registered' ) ) {
					$args['style_handles'][]           = 'skvn-marine-accordion';
					$args['editor_style_handles']      = array( 'skvn-marine-accordion' );
				}

				if ( 'card' === $block && wp_style_is( 'skvn-marine-card-chrome', 'registered' ) ) {
					$args['style_handles'][]      = 'skvn-marine-card-chrome';
					$args['editor_style_handles'] = array( 'skvn-marine-card-chrome' );
				}
			}

			if ( 'card-grid' === $block && wp_style_is( 'skvn-marine-card-chrome', 'registered' ) ) {
				$args['style_handles']        = array( 'skvn-marine-card-chrome' );
				$args['editor_style_handles'] = array( 'skvn-marine-card-chrome' );
			}

			register_block_type( $block_path, $args );
			marine_blocks_register_legacy_block( $block );
		}
	}
}

/**
 * Enqueue the collection carousel view script and style when a carousel block renders.
 * Called from the post-collection and product-collection render callbacks.
 *
 * @return void
 */
function marine_blocks_maybe_enqueue_collection_view() {
	if ( wp_script_is( 'marine-blocks-collection-view', 'registered' ) ) {
		wp_enqueue_script( 'marine-blocks-collection-view' );
	}

	if ( wp_style_is( 'marine-blocks-collection-view', 'registered' ) ) {
		wp_enqueue_style( 'marine-blocks-collection-view' );
	}
}

/**
 * Preload the step-slider view script when the queried singular post contains the block.
 *
 * The href follows WP_Scripts::do_item() in WordPress 6.5: append ver, then
 * script_loader_src, then esc_url_raw. A missing preload does not change the CSS gate.
 *
 * @param mixed $resources Preload list from wp_preload_resources.
 * @return array
 */
function marine_blocks_preload_step_slider_view( $resources ) {
	if ( ! is_array( $resources ) ) {
		$resources = array();
	}

	if ( is_admin() || ! is_singular() ) {
		return $resources;
	}

	$post = get_queried_object();
	if ( ! ( $post instanceof WP_Post ) || ! ( has_block( 'marine-blocks/step-slider', $post ) || has_block( 'skvn-marine/step-slider', $post ) ) ) {
		return $resources;
	}

	$handle = 'skvn-marine-step-slider-view';
	if ( ! wp_script_is( $handle, 'registered' ) ) {
		return $resources;
	}

	$scripts = wp_scripts();
	if ( ! isset( $scripts->registered[ $handle ] ) ) {
		return $resources;
	}

	$obj = $scripts->registered[ $handle ];
	$src = isset( $obj->src ) ? (string) $obj->src : '';
	if ( '' === $src ) {
		return $resources;
	}

	$ver_to_add = '';
	if ( empty( $obj->ver ) && null !== $obj->ver && is_string( $scripts->default_version ) ) {
		$ver_to_add = $scripts->default_version;
	} elseif ( is_scalar( $obj->ver ) ) {
		$ver_to_add = (string) $obj->ver;
	}

	if ( '' !== $ver_to_add ) {
		$fragment = strstr( $src, '#' );
		if ( false !== $fragment ) {
			$src = substr( $src, 0, -strlen( $fragment ) );
		}
		$src .= ( false !== strpos( $src, '?' ) ? '&' : '?' ) . 'ver=' . rawurlencode( $ver_to_add );
		if ( false !== $fragment ) {
			$src .= $fragment;
		}
	}

	$src = esc_url_raw( apply_filters( 'script_loader_src', $src, $handle ) );
	if ( ! is_string( $src ) || '' === $src ) {
		return $resources;
	}

	$resources[] = array(
		'href' => $src,
		'as'   => 'script',
	);

	return $resources;
}

require_once __DIR__ . '/compat/public-functions.php';

if ( is_admin() ) {
	require_once __DIR__ . '/compat/rename-blocks-admin.php';
}

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	require_once __DIR__ . '/compat/rename-blocks-command.php';
}

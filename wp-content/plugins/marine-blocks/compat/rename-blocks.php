<?php
/**
 * Rename saved block names from skvn-marine/* to marine-blocks/*.
 *
 * Attributes, classes, URLs, and option values are left untouched.
 * Remove after saved content has been migrated.
 *
 * Shared runners used by both the WP-CLI command and the admin tool:
 *   marine_blocks_run_rename_migration( bool $execute )
 *
 * @package marine_blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Rewrite one parsed block tree.
 *
 * @param array<int,array<string,mixed>> $blocks  Parsed blocks.
 * @param int                             $renamed Running count of renamed blocks.
 * @return array<int,array<string,mixed>>
 */
function marine_blocks_rename_block_tree( array $blocks, &$renamed ) {
	foreach ( $blocks as $index => $block ) {
		if ( ! is_array( $block ) ) {
			continue;
		}

		$name = $block['blockName'] ?? '';
		if ( is_string( $name ) && 0 === strpos( $name, 'skvn-marine/' ) ) {
			$blocks[ $index ]['blockName'] = 'marine-blocks/' . substr( $name, strlen( 'skvn-marine/' ) );
			++$renamed;
		}

		$inner = $block['innerBlocks'] ?? array();
		if ( is_array( $inner ) && array() !== $inner ) {
			$blocks[ $index ]['innerBlocks'] = marine_blocks_rename_block_tree( $inner, $renamed );
		}
	}

	return $blocks;
}

/**
 * Whether a serialized content string still contains legacy block comments.
 *
 * @param string $content Serialized block markup.
 * @return bool
 */
function marine_blocks_content_has_legacy_blocks( string $content ): bool {
	return false !== strpos( $content, '<!-- wp:skvn-marine/' );
}

/**
 * Rename block names inside one serialized content string.
 *
 * @param string $content Serialized block markup.
 * @param int    $renamed Filled with the number of renamed blocks.
 * @return string|false New serialized markup, or false when nothing changed.
 */
function marine_blocks_rename_post_content( string $content, &$renamed ) {
	$renamed = 0;

	if ( '' === $content || ! marine_blocks_content_has_legacy_blocks( $content ) ) {
		return false;
	}

	$tree = marine_blocks_rename_block_tree( parse_blocks( $content ), $renamed );
	if ( $renamed < 1 ) {
		return false;
	}

	return serialize_blocks( $tree );
}

/**
 * Post IDs whose post_content still contains legacy block comments.
 *
 * @return array<int,int>
 */
function marine_blocks_legacy_post_ids(): array {
	global $wpdb;
	$like = '%' . $wpdb->esc_like( '<!-- wp:skvn-marine/' ) . '%';

	$ids = $wpdb->get_col(
		$wpdb->prepare(
			"SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s AND post_status != %s AND post_type != %s",
			$like,
			'auto-draft',
			'revision'
		)
	);

	return array_map( 'intval', (array) $ids );
}

/**
 * Rename legacy block names across all post content (posts, CPTs, wp_block, templates).
 *
 * @param bool $execute True to write; false for a dry run.
 * @return array{candidates:int,posts:int,blocks:int,skipped:array<int,int>,changed:array<int,array{id:int,blocks:int}>}
 */
function marine_blocks_rename_all_posts( bool $execute ) {
	$ids       = marine_blocks_legacy_post_ids();
	$posts     = 0;
	$blocks    = 0;
	$skipped   = array();
	$changed   = array();

	foreach ( $ids as $post_id ) {
		$content = get_post_field( 'post_content', $post_id );
		if ( ! is_string( $content ) || '' === $content ) {
			$skipped[] = $post_id;
			continue;
		}

		$renamed = 0;
		$new     = marine_blocks_rename_post_content( $content, $renamed );
		if ( false === $new ) {
			$skipped[] = $post_id;
			continue;
		}

		++$posts;
		$blocks   += $renamed;
		$changed[] = array(
			'id'     => $post_id,
			'blocks' => $renamed,
		);

		if ( ! $execute ) {
			continue;
		}

		$result = wp_update_post(
			wp_slash(
				array(
					'ID'           => $post_id,
					'post_content' => $new,
				)
			),
			true
		);
		if ( is_wp_error( $result ) || 0 === $result ) {
			$skipped[] = $post_id;
			--$posts;
			$blocks   -= $renamed;
			array_pop( $changed );
		}
	}

	return array(
		'candidates' => count( $ids ),
		'posts'      => $posts,
		'blocks'     => $blocks,
		'skipped'    => $skipped,
		'changed'    => $changed,
	);
}

/**
 * Rename legacy block names inside one widget_block option array.
 *
 * Pure over the given option: only numeric instance keys with a string
 * `content` field are touched. `_multiwidget` and other fields stay as-is.
 *
 * @param array<string,mixed> $option  Value of the `widget_block` option.
 * @param int                 $widgets Filled with the number of widget instances changed.
 * @param int                 $blocks  Filled with the number of blocks renamed.
 * @param array<int,int>      $skipped Filled with instance keys skipped (non-array or missing content).
 * @return array<string,mixed>|false New option array, or false when nothing changed.
 */
function marine_blocks_rename_widget_block_instances( array $option, &$widgets, &$blocks, &$skipped ) {
	$widgets = 0;
	$blocks  = 0;
	$skipped = array();
	$dirty   = false;
	$new     = $option;

	foreach ( $option as $key => $instance ) {
		if ( ! is_numeric( $key ) || '_multiwidget' === $key ) {
			continue;
		}

		if ( ! is_array( $instance ) || ! isset( $instance['content'] ) || ! is_string( $instance['content'] ) || '' === $instance['content'] ) {
			$skipped[] = (int) $key;
			continue;
		}

		if ( ! marine_blocks_content_has_legacy_blocks( $instance['content'] ) ) {
			continue;
		}

		$renamed    = 0;
		$serialized = marine_blocks_rename_post_content( $instance['content'], $renamed );
		if ( false === $serialized ) {
			$skipped[] = (int) $key;
			continue;
		}

		$new[ $key ]['content'] = $serialized;
		++$widgets;
		$blocks += $renamed;
		$dirty   = true;
	}

	return $dirty ? $new : false;
}

/**
 * Rename legacy block names in the `widget_block` option (block widgets).
 *
 * @param bool $execute True to write the option; false for a dry run.
 * @return array{widgets:int,blocks:int,skipped:array<int,int>,dirty:bool}
 */
function marine_blocks_rename_widget_block_option( bool $execute ) {
	$option = get_option( 'widget_block', array() );

	if ( ! is_array( $option ) || array() === $option ) {
		return array(
			'widgets' => 0,
			'blocks'  => 0,
			'skipped' => array(),
			'dirty'   => false,
		);
	}

	$widgets = 0;
	$blocks  = 0;
	$skipped = array();
	$new     = marine_blocks_rename_widget_block_instances( $option, $widgets, $blocks, $skipped );

	if ( false === $new ) {
		return array(
			'widgets' => 0,
			'blocks'  => 0,
			'skipped' => $skipped,
			'dirty'   => false,
		);
	}

	if ( $execute ) {
		if ( ! update_option( 'widget_block', $new, false ) ) {
			return array(
				'widgets' => 0,
				'blocks'  => 0,
				'skipped' => $skipped,
				'dirty'   => false,
			);
		}
	}

	return array(
		'widgets' => $widgets,
		'blocks'  => $blocks,
		'skipped' => $skipped,
		'dirty'   => true,
	);
}

/**
 * Run the full rename migration: posts and block widgets.
 *
 * Single entry point shared by the WP-CLI command and the admin tool.
 *
 * @param bool $execute True to write; false for a dry run.
 * @return array{execute:bool,posts:array,widgets:array,total_blocks:int}
 */
function marine_blocks_run_rename_migration( bool $execute ) {
	$posts   = marine_blocks_rename_all_posts( $execute );
	$widgets = marine_blocks_rename_widget_block_option( $execute );

	return array(
		'execute'      => $execute,
		'posts'        => $posts,
		'widgets'      => $widgets,
		'total_blocks' => $posts['blocks'] + $widgets['blocks'],
	);
}

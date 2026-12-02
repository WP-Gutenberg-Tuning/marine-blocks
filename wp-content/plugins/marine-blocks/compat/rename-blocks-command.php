<?php
/**
 * WP-CLI: rename saved block names. Does not run on plugin activation.
 *
 * Default is a dry run. Writing requires --execute.
 *
 *     wp marine-blocks rename-blocks
 *     wp marine-blocks rename-blocks --execute
 *
 * @package marine_blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	require_once __DIR__ . '/rename-blocks.php';

	/**
	 * Rename skvn-marine/* block names in saved content.
	 */
	class Marine_Blocks_Rename_Blocks_Command {

		/**
		 * @param array<int,string>    $args       Positional args. Unused.
		 * @param array<string,string> $assoc_args Flags.
		 * @return void
		 */
		public function __invoke( $args, $assoc_args ) {
			unset( $args );

			global $wpdb;

			$execute = isset( $assoc_args['execute'] );
			$like    = '%' . $wpdb->esc_like( '<!-- wp:skvn-marine/' ) . '%';
			$ids     = $wpdb->get_col(
				$wpdb->prepare(
					"SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s AND post_status != %s AND post_type != %s",
					$like,
					'auto-draft',
					'revision'
				)
			);

			$posts    = 0;
			$blocks   = 0;
			$skipped  = array();

			foreach ( $ids as $post_id ) {
				$post_id = (int) $post_id;
				$content = get_post_field( 'post_content', $post_id );
				if ( ! is_string( $content ) || '' === $content ) {
					$skipped[] = $post_id;
					continue;
				}

				$renamed = 0;
				$tree    = marine_blocks_rename_block_tree( parse_blocks( $content ), $renamed );
				if ( $renamed < 1 ) {
					$skipped[] = $post_id;
					continue;
				}

				++$posts;
				$blocks += $renamed;

				if ( ! $execute ) {
					continue;
				}

				$result = wp_update_post(
					wp_slash(
						array(
							'ID'           => $post_id,
							'post_content' => serialize_blocks( $tree ),
						)
					),
					true
				);
				if ( is_wp_error( $result ) || 0 === $result ) {
					$skipped[] = $post_id;
					--$posts;
					$blocks -= $renamed;
				}
			}

			WP_CLI::log( $execute ? 'mode: execute' : 'mode: dry-run' );
			WP_CLI::log( 'posts: ' . $posts );
			WP_CLI::log( 'blocks: ' . $blocks );
			WP_CLI::log( 'skipped: ' . ( array() === $skipped ? '0' : implode( ',', $skipped ) ) );
		}
	}

	WP_CLI::add_command( 'marine-blocks rename-blocks', 'Marine_Blocks_Rename_Blocks_Command' );
}

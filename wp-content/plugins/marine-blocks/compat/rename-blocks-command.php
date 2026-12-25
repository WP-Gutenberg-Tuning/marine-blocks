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
	 * Rename skvn-marine/* block names in saved content (posts and block widgets).
	 */
	class Marine_Blocks_Rename_Blocks_Command {

		/**
		 * @param array<int,string>    $args       Positional args. Unused.
		 * @param array<string,string> $assoc_args Flags.
		 * @return void
		 */
		public function __invoke( $args, $assoc_args ) {
			unset( $args );

			$execute = isset( $assoc_args['execute'] );
			$result  = marine_blocks_run_rename_migration( $execute );

			WP_CLI::log( $execute ? 'mode: execute' : 'mode: dry-run' );
			WP_CLI::log( 'posts: ' . $result['posts']['posts'] . ' — post blocks: ' . $result['posts']['blocks'] );
			WP_CLI::log( 'widgets: ' . $result['widgets']['widgets'] . ' — widget blocks: ' . $result['widgets']['blocks'] );
			WP_CLI::log( 'total blocks: ' . $result['total_blocks'] );

			$skipped = array_merge(
				$result['posts']['skipped'],
				$result['widgets']['skipped']
			);
			WP_CLI::log( 'skipped: ' . ( array() === $skipped ? '0' : implode( ',', $skipped ) ) );
		}
	}

	WP_CLI::add_command( 'marine-blocks rename-blocks', 'Marine_Blocks_Rename_Blocks_Command' );
}

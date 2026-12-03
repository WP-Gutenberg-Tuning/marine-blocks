<?php
/**
 * Temporary admin tool: rename saved block names without WP-CLI.
 *
 * Host without the iconv extension cannot run WP-CLI (Symfony polyfill fatal),
 * so this page exposes the same dry-run / execute flow as the CLI command.
 *
 * Uses the exact same rename logic as compat/rename-blocks-command.php:
 * parse_blocks -> marine_blocks_rename_block_tree -> serialize_blocks.
 * No attribute, class, URL, or option data is touched.
 *
 * Removal condition (same as compat/ folder): after the migration is complete
 * and verified (MB pass), delete this file and its require in marine-blocks.php.
 *
 * @package marine_blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( is_admin() ) {
	require_once __DIR__ . '/rename-blocks.php';

	add_action(
		'admin_menu',
		static function () {
			add_management_page(
				__( 'Marine Blocks Rename Blocks', 'marine-blocks' ),
				__( 'Marine Blocks Rename Blocks', 'marine-blocks' ),
				'manage_options',
				'marine-blocks-rename-blocks',
				'marine_blocks_rename_blocks_admin_page'
			);
		}
	);
}

/**
 * Render the rename tool page and handle dry-run / execute actions.
 *
 * @return void
 */
function marine_blocks_rename_blocks_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to run this tool.', 'marine-blocks' ) );
	}

	$execute = null;

	if ( isset( $_POST['marine_blocks_rename_action'], $_POST['_wpnonce'] ) ) {
		$action = sanitize_key( wp_unslash( $_POST['marine_blocks_rename_action'] ) );

		if ( in_array( $action, array( 'dry_run', 'execute' ), true )
			&& wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ) ), 'marine_blocks_rename_blocks' )
		) {
			$execute = ( 'execute' === $action );
		}
	}

	global $wpdb;
	$like = '%' . $wpdb->esc_like( '<!-- wp:skvn-marine/' ) . '%';
	$ids  = $wpdb->get_col(
		$wpdb->prepare(
			"SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s AND post_status != %s AND post_type != %s",
			$like,
			'auto-draft',
			'revision'
		)
	);

	$posts   = 0;
	$blocks  = 0;
	$skipped = array();
	$changed = array();

	if ( null !== $execute ) {
		check_admin_referer( 'marine_blocks_rename_blocks' );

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
	}
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Marine Blocks Rename Blocks', 'marine-blocks' ); ?></h1>

		<p>
			<?php
			printf(
				/* translators: %s: number of posts */
				esc_html__( 'Posts still containing old skvn-marine/* blocks: %s', 'marine-blocks' ),
				'<strong>' . esc_html( count( $ids ) ) . '</strong>'
			);
			?>
		</p>

		<?php if ( null !== $execute ) : ?>
			<?php if ( $execute ) : ?>
				<div class="notice notice-success"><p><strong><?php esc_html_e( 'mode: execute', 'marine-blocks' ); ?></strong></p></div>
			<?php else : ?>
				<div class="notice notice-info"><p><strong><?php esc_html_e( 'mode: dry-run', 'marine-blocks' ); ?></strong></p></div>
			<?php endif; ?>
			<p>
				<?php
				printf(
					/* translators: 1: posts, 2: blocks, 3: skipped IDs */
					esc_html__( 'posts: %1$s — blocks: %2$s — skipped: %3$s', 'marine-blocks' ),
					esc_html( (string) $posts ),
					esc_html( (string) $blocks ),
					esc_html( array() === $skipped ? '0' : implode( ',', $skipped ) )
				);
				?>
			</p>
			<?php if ( ! empty( $changed ) ) : ?>
				<table class="widefat striped" style="max-width:480px">
					<thead>
						<tr><th><?php esc_html_e( 'Post ID', 'marine-blocks' ); ?></th><th><?php esc_html_e( 'Blocks renamed', 'marine-blocks' ); ?></th></tr>
					</thead>
					<tbody>
						<?php foreach ( $changed as $row ) : ?>
							<tr>
								<td><?php echo esc_html( (string) $row['id'] ); ?></td>
								<td><?php echo esc_html( (string) $row['blocks'] ); ?></td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			<?php endif; ?>
		<?php endif; ?>

		<form method="post" style="margin-top:1em">
			<?php wp_nonce_field( 'marine_blocks_rename_blocks' ); ?>
			<p>
				<button type="submit" name="marine_blocks_rename_action" value="dry_run" class="button button-secondary">
					<?php esc_html_e( 'Dry run (no changes)', 'marine-blocks' ); ?>
				</button>
				<button type="submit" name="marine_blocks_rename_action" value="execute" class="button button-primary"
					onclick="return confirm('<?php echo esc_js( __( 'Rename all old skvn-marine/* blocks in saved content? Back up the database first.', 'marine-blocks' ) ); ?>');">
					<?php esc_html_e( 'Execute rename', 'marine-blocks' ); ?>
				</button>
			</p>
		</form>

		<p style="margin-top:1em;color:#666">
			<?php esc_html_e( 'Renames block names only (skvn-marine/x to marine-blocks/x). Attributes, classes, URLs and options are untouched. Back up the database before executing.', 'marine-blocks' ); ?>
		</p>
	</div>
	<?php
}

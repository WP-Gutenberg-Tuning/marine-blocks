<?php
/**
 * Temporary admin tool: rename saved block names without WP-CLI.
 *
 * Host without the iconv extension cannot run WP-CLI (Symfony polyfill fatal),
 * so this page exposes the same dry-run / execute flow as the CLI command.
 *
 * Uses the shared runner in compat/rename-blocks.php:
 * marine_blocks_run_rename_migration() — posts and block widgets,
 * parse_blocks -> marine_blocks_rename_block_tree -> serialize_blocks.
 * No attribute, class, URL, or other option data is touched.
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

	$result = null;

	if ( null !== $execute ) {
		check_admin_referer( 'marine_blocks_rename_blocks' );

		$result = marine_blocks_run_rename_migration( $execute );
	}

	$candidate_posts   = count( marine_blocks_legacy_post_ids() );
	$widget_option     = get_option( 'widget_block', array() );
	$candidate_widgets = 0;

	if ( is_array( $widget_option ) ) {
		foreach ( $widget_option as $key => $instance ) {
			if ( is_numeric( $key ) && '_multiwidget' !== $key && is_array( $instance )
				&& isset( $instance['content'] ) && is_string( $instance['content'] )
				&& marine_blocks_content_has_legacy_blocks( $instance['content'] )
			) {
				++$candidate_widgets;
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
				'<strong>' . esc_html( (string) $candidate_posts ) . '</strong>'
			);
			?>
		</p>
		<p>
			<?php
			printf(
				/* translators: %s: number of widget instances */
				esc_html__( 'Widget areas still containing old skvn-marine/* blocks: %s', 'marine-blocks' ),
				'<strong>' . esc_html( (string) $candidate_widgets ) . '</strong>'
			);
			?>
		</p>

		<?php if ( null !== $result ) : ?>
			<?php if ( $execute ) : ?>
				<div class="notice notice-success"><p><strong><?php esc_html_e( 'mode: execute', 'marine-blocks' ); ?></strong></p></div>
			<?php else : ?>
				<div class="notice notice-info"><p><strong><?php esc_html_e( 'mode: dry-run', 'marine-blocks' ); ?></strong></p></div>
			<?php endif; ?>
			<p>
				<?php
				printf(
					/* translators: 1: posts, 2: post blocks, 3: widgets, 4: widget blocks, 5: total blocks, 6: skipped IDs */
					esc_html__( 'posts: %1$s — post blocks: %2$s — widgets: %3$s — widget blocks: %4$s — total blocks: %5$s — skipped: %6$s', 'marine-blocks' ),
					esc_html( (string) $result['posts']['posts'] ),
					esc_html( (string) $result['posts']['blocks'] ),
					esc_html( (string) $result['widgets']['widgets'] ),
					esc_html( (string) $result['widgets']['blocks'] ),
					esc_html( (string) $result['total_blocks'] ),
					esc_html( array() === $result['posts']['skipped'] && array() === $result['widgets']['skipped'] ? '0' : implode( ',', array_merge( $result['posts']['skipped'], $result['widgets']['skipped'] ) ) )
				);
				?>
			</p>
			<?php if ( ! empty( $result['posts']['changed'] ) ) : ?>
				<h2><?php esc_html_e( 'Posts', 'marine-blocks' ); ?></h2>
				<table class="widefat striped" style="max-width:480px">
					<thead>
						<tr><th><?php esc_html_e( 'Post ID', 'marine-blocks' ); ?></th><th><?php esc_html_e( 'Blocks renamed', 'marine-blocks' ); ?></th></tr>
					</thead>
					<tbody>
						<?php foreach ( $result['posts']['changed'] as $row ) : ?>
							<tr>
								<td><?php echo esc_html( (string) $row['id'] ); ?></td>
								<td><?php echo esc_html( (string) $row['blocks'] ); ?></td>
							</tr>
						<?php endforeach; ?>
					</tbody>
				</table>
			<?php endif; ?>
			<?php if ( ! empty( $result['widgets']['skipped'] ) || $result['widgets']['widgets'] > 0 ) : ?>
				<h2><?php esc_html_e( 'Widget instances', 'marine-blocks' ); ?></h2>
				<p>
					<?php
					printf(
						/* translators: 1: widget instances changed, 2: widget blocks renamed, 3: skipped instance IDs */
						esc_html__( 'widgets changed: %1$s — widget blocks renamed: %2$s — skipped: %3$s', 'marine-blocks' ),
						esc_html( (string) $result['widgets']['widgets'] ),
						esc_html( (string) $result['widgets']['blocks'] ),
						esc_html( array() === $result['widgets']['skipped'] ? '0' : implode( ',', $result['widgets']['skipped'] ) )
					);
					?>
				</p>
			<?php endif; ?>
		<?php endif; ?>

		<form method="post" style="margin-top:1em">
			<?php wp_nonce_field( 'marine_blocks_rename_blocks' ); ?>
			<p>
				<button type="submit" name="marine_blocks_rename_action" value="dry_run" class="button button-secondary">
					<?php esc_html_e( 'Dry run (no changes)', 'marine-blocks' ); ?>
				</button>
				<button type="submit" name="marine_blocks_rename_action" value="execute" class="button button-primary"
					onclick="return confirm('<?php echo esc_js( __( 'Rename all old skvn-marine/* blocks in saved posts and widget areas? Back up the database first.', 'marine-blocks' ) ); ?>');">
					<?php esc_html_e( 'Execute rename', 'marine-blocks' ); ?>
				</button>
			</p>
		</form>

		<p style="margin-top:1em;color:#666">
			<?php esc_html_e( 'Renames block names only (skvn-marine/x to marine-blocks/x) in posts and block widgets. Attributes, classes, URLs and other options are untouched. Back up the database before executing.', 'marine-blocks' ); ?>
		</p>
	</div>
	<?php
}

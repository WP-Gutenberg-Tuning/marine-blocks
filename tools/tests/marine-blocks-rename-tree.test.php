<?php
/**
 * Block-name tree rewrite. Does not touch a database.
 * Run: php tools/tests/marine-blocks-rename-tree.test.php
 */
define( 'ABSPATH', __DIR__ );

require __DIR__ . '/../../wp-content/plugins/marine-blocks/compat/rename-blocks.php';

$failed = 0;

function check( $ok, $message ) {
	global $failed;
	if ( $ok ) {
		echo "ok  {$message}\n";
		return;
	}
	echo "FAIL {$message}\n";
	++$failed;
}

$tree = array(
	array(
		'blockName'    => 'skvn-marine/card-grid',
		'attrs'        => array( 'columns' => 4, 'className' => 'skvn-card-grid' ),
		'innerHTML'    => '<div class="wp-block-skvn-marine-card-grid skvn-card-grid"></div>',
		'innerBlocks'  => array(
			array(
				'blockName'   => 'skvn-marine/card',
				'attrs'       => array( 'url' => 'https://example.test/skvn-marine/card' ),
				'innerHTML'   => '<article class="skvn-card"></article>',
				'innerBlocks' => array(),
			),
			array(
				'blockName'   => 'core/group',
				'attrs'       => array(),
				'innerHTML'   => '',
				'innerBlocks' => array(),
			),
		),
	),
);

$renamed = 0;
$next    = marine_blocks_rename_block_tree( $tree, $renamed );
check( 2 === $renamed, 'renames the grid and the nested card' );
check( 'marine-blocks/card-grid' === $next[0]['blockName'], 'grid name' );
check( 'marine-blocks/card' === $next[0]['innerBlocks'][0]['blockName'], 'card name' );
check( 'core/group' === $next[0]['innerBlocks'][1]['blockName'], 'core block stays' );
check( 4 === $next[0]['attrs']['columns'], 'attribute stays' );
check( 'skvn-card-grid' === $next[0]['attrs']['className'], 'class attribute stays' );
check( 'https://example.test/skvn-marine/card' === $next[0]['innerBlocks'][0]['attrs']['url'], 'url stays' );
check(
	'<div class="wp-block-skvn-marine-card-grid skvn-card-grid"></div>' === $next[0]['innerHTML'],
	'saved class markup stays'
);

$again = 0;
marine_blocks_rename_block_tree( $next, $again );
check( 0 === $again, 'second pass renames nothing' );

if ( $failed > 0 ) {
	exit( 1 );
}

echo "passed\n";

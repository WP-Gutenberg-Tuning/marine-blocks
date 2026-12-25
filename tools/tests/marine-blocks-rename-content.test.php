<?php
/**
 * Content-string + widget-instance rename helpers. Does not touch a database.
 * Run: php tools/tests/marine-blocks-rename-content.test.php
 */
define( 'ABSPATH', __DIR__ );

require __DIR__ . '/../../wp-content/plugins/marine-blocks/compat/rename-blocks.php';

// Minimal parse/serialize shims: flat block comments only, enough for fixtures.
if ( ! function_exists( 'parse_blocks' ) ) {
	function parse_blocks( $content ) {
		$blocks = array();
		preg_match_all( '/<!-- wp:([a-z0-9\-\/]+)(\s*\{[^}]*\})?\s*-->(.*?)(?:<!-- \/wp:\1 -->)/s', $content, $m, PREG_SET_ORDER );
		foreach ( $m as $match ) {
			$blocks[] = array(
				'blockName'    => $match[1],
				'attrs'        => isset( $match[2] ) ? json_decode( $match[2], true ) : array(),
				'innerHTML'    => $match[3],
				'innerBlocks'  => array(),
			);
		}
		return $blocks;
	}
}

if ( ! function_exists( 'serialize_blocks' ) ) {
	function serialize_blocks( $blocks ) {
		$out = '';
		foreach ( $blocks as $block ) {
			$out .= '<!-- wp:' . $block['blockName'];
		if ( ! empty( $block['attrs'] ) ) {
			$out .= ' ' . json_encode( $block['attrs'], JSON_UNESCAPED_SLASHES );
		}
		$out .= ' -->' . $block['innerHTML'];
			if ( null !== $block['blockName'] ) {
				$out .= '<!-- /wp:' . $block['blockName'] . ' -->';
			}
		}
		return $out;
	}
}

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

// --- Content-string helper -------------------------------------------------

$input = '<!-- wp:skvn-marine/card {"url":"https://example.test/skvn-marine/card"} -->'
	. '<article class="wp-block-skvn-marine-card skvn-card"></article>'
	. '<!-- /wp:skvn-marine/card -->';

$renamed = 0;
$output  = marine_blocks_rename_post_content( $input, $renamed );

check( is_string( $output ), 'returns string when legacy blocks present' );
check( 1 === $renamed, 'renames one block' );
check( false !== strpos( $output, 'wp:marine-blocks/card' ), 'block name renamed in comment' );
check( false !== strpos( $output, 'wp-block-skvn-marine-card' ), 'saved class markup stays' );
check( false !== strpos( $output, 'https://example.test/skvn-marine/card' ), 'attribute url stays' );

$again = 0;
check( false === marine_blocks_rename_post_content( $output, $again ), 'second pass returns false' );
check( 0 === $again, 'second pass renames nothing' );

$clean = '<!-- wp:core/paragraph --><p>ok</p><!-- /wp:core/paragraph -->';
$zero  = 99;
check( false === marine_blocks_rename_post_content( $clean, $zero ), 'no legacy blocks returns false' );
check( 0 === $zero, 'no legacy blocks renames nothing' );

// --- Widget instances helper ----------------------------------------------

$legacy_content = '<!-- wp:skvn-marine/card --><article class="skvn-card"></article><!-- /wp:skvn-marine/card -->';
$current_content = '<!-- wp:marine-blocks/card --><article class="skvn-card"></article><!-- /wp:marine-blocks/card -->';

$option = array(
	2 => array( 'content' => $legacy_content ),
	3 => array( 'content' => $current_content ),
	4 => array( 'title' => 'No content field' ),
	'_multiwidget' => 1,
);

$widgets = 0;
$blocks  = 0;
$skipped = array();
$new     = marine_blocks_rename_widget_block_instances( $option, $widgets, $blocks, $skipped );

check( is_array( $new ), 'dirty option returns array' );
check( 1 === $widgets, 'one widget instance changed' );
check( 1 === $blocks, 'one widget block renamed' );
check( array( 4 ) === $skipped, 'instance without content is skipped' );
check( false !== strpos( $new[2]['content'], 'wp:marine-blocks/card' ), 'widget content renamed' );
check( $current_content === $new[3]['content'], 'current-namespace instance untouched' );
check( 'No content field' === $new[4]['title'], 'non-content fields untouched' );
check( 1 === $new['_multiwidget'], '_multiwidget untouched' );
check( ! isset( $new['_multiwidget']['content'] ), '_multiwidget not walked' );

$widgets2 = 0;
$blocks2  = 0;
$skipped2 = array();
check( false === marine_blocks_rename_widget_block_instances( $new, $widgets2, $blocks2, $skipped2 ), 'second widget pass returns false' );
check( 0 === $widgets2 && 0 === $blocks2, 'second widget pass renames nothing' );

$untouched = array( '_multiwidget' => 1, 7 => array( 'content' => $current_content ) );
$widgets3 = 0;
$blocks3  = 0;
$skipped3 = array();
check( false === marine_blocks_rename_widget_block_instances( $untouched, $widgets3, $blocks3, $skipped3 ), 'clean option returns false' );
check( array() === $skipped3, 'clean option skips nothing' );

if ( $failed > 0 ) {
	exit( 1 );
}

echo "passed\n";

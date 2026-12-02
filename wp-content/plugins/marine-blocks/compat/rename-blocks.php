<?php
/**
 * Rename saved block names from skvn-marine/* to marine-blocks/*.
 *
 * Attributes, classes, URLs, and option values are left untouched.
 * Remove after saved content has been migrated.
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

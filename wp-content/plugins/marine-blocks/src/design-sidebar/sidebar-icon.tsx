/**
 * Marine Blocks brand mark for the editor sidebar indicator.
 *
 * The Icon component treats a plain string as a Dashicon name, so the branded
 * SVG cannot be a URL string. Callers pass `<MarineBlocksSidebarIcon />` (an
 * element). The editor ⋮ MenuItem cloneElement()s that icon; passing this
 * function itself yields React #130. The URLs ride the
 * window.skvnMarineDesign bootstrap payload, keeping the ~33KB path data out
 * of the editor bundle.
 *
 * Three states, split by mechanism (plan 080):
 * - base: always rendered.
 * - hover: CSS-driven (.components-button:hover / :focus-visible) — display toggle.
 * - selected: React-driven (core/edit-post active sidebar === this panel) — class .is-open.
 * When both apply, selected wins (.is-open scopes hover out in CSS).
 * Variants overlay the base img absolutely, so a missing hover/selected file
 * degrades to base without leaving gaps.
 *
 * State visuals live in assets/css/design-sidebar.css — never inline display/position on imgs
 * (inline display would beat CSS display:none and collapse to a single visible stage).
 */
import type { CSSProperties } from 'react';
import { useSelect } from '@wordpress/data';

/** Fallback 24×24 box when design-sidebar.css is missing from deploy (imgs are position:absolute in CSS). */
const WRAPPER_STYLE: CSSProperties = {
	position: 'relative',
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 24,
	height: 24,
	flexShrink: 0,
};

export function MarineBlocksSidebarIcon() {
	const iconUrl = window.skvnMarineDesign?.iconUrl;
	const hoverUrl = window.skvnMarineDesign?.iconHoverUrl;
	const selectedUrl = window.skvnMarineDesign?.iconSelectedUrl;
	const isOpen = useSelect(
		( read ) => {
			try {
				return read( 'core/edit-post' )?.getActiveGeneralSidebarName?.() === 'skvn-marine-design/design';
			} catch ( error ) {
				// Store unavailable (e.g. site editor) — base icon still renders.
				return false;
			}
		},
		[]
	);
	if ( typeof iconUrl !== 'string' || ! iconUrl ) return null;
	return (
		<span
			className={ 'skvn-marine-sidebar-icon' + ( isOpen && selectedUrl ? ' is-open' : '' ) }
			style={ WRAPPER_STYLE }
		>
			<img className="skvn-marine-sidebar-icon__img skvn-marine-sidebar-icon__img--base" src={ iconUrl } alt="" width={ 24 } height={ 24 } />
			{ hoverUrl ? <img className="skvn-marine-sidebar-icon__img skvn-marine-sidebar-icon__img--hover" src={ hoverUrl } alt="" width={ 24 } height={ 24 } /> : null }
			{ selectedUrl ? <img className="skvn-marine-sidebar-icon__img skvn-marine-sidebar-icon__img--selected" src={ selectedUrl } alt="" width={ 24 } height={ 24 } /> : null }
		</span>
	);
}
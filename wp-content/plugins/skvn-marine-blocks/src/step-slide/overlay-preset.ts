const OVERLAY_PRESETS = [ 'light', 'medium', 'strong' ] as const;

export function normalizeOverlayPreset( value: string | undefined ): string {
	return ( OVERLAY_PRESETS as readonly string[] ).includes( value || '' )
		? ( value as string )
		: 'medium';
}

export function stepSlideOverlayClassName( overlayPreset: string | undefined ): string {
	return `skvn-step-slide__overlay is-overlay-${ normalizeOverlayPreset( overlayPreset ) }`;
}

export function stepSlideOverlayStyle(
	overlayOpacity: number
): { opacity: number } | undefined {
	return overlayOpacity !== 100 ? { opacity: overlayOpacity / 100 } : undefined;
}
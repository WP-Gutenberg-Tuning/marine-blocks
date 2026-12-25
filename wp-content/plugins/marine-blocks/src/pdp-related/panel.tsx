import { Button, Notice, SelectControl, TextControl, ToggleControl } from '@wordpress/components';
import { PluginDocumentSettingPanel } from '../shared/plugin-document-setting-panel';
import { useSelect } from '@wordpress/data';
import { useEntityProp } from '@wordpress/core-data';
import { registerPlugin } from '@wordpress/plugins';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { COLOR_PALETTE_OPTIONS } from '../collection/constants';

declare global {
	interface Window {
		skvnMarineDesign?: {
			url?: string;
			promoteNonce?: string;
			canManageOptions?: boolean;
		};
	}
}

type RelatedMeta = Record< string, string | boolean | number > & { override?: boolean };

const defaults: RelatedMeta = {
	useCustomRelatedCard: false,
	showImage: true,
	imageRatio: '1:1',
	mediaLayout: 'flush',
	showProductTags: true,
	showProductCategories: false,
	showSpecChips: true,
	chipStyle: 'tag',
	chipColorScheme: '',
	productActionMode: 'quote',
	customActionUrl: '',
	actionBackgroundColor: '',
	actionTextColor: '',
	actionHoverBackgroundColor: '',
	actionHoverTextColor: '',
	chipAllowTags: true,
	chipAllowCategories: false,
	displayTagLimit: 3,
	relatedCount: 4,
};

// Theme palette slugs only, never raw hex. Keep in sync with the Theme Design palette group.
const chipColorSchemes: { label: string; value: string }[] = [
	{ label: __( 'Primary', 'marine-blocks' ), value: 'primary' },
	{ label: __( 'Accent', 'marine-blocks' ), value: 'accent' },
	{ label: __( 'Surface', 'marine-blocks' ), value: 'surface' },
	{ label: __( 'Text', 'marine-blocks' ), value: 'text' },
];

function PdpRelatedPanel() {
	const postType = useSelect( ( select ) => select( 'core/editor' ).getCurrentPostType(), [] );

	if ( postType !== 'product' ) {
		return null;
	}

	return <PdpRelatedPanelFields />;
}

function PdpRelatedPanelFields() {
	const postId = useSelect( ( select ) => select( 'core/editor' ).getCurrentPostId(), [] );
	const isDirty = useSelect( ( select ) => select( 'core/editor' ).isEditedPostDirty(), [] );
	const [ meta, setMeta ] = useEntityProp( 'postType', 'product', 'meta' ) as [ Record< string, unknown >, ( value: Record< string, unknown > ) => void ];
	const [ promotePending, setPromotePending ] = useState( false );
	const [ promoteMessage, setPromoteMessage ] = useState( '' );
	const [ promoteFailed, setPromoteFailed ] = useState( false );

	const stored = ( meta?._skvn_pdp_related && typeof meta._skvn_pdp_related === 'object'
		? meta._skvn_pdp_related
		: { override: false } ) as RelatedMeta;

	const overrideOn = stored.override === true || stored.override === 1;
	const values = overrideOn ? { ...defaults, ...stored } : defaults;
	const disabled = ! overrideOn;

	const setRelated = ( patch: Partial< RelatedMeta > ) => {
		const next = overrideOn
			? { ...stored, ...patch, override: true }
			: { ...defaults, ...patch, override: true };
		setMeta( { ...meta, _skvn_pdp_related: next } );
	};

	const setOverride = ( enabled: boolean ) => {
		if ( enabled ) {
			setMeta( { ...meta, _skvn_pdp_related: { ...defaults, ...stored, override: true } } );
		} else {
			setMeta( { ...meta, _skvn_pdp_related: { override: false } } );
		}
	};

	const canPromote = window.skvnMarineDesign?.canManageOptions === true;
	const promoteToSite = async () => {
		const config = window.skvnMarineDesign;
		if ( promotePending || ! canPromote || ! config?.url || ! config.promoteNonce || ! postId ) {
			return;
		}
		if ( isDirty ) {
			setPromoteFailed( true );
			setPromoteMessage( __( 'Update the product first so the site default matches your saved settings.', 'marine-blocks' ) );
			return;
		}
		if ( ! overrideOn || ! values.useCustomRelatedCard ) {
			setPromoteFailed( true );
			setPromoteMessage( __( 'Turn on override and SKVN related cards, then update the product.', 'marine-blocks' ) );
			return;
		}
		// eslint-disable-next-line no-alert
		if ( ! window.confirm( __( 'Overwrite the site default related card settings with this product’s saved profile? Other products with override stay unchanged.', 'marine-blocks' ) ) ) {
			return;
		}
		setPromotePending( true );
		setPromoteMessage( '' );
		try {
			const response = await fetch( config.url, {
				method: 'POST',
				credentials: 'same-origin',
				cache: 'no-store',
				body: new URLSearchParams( {
					action: 'marine_blocks_pdp_related_promote',
					nonce: config.promoteNonce,
					productId: String( postId ),
				} ),
			} );
			const json = await response.json();
			if ( ! response.ok || ! json?.success ) {
				throw new Error( json?.data?.message || __( 'Could not apply settings site-wide.', 'marine-blocks' ) );
			}
			setPromoteFailed( false );
			setPromoteMessage( __( 'Applied to the site default. This product keeps its override.', 'marine-blocks' ) );
		} catch ( error ) {
			setPromoteFailed( true );
			setPromoteMessage( error instanceof Error ? error.message : __( 'Could not apply settings site-wide.', 'marine-blocks' ) );
		} finally {
			setPromotePending( false );
		}
	};

	return (
		<PluginDocumentSettingPanel name="skvn-pdp-related" title={ __( 'Related products', 'marine-blocks' ) }>
			<ToggleControl
				label={ __( 'Override related products', 'marine-blocks' ) }
				checked={ overrideOn }
				onChange={ setOverride }
			/>
			{ ! overrideOn && <p>{ __( 'Using the site default.', 'marine-blocks' ) }</p> }
			<Button variant="secondary" disabled={ ! overrideOn } onClick={ () => setMeta( { ...meta, _skvn_pdp_related: { override: false } } ) }>
				{ __( 'Use site default', 'marine-blocks' ) }
			</Button>
			<ToggleControl label={ __( 'Use SKVN related cards', 'marine-blocks' ) } checked={ !! values.useCustomRelatedCard } disabled={ disabled } onChange={ ( useCustomRelatedCard ) => setRelated( { useCustomRelatedCard } ) } />
			{ canPromote ? (
				<>
					<h3 style={ { margin: '1em 0 0.25em' } }>{ __( 'Site default', 'marine-blocks' ) }</h3>
					<Button
						variant="primary"
						disabled={ promotePending || ! overrideOn || ! values.useCustomRelatedCard || isDirty }
						onClick={ promoteToSite }
					>
						{ promotePending ? __( 'Applying…', 'marine-blocks' ) : __( 'Apply to all products', 'marine-blocks' ) }
					</Button>
					<p className="description">
						{ isDirty
							? __( 'Update the product before applying these settings site-wide.', 'marine-blocks' )
							: __( 'Promotes this panel’s saved related card profile to the site default (not from a Page).', 'marine-blocks' ) }
					</p>
					{ promoteMessage && <Notice status={ promoteFailed ? 'error' : 'success' } isDismissible={ false }>{ promoteMessage }</Notice> }
				</>
			) : (
				<p className="description">{ __( 'An administrator can apply this profile to the site default after you update the product.', 'marine-blocks' ) }</p>
			) }
			<SelectControl
				label={ __( 'Image ratio', 'marine-blocks' ) }
				value={ String( values.imageRatio ?? '' ) }
				disabled={ disabled }
				options={ [
					{ label: '1:1', value: '1:1' },
					{ label: '4:3', value: '4:3' },
					{ label: '3:2', value: '3:2' },
					{ label: '16:9', value: '16:9' },
					{ label: __( 'Auto', 'marine-blocks' ), value: 'auto' },
				] }
				onChange={ ( imageRatio ) => setRelated( { imageRatio } ) }
			/>
			<SelectControl
				label={ __( 'Media layout', 'marine-blocks' ) }
				value={ String( values.mediaLayout ?? '' ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Flush', 'marine-blocks' ), value: 'flush' },
					{ label: __( 'Padded', 'marine-blocks' ), value: 'padded' },
					{ label: __( 'Floating', 'marine-blocks' ), value: 'floating' },
				] }
				onChange={ ( mediaLayout ) => setRelated( { mediaLayout } ) }
			/>
			<ToggleControl label={ __( 'Show image', 'marine-blocks' ) } checked={ !! values.showImage } disabled={ disabled } onChange={ ( showImage ) => setRelated( { showImage } ) } />
			<ToggleControl label={ __( 'Show product tags', 'marine-blocks' ) } checked={ !! values.showProductTags } disabled={ disabled } onChange={ ( showProductTags ) => setRelated( { showProductTags } ) } />
			<ToggleControl label={ __( 'Show product categories', 'marine-blocks' ) } checked={ !! values.showProductCategories } disabled={ disabled } onChange={ ( showProductCategories ) => setRelated( { showProductCategories } ) } />
			<ToggleControl label={ __( 'Show specification chips', 'marine-blocks' ) } checked={ !! values.showSpecChips } disabled={ disabled } onChange={ ( showSpecChips ) => setRelated( { showSpecChips } ) } />
			<SelectControl
				label={ __( 'Chip style', 'marine-blocks' ) }
				value={ String( values.chipStyle ?? '' ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'Tag', 'marine-blocks' ), value: 'tag' },
					{ label: __( 'Hashtag', 'marine-blocks' ), value: 'hashtag' },
					{ label: __( 'Dot', 'marine-blocks' ), value: 'dot' },
					{ label: __( 'Plain', 'marine-blocks' ), value: 'plain' },
				] }
				onChange={ ( chipStyle ) => setRelated( { chipStyle } ) }
			/>
			<SelectControl
				label={ __( 'Chip color', 'marine-blocks' ) }
				value={ String( values.chipColorScheme ?? '' ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'None', 'marine-blocks' ), value: '' },
					...chipColorSchemes,
				] }
				onChange={ ( chipColorScheme ) => setRelated( { chipColorScheme } ) }
			/>
			<SelectControl
				label={ __( 'Card action', 'marine-blocks' ) }
				value={ String( values.productActionMode ?? '' ) }
				disabled={ disabled }
				options={ [
					{ label: __( 'View product', 'marine-blocks' ), value: 'view' },
					{ label: __( 'Request quote', 'marine-blocks' ), value: 'quote' },
					{ label: __( 'Both', 'marine-blocks' ), value: 'both' },
					{ label: __( 'Custom URL', 'marine-blocks' ), value: 'custom' },
				] }
				onChange={ ( productActionMode ) => setRelated( { productActionMode } ) }
			/>
			{ 'custom' === values.productActionMode && (
				<TextControl
					label={ __( 'Custom action URL', 'marine-blocks' ) }
					value={ String( values.customActionUrl ?? '' ) }
					disabled={ disabled }
					onChange={ ( customActionUrl ) => setRelated( { customActionUrl } ) }
				/>
			) }
			<SelectControl
				label={ __( 'Button background', 'marine-blocks' ) }
				value={ String( values.actionBackgroundColor ?? '' ) }
				disabled={ disabled }
				options={ COLOR_PALETTE_OPTIONS as { label: string; value: string }[] }
				onChange={ ( actionBackgroundColor ) => setRelated( { actionBackgroundColor } ) }
			/>
			<SelectControl
				label={ __( 'Button text', 'marine-blocks' ) }
				value={ String( values.actionTextColor ?? '' ) }
				disabled={ disabled }
				options={ COLOR_PALETTE_OPTIONS as { label: string; value: string }[] }
				onChange={ ( actionTextColor ) => setRelated( { actionTextColor } ) }
			/>
			<SelectControl
				label={ __( 'Button hover background', 'marine-blocks' ) }
				value={ String( values.actionHoverBackgroundColor ?? '' ) }
				disabled={ disabled }
				options={ COLOR_PALETTE_OPTIONS as { label: string; value: string }[] }
				onChange={ ( actionHoverBackgroundColor ) => setRelated( { actionHoverBackgroundColor } ) }
			/>
			<SelectControl
				label={ __( 'Button hover text', 'marine-blocks' ) }
				value={ String( values.actionHoverTextColor ?? '' ) }
				disabled={ disabled }
				options={ COLOR_PALETTE_OPTIONS as { label: string; value: string }[] }
				onChange={ ( actionHoverTextColor ) => setRelated( { actionHoverTextColor } ) }
			/>
			<TextControl
				label={ __( 'Chip limit per product', 'marine-blocks' ) }
				help={ __( '0 shows all terms.', 'marine-blocks' ) }
				type="number"
				min={ 0 }
				max={ 10 }
				value={ String( values.displayTagLimit ?? '' ) }
				disabled={ disabled }
				onChange={ ( next ) => {
					const limit = parseInt( next, 10 );
					if ( Number.isNaN( limit ) ) return;
					setRelated( { displayTagLimit: Math.min( 10, Math.max( 0, limit ) ) } );
				} }
			/>
			<TextControl
				label={ __( 'Related products count', 'marine-blocks' ) }
				type="number"
				min={ 1 }
				max={ 10 }
				value={ String( values.relatedCount ?? '' ) }
				disabled={ disabled }
				onChange={ ( next ) => {
					const count = parseInt( next, 10 );
					if ( Number.isNaN( count ) ) return;
					setRelated( { relatedCount: Math.min( 10, Math.max( 1, count ) ) } );
				} }
			/>
			<h3 style={ { margin: '1em 0 0.25em' } }>{ __( 'Chip sources (allowlist)', 'marine-blocks' ) }</h3>
			<p>{ __( 'Terms come from each related product. No fixed term picklist.', 'marine-blocks' ) }</p>
			<ToggleControl label={ __( 'Allow product tags', 'marine-blocks' ) } checked={ !! values.chipAllowTags } disabled={ disabled || ! values.showProductTags } onChange={ ( chipAllowTags ) => setRelated( { chipAllowTags } ) } />
			<ToggleControl label={ __( 'Allow product categories', 'marine-blocks' ) } checked={ !! values.chipAllowCategories } disabled={ disabled || ! values.showProductCategories } onChange={ ( chipAllowCategories ) => setRelated( { chipAllowCategories } ) } />
		</PluginDocumentSettingPanel>
	);
}

registerPlugin( 'skvn-marine-pdp-related', {
	render: PdpRelatedPanel,
	icon: null,
} );

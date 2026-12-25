import { Button, Notice, PanelBody, SelectControl, Spinner, TextControl, ToggleControl } from '@wordpress/components';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
type Group = 'palette' | 'heading' | 'fonts' | 'product';
type Values = Record< string, string | boolean | number | { size: string; weight: string } >;
type SavedGroup = { value: Values; revision: string; canEdit: boolean };
type Snapshot = {
	available: boolean;
	incompatible: boolean;
	settingsUrl: string;
	relatedSettingsUrl?: string;
	groups?: Record< Group, SavedGroup >;
	presets?: { label: string; value: string }[];
	scopes?: { label: string; value: string }[];
};
declare global { interface Window { skvnMarineDesign?: { url: string; nonce: string; promoteNonce: string; canManageOptions: boolean; woocommerceAvailable: boolean; postEditor: boolean; iconUrl?: string; iconHoverUrl?: string; iconSelectedUrl?: string } } }

class DesignRequestError extends Error {
	code: string;
	current?: SavedGroup;
	canEdit?: boolean;
	constructor( message: string, code: string, current?: SavedGroup, canEdit?: boolean ) {
		super( message );
		this.code = code;
		this.current = current;
		this.canEdit = canEdit;
	}
}

async function request< T >( data: Record< string, string >, signal?: AbortSignal, session = false ): Promise< T > {
	const config = window.skvnMarineDesign;
	if ( ! config ) throw new Error( __( 'Design settings are unavailable. Reload the editor after updating the plugin.', 'marine-blocks' ) );
	const response = await fetch( config.url, {
		method: 'POST', credentials: 'same-origin', signal,
		cache: 'no-store',
		body: new URLSearchParams( { action: session ? 'marine_blocks_design_session' : 'marine_blocks_design_settings', nonce: config.nonce, ...data } ),
	} );
	let json;
	try { json = await response.json(); } catch {
		throw new DesignRequestError( __( 'The server response could not be read. Your draft is kept. Refresh your session or check the connection.', 'marine-blocks' ), 'request_error' );
	}
	if ( ! json || typeof json !== 'object' || typeof json.success !== 'boolean' || ! json.data || typeof json.data !== 'object' ) {
		throw new DesignRequestError( __( 'The server returned an unexpected response. Sign in if needed, then refresh your session. Your draft is kept.', 'marine-blocks' ), 'request_error' );
	}
	if ( ! response.ok || ! json.success ) throw new DesignRequestError(
		json.data?.message || __( 'Design settings could not be loaded or saved. Your draft is kept. Check your session and permissions.', 'marine-blocks' ),
		json.data?.code || 'request_error', json.data?.current || undefined,
		typeof json.data?.canEdit === 'boolean' ? json.data.canEdit : undefined
	);
	return json.data;
}

export function useThemeDesign( active: boolean ) {
	const [ snapshot, setSnapshot ] = useState< Snapshot | null >( null );
	const [ drafts, setDrafts ] = useState< Partial< Record< Group, Values > > >( {} );
	const [ error, setError ] = useState( '' );
	const [ statuses, setStatuses ] = useState< Partial< Record< Group, string > > >( {} );
	const [ pending, setPending ] = useState< Partial< Record< Group, boolean > > >( {} );
	const [ conflicts, setConflicts ] = useState< Partial< Record< Group, SavedGroup > > >( {} );
	const [ activated, setActivated ] = useState( false );
	const [ attempt, setAttempt ] = useState( 0 );
	const [ sessionError, setSessionError ] = useState( '' );
	const [ sessionPending, setSessionPending ] = useState( false );
	const [ readPending, setReadPending ] = useState( false );
	const lifecycle = useRef( new AbortController() );
	// Once activated, closing the panel must not cancel a read or discard drafts.
	useEffect( () => { if ( active ) setActivated( true ); }, [ active ] );
	useEffect( () => {
		lifecycle.current = new AbortController();
		return () => lifecycle.current.abort();
	}, [] );
	const recordSessionError = ( failure: unknown ) => {
		if ( failure instanceof DesignRequestError && [ 'expired_session', 'request_error' ].includes( failure.code ) ) setSessionError( failure.message );
	};
	useEffect( () => {
		if ( ! activated || snapshot ) return;
		const controller = new AbortController();
		let live = true;
		setError( '' );
		setReadPending( true );
		request< Snapshot >( { operation: 'read' }, controller.signal ).then( ( result ) => {
			if ( ! live ) return;
			setReadPending( false );
			setSessionError( '' );
			setSnapshot( result );
			if ( result.groups ) setDrafts( Object.fromEntries( Object.entries( result.groups ).map( ( [ key, group ] ) => [ key, group.value ] ) ) );
		} ).catch( ( failure ) => { if ( live ) { setReadPending( false ); if ( failure.name !== 'AbortError' ) { setError( failure.message ); recordSessionError( failure ); } } } );
		return () => { live = false; controller.abort(); };
	}, [ activated, attempt, snapshot ] );
	const retryRead = () => { if ( ! snapshot && ! sessionPending && ! readPending ) setAttempt( ( previous ) => previous + 1 ); };
	const dirty = ( group: Group ) => JSON.stringify( drafts[ group ] ) !== JSON.stringify( snapshot?.groups?.[ group ].value );
	const draftGroups = ( [ 'palette', 'heading', 'fonts', ...( snapshot?.groups?.product ? ( [ 'product' ] as const ) : [] ) ] ) as Group[];
	const hasDraft = !! snapshot?.groups && draftGroups.some( dirty );
	useEffect( () => {
		if ( ! hasDraft ) return;
		const warn = ( event: BeforeUnloadEvent ) => { event.preventDefault(); event.returnValue = ''; };
		window.addEventListener( 'beforeunload', warn );
		return () => window.removeEventListener( 'beforeunload', warn );
	}, [ hasDraft ] );
	const change = ( group: Group, value: Values ) => {
		setDrafts( ( previous ) => ( { ...previous, [ group ]: value } ) );
		setStatuses( ( previous ) => ( { ...previous, [ group ]: '' } ) );
	};
	const save = async ( group: Group ) => {
		if ( sessionError || sessionPending || ! snapshot?.groups?.[ group ].canEdit || conflicts[ group ] || Object.values( pending ).some( Boolean ) ) return;
		setPending( ( previous ) => ( { ...previous, [ group ]: true } ) );
		try {
			const saved = await request< SavedGroup >( { operation: 'save', group, revision: snapshot.groups[ group ].revision, value: JSON.stringify( drafts[ group ] ) }, lifecycle.current.signal );
			setSnapshot( ( previous ) => previous && ( { ...previous, groups: { ...previous.groups!, [ group ]: saved } } ) );
			setDrafts( ( previous ) => ( { ...previous, [ group ]: saved.value } ) );
			setStatuses( ( previous ) => ( { ...previous, [ group ]: __( 'Saved. Reload the editor to see the saved theme design in the canvas. The site uses saved settings.', 'marine-blocks' ) } ) );
		} catch ( failure ) {
			recordSessionError( failure );
			if ( failure instanceof DesignRequestError ) {
				if ( failure.code === 'conflict' && failure.current ) setConflicts( ( previous ) => ( { ...previous, [ group ]: failure.current } ) );
				if ( failure.canEdit === false ) setSnapshot( ( previous ) => previous?.groups ? ( { ...previous, groups: { ...previous.groups, [ group ]: { ...previous.groups[ group ], canEdit: false } } } ) : previous );
			}
			setStatuses( ( previous ) => ( { ...previous, [ group ]: failure instanceof Error ? failure.message : __( 'Save failed. Your draft is kept.', 'marine-blocks' ) } ) );
		} finally { setPending( ( previous ) => ( { ...previous, [ group ]: false } ) ); }
	};
	const discard = async ( group: Group ) => {
		if ( sessionError || sessionPending || Object.values( pending ).some( Boolean ) ) return;
		setPending( ( previous ) => ( { ...previous, [ group ]: true } ) );
		try {
			const current = await request< Snapshot >( { operation: 'read' }, lifecycle.current.signal );
			if ( ! current.groups?.[ group ] ) throw new Error( __( 'The theme integration is no longer available. Your draft is kept.', 'marine-blocks' ) );
			setSnapshot( ( previous ) => previous && ( { ...previous, groups: { ...previous.groups!, [ group ]: current.groups![ group ] } } ) );
			setDrafts( ( previous ) => ( { ...previous, [ group ]: current.groups![ group ].value } ) );
			setConflicts( ( previous ) => ( { ...previous, [ group ]: undefined } ) );
			setStatuses( ( previous ) => ( { ...previous, [ group ]: __( 'Draft discarded. Current saved values loaded for this group.', 'marine-blocks' ) } ) );
		} catch ( failure ) { recordSessionError( failure ); setStatuses( ( previous ) => ( { ...previous, [ group ]: failure instanceof Error ? failure.message : __( 'Could not reload this group. Your draft is kept.', 'marine-blocks' ) } ) ); }
		finally { setPending( ( previous ) => ( { ...previous, [ group ]: false } ) ); }
	};
	const resolveConflict = ( group: Group, useCurrent: boolean ) => {
		const current = conflicts[ group ];
		if ( ! current ) return;
		setSnapshot( ( previous ) => previous?.groups ? ( { ...previous, groups: { ...previous.groups, [ group ]: current } } ) : previous );
		if ( useCurrent ) setDrafts( ( previous ) => ( { ...previous, [ group ]: current.value } ) );
		setConflicts( ( previous ) => ( { ...previous, [ group ]: undefined } ) );
		setStatuses( ( previous ) => ( { ...previous, [ group ]: useCurrent
			? __( 'Current saved values loaded for this group. Other drafts are kept.', 'marine-blocks' )
			: __( 'Your draft is kept against the reviewed saved values. Nothing was saved. Choose Save group when ready.', 'marine-blocks' ) } ) );
	};
	const refreshAccess = async ( group: Group ) => {
		if ( sessionPending || Object.values( pending ).some( Boolean ) ) return;
		setPending( ( previous ) => ( { ...previous, [ group ]: true } ) );
		try {
			const current = await request< Snapshot >( { operation: 'read' }, lifecycle.current.signal );
			if ( ! current.available || ! current.groups?.[ group ] ) throw new Error( __( 'The theme integration is unavailable. Your draft is kept.', 'marine-blocks' ) );
			// Re-enable access only. Keep base revision so a later save still detects conflicts.
			setSnapshot( ( previous ) => previous?.groups ? ( { ...previous, groups: { ...previous.groups, [ group ]: { ...previous.groups[ group ], canEdit: current.groups![ group ].canEdit } } } ) : previous );
			setStatuses( ( previous ) => ( { ...previous, [ group ]: __( 'Permissions refreshed. Your draft and saved baseline are kept.', 'marine-blocks' ) } ) );
		} catch ( failure ) { recordSessionError( failure ); setStatuses( ( previous ) => ( { ...previous, [ group ]: failure instanceof Error ? failure.message : __( 'Permissions could not be refreshed. Your draft is kept.', 'marine-blocks' ) } ) ); }
		finally { setPending( ( previous ) => ( { ...previous, [ group ]: false } ) ); }
	};
	const refreshSession = async () => {
		if ( readPending || sessionPending || Object.values( pending ).some( Boolean ) ) return;
		setSessionPending( true );
		try {
			const token = await request< { nonce: string } >( {}, lifecycle.current.signal, true );
			if ( typeof token.nonce !== 'string' || ! token.nonce || ! window.skvnMarineDesign ) throw new Error( __( 'The session could not be refreshed. Your draft is kept.', 'marine-blocks' ) );
			window.skvnMarineDesign.nonce = token.nonce;
			const current = await request< Snapshot >( { operation: 'read' }, lifecycle.current.signal );
			// Access only: never rebase saved revisions or discard drafts/conflicts here.
			if ( snapshot ) {
				setSnapshot( ( previous ) => previous && ( { ...previous, available: current.available, incompatible: current.incompatible, settingsUrl: current.settingsUrl, relatedSettingsUrl: current.relatedSettingsUrl, groups: previous.groups && Object.fromEntries( Object.entries( previous.groups ).map( ( [ key, saved ] ) => [ key, { ...saved, canEdit: current.groups?.[ key ]?.canEdit === true } ] ) ) as Snapshot['groups'] } ) );
			} else {
				// Initial load failed: there are no editable drafts/base to replace yet.
				setSnapshot( current );
				if ( current.groups ) setDrafts( Object.fromEntries( Object.entries( current.groups ).map( ( [ key, saved ] ) => [ key, saved.value ] ) ) );
			}
			setSessionError( '' );
			setError( '' );
		} catch ( failure ) {
			setSessionError( failure instanceof Error ? failure.message : __( 'Sign in, then refresh your session. Your draft is kept.', 'marine-blocks' ) );
		} finally { setSessionPending( false ); }
	};
	return { snapshot, drafts, error, statuses, pending, conflicts, dirty, hasDraft, sessionError, sessionPending, readPending, retryRead, refreshSession, change, save, discard, resolveConflict, refreshAccess };
}

const labels: Record< Group, string > = {
	palette: __( 'Brand colors', 'marine-blocks' ),
	heading: __( 'Typography', 'marine-blocks' ),
	fonts: __( 'Fonts', 'marine-blocks' ),
	product: __( 'Product page', 'marine-blocks' ),
};
const productLabels: Record< string, string > = {
	columns: __( 'Columns', 'marine-blocks' ),
	ratio: __( 'Column ratio', 'marine-blocks' ),
	width: __( 'Width', 'marine-blocks' ),
	showGallery: __( 'Show gallery', 'marine-blocks' ),
	showPrice: __( 'Show price', 'marine-blocks' ),
	showExcerpt: __( 'Show excerpt', 'marine-blocks' ),
	showMeta: __( 'Show product meta', 'marine-blocks' ),
	showTabs: __( 'Show tabs', 'marine-blocks' ),
	showTrust: __( 'Show trust signals', 'marine-blocks' ),
	showContact: __( 'Show contact link', 'marine-blocks' ),
	showQuote: __( 'Show quote button', 'marine-blocks' ),
	titleScale: __( 'Title size', 'marine-blocks' ),
	summaryGap: __( 'Column gap', 'marine-blocks' ),
	specs: __( 'Specifications', 'marine-blocks' ),
	ctaStyle: __( 'Quote button style', 'marine-blocks' ),
};
const paletteLabels = {
	primary: __( 'Primary', 'marine-blocks' ), accent: __( 'Accent', 'marine-blocks' ),
	surface: __( 'Surface', 'marine-blocks' ), text: __( 'Text', 'marine-blocks' ),
};
export function ThemeDesign( { model }: { model: ReturnType< typeof useThemeDesign > } ) {
	const { snapshot, drafts, error, statuses, pending, conflicts, dirty, hasDraft, sessionError, sessionPending, readPending, retryRead, refreshSession, change, save, discard, resolveConflict, refreshAccess } = model;
	const [ exporting, setExporting ] = useState( false );
	const busy = readPending || sessionPending || Object.values( pending ).some( Boolean );
	const recovery = <PanelBody>
		{ sessionError && <Notice status="warning" isDismissible={ false }>{ sessionError }</Notice> }
		{ ( sessionError || error ) && <Button variant="secondary" disabled={ busy } onClick={ refreshSession }>{ sessionPending ? __( 'Refreshing session…', 'marine-blocks' ) : __( 'Refresh session', 'marine-blocks' ) }</Button> }
		{ hasDraft && <>
			<Button variant="tertiary" onClick={ () => setExporting( ! exporting ) }>{ __( 'Export draft', 'marine-blocks' ) }</Button>
			{ exporting && <><p>{ __( 'Copy this draft before reloading. Restore these values manually; automatic import is not available. Reloading loses unsaved drafts.', 'marine-blocks' ) }</p><label>{ __( 'Theme Design draft JSON', 'marine-blocks' ) }<textarea readOnly rows={ 12 } value={ JSON.stringify( { schemaVersion: 1, groups: Object.fromEntries( Object.entries( drafts ).filter( ( [ key ] ) => dirty( key as Group ) ) ) }, null, 2 ) } onFocus={ ( event ) => event.currentTarget.select() } /></label></> }
		</> }
	</PanelBody>;
	if ( error && ! snapshot ) return <>{ recovery }<PanelBody><Notice status="error" isDismissible={ false }>{ error }</Notice><Button variant="secondary" disabled={ busy } onClick={ retryRead }>{ __( 'Retry read', 'marine-blocks' ) }</Button></PanelBody></>;
	if ( ! snapshot ) return <>{ recovery }<PanelBody><Spinner /><p>{ __( 'Loading plugin settings…', 'marine-blocks' ) }</p></PanelBody></>;
	return <>
		{ recovery }
		<PanelBody>
			<h2>{ __( 'Plugin settings', 'marine-blocks' ) }</h2>
			<p>{ __( 'Selected block styles are saved with the page. Theme Design is saved separately by group and applies across the site where theme tokens are inherited.', 'marine-blocks' ) }</p>
			{ snapshot.settingsUrl && <Button href={ snapshot.settingsUrl } target="_blank" rel="noopener noreferrer" variant="link">{ __( 'Open plugin settings', 'marine-blocks' ) }</Button> }
			{ snapshot.relatedSettingsUrl && <Button href={ snapshot.relatedSettingsUrl } target="_blank" rel="noopener noreferrer" variant="link">{ __( 'Edit related products (site default)', 'marine-blocks' ) }</Button> }
			{ ! snapshot.available && <p>{ snapshot.incompatible ? __( 'Theme Design needs a compatible SKVN Marine integration. Your saved settings are retained.', 'marine-blocks' ) : __( 'Theme Design is available with the SKVN Marine child theme. Block design controls work with your current theme.', 'marine-blocks' ) }</p> }
		</PanelBody>
		{ snapshot.available && snapshot.groups && <>
			<PanelBody><h2>{ __( 'Theme Design — SKVN Marine', 'marine-blocks' ) }</h2><p>{ __( 'Drafts do not preview in the canvas. Page Save does not save these settings. Local block overrides keep their own styles.', 'marine-blocks' ) }</p></PanelBody>
			{ ( [ 'palette', 'heading', 'fonts', ...( snapshot.groups.product ? ( [ 'product' ] as const ) : [] ) ] as Group[] ).map( ( group ) => {
				const value = drafts[ group ] || snapshot.groups![ group ].value;
				const canEdit = snapshot.groups![ group ].canEdit;
				return <PanelBody key={ group } title={ labels[ group ] } initialOpen={ group === 'palette' }>
					{ ! canEdit && <><p>{ __( 'This group cannot be saved with the current theme or permissions. Your draft is kept.', 'marine-blocks' ) }</p><Button variant="secondary" disabled={ busy } onClick={ () => refreshAccess( group ) }>{ __( 'Refresh permissions', 'marine-blocks' ) }</Button></> }
					{ conflicts[ group ] && <Notice status="warning" isDismissible={ false }>
						<p>{ __( 'Site settings conflict: compare the saved values with your draft. Choosing an option does not save anything.', 'marine-blocks' ) }</p>
						<ConflictComparison current={ conflicts[ group ]!.value } draft={ value } group={ group } />
						<Button variant="secondary" disabled={ busy } onClick={ () => resolveConflict( group, true ) }>{ __( 'Use current values', 'marine-blocks' ) }</Button>
						<Button variant="secondary" disabled={ busy || ! canEdit } onClick={ () => resolveConflict( group, false ) }>{ __( 'Keep my draft', 'marine-blocks' ) }</Button>
					</Notice> }
					<fieldset className="skvn-theme-design" disabled={ ! canEdit || busy || !! sessionError || !! conflicts[ group ] }>
						<legend>{ labels[ group ] }</legend>
						{ group === 'palette' && Object.entries( paletteLabels ).map( ( [ key, label ] ) => <TextControl key={ key } label={ label } help={ __( 'Hex color, for example #0369a1.', 'marine-blocks' ) } value={ value[ key ] as string } onChange={ ( color ) => change( group, { ...value, [ key ]: color } ) } /> ) }
						{ group === 'heading' && [ 'h1', 'h2', 'h3', 'h4' ].map( ( level ) => {
							const heading = value[ level ] as { size: string; weight: string };
							return <div key={ level }><TextControl label={ `${ level.toUpperCase() } ${ __( 'size', 'marine-blocks' ) }` } help={ __( 'Use px or rem, for example 2.25rem.', 'marine-blocks' ) } value={ heading.size } onChange={ ( size ) => change( group, { ...value, [ level ]: { ...heading, size } } ) } /><SelectControl label={ `${ level.toUpperCase() } ${ __( 'weight', 'marine-blocks' ) }` } value={ heading.weight } options={ [ 100, 200, 300, 400, 500, 600, 700, 800, 900 ].map( ( weight ) => ( { value: String( weight ), label: String( weight ) } ) ) } onChange={ ( weight ) => change( group, { ...value, [ level ]: { ...heading, weight } } ) } /></div>;
						} ) }
						{ group === 'fonts' && <><SelectControl label={ __( 'Font preset', 'marine-blocks' ) } options={ snapshot.presets || [] } value={ value.preset as string } onChange={ ( preset ) => change( group, { ...value, preset } ) } /><SelectControl label={ __( 'Heading font scope', 'marine-blocks' ) } options={ snapshot.scopes || [] } value={ value.scope as string } onChange={ ( scope ) => change( group, { ...value, scope } ) } /><p>{ __( 'Uses the existing theme font registry and delivery. No fonts are loaded for drafts.', 'marine-blocks' ) }</p></> }
						{ group === 'product' && <>
							<div className="skvn-theme-design__section">
								<h3>{ __( 'Layout', 'marine-blocks' ) }</h3>
								<SelectControl label={ productLabels.columns } value={ value.columns as string } options={ [
									{ label: __( 'Gallery left', 'marine-blocks' ), value: 'gallery-left' },
									{ label: __( 'Gallery right', 'marine-blocks' ), value: 'gallery-right' },
									{ label: __( 'Stacked', 'marine-blocks' ), value: 'stacked' },
								] } onChange={ ( columns ) => change( group, { ...value, columns } ) } />
								<SelectControl label={ productLabels.ratio } help={ __( 'Ignored when columns are stacked.', 'marine-blocks' ) } value={ value.ratio as string } options={ [
									{ label: '1:1', value: '1-1' }, { label: '3:2', value: '3-2' }, { label: '2:3', value: '2-3' },
								] } onChange={ ( ratio ) => change( group, { ...value, ratio } ) } />
								<SelectControl label={ productLabels.width } value={ value.width as string } options={ [
									{ label: __( 'Wide', 'marine-blocks' ), value: 'wide' },
									{ label: __( 'Content', 'marine-blocks' ), value: 'content' },
								] } onChange={ ( width ) => change( group, { ...value, width } ) } />
							</div>
							<div className="skvn-theme-design__section skvn-theme-design__toggles">
								<h3>{ __( 'Visibility', 'marine-blocks' ) }</h3>
								<ToggleControl label={ productLabels.showGallery } checked={ !! value.showGallery } onChange={ ( showGallery ) => change( group, { ...value, showGallery } ) } />
								<ToggleControl label={ productLabels.showPrice } checked={ !! value.showPrice } onChange={ ( showPrice ) => change( group, { ...value, showPrice } ) } />
								<ToggleControl label={ productLabels.showExcerpt } checked={ !! value.showExcerpt } onChange={ ( showExcerpt ) => change( group, { ...value, showExcerpt } ) } />
								<ToggleControl label={ productLabels.showMeta } checked={ !! value.showMeta } onChange={ ( showMeta ) => change( group, { ...value, showMeta } ) } />
								<ToggleControl label={ productLabels.showTabs } checked={ !! value.showTabs } onChange={ ( showTabs ) => change( group, { ...value, showTabs } ) } />
								<ToggleControl label={ productLabels.showTrust } checked={ !! value.showTrust } onChange={ ( showTrust ) => change( group, { ...value, showTrust } ) } />
								<ToggleControl label={ productLabels.showContact } checked={ !! value.showContact } onChange={ ( showContact ) => change( group, { ...value, showContact } ) } />
								<ToggleControl label={ productLabels.showQuote } checked={ !! value.showQuote } onChange={ ( showQuote ) => change( group, { ...value, showQuote } ) } />
							</div>
							<div className="skvn-theme-design__section">
								<h3>{ __( 'Type', 'marine-blocks' ) }</h3>
								<SelectControl label={ productLabels.titleScale } value={ value.titleScale as string } options={ [
									{ label: __( 'Current', 'marine-blocks' ), value: 'current' },
									{ label: __( 'Heading 2', 'marine-blocks' ), value: 'h2' },
									{ label: __( 'Heading 3', 'marine-blocks' ), value: 'h3' },
									{ label: __( 'Heading 4', 'marine-blocks' ), value: 'h4' },
								] } onChange={ ( titleScale ) => change( group, { ...value, titleScale } ) } />
								<SelectControl label={ productLabels.summaryGap } value={ value.summaryGap as string } options={ [
									{ label: __( 'Current', 'marine-blocks' ), value: 'current' },
									{ label: __( 'Tight', 'marine-blocks' ), value: 'tight' },
									{ label: __( 'Loose', 'marine-blocks' ), value: 'loose' },
								] } onChange={ ( summaryGap ) => change( group, { ...value, summaryGap } ) } />
								<SelectControl label={ productLabels.specs } value={ value.specs as string } options={ [
									{ label: __( 'Default', 'marine-blocks' ), value: 'default' },
									{ label: __( 'Compact', 'marine-blocks' ), value: 'compact' },
								] } onChange={ ( specs ) => change( group, { ...value, specs } ) } />
								<SelectControl label={ productLabels.ctaStyle } value={ value.ctaStyle as string } options={ [
									{ label: __( 'Current', 'marine-blocks' ), value: 'current' },
									{ label: __( 'Primary', 'marine-blocks' ), value: 'primary' },
								] } onChange={ ( ctaStyle ) => change( group, { ...value, ctaStyle } ) } />
							</div>
						</> }
						<div className="skvn-theme-design__actions">
							<Button variant="primary" disabled={ ! dirty( group ) } onClick={ () => save( group ) }>{ __( 'Save group', 'marine-blocks' ) }</Button>
							<Button variant="tertiary" onClick={ () => discard( group ) }>{ __( 'Discard draft and reload group', 'marine-blocks' ) }</Button>
						</div>
					</fieldset>
					<p role="status" aria-live="polite">{ pending[ group ] ? __( 'Saving or reloading…', 'marine-blocks' ) : statuses[ group ] || ( dirty( group ) ? __( 'Unsaved site design draft', 'marine-blocks' ) : __( 'Saved values', 'marine-blocks' ) ) }</p>
				</PanelBody>;
			} ) }
		</> }
	</>;
}

function formatProductValue( value: string | boolean | number | { size: string; weight: string } ) {
	if ( typeof value === 'boolean' ) {
		return value ? __( 'On', 'marine-blocks' ) : __( 'Off', 'marine-blocks' );
	}
	return String( value );
}

function ConflictComparison( { current, draft, group }: { current: Values; draft: Values; group: Group } ) {
	const rows = Object.entries( current ).flatMap( ( [ key, value ] ) => typeof value === 'object' && value !== null && 'size' in value
		? Object.entries( value ).map( ( [ field, saved ] ) => ( { label: `${ key.toUpperCase() } ${ field === 'size' ? __( 'size', 'marine-blocks' ) : __( 'weight', 'marine-blocks' ) }`, saved, draft: typeof draft[ key ] === 'object' && draft[ key ] !== null && 'size' in ( draft[ key ] as object ) ? ( draft[ key ] as Record< string, string > )[ field ] : '' } ) )
		: [ {
			label: group === 'product' ? ( productLabels[ key ] || key ) : group === 'palette' ? paletteLabels[ key as keyof typeof paletteLabels ] : key === 'preset' ? __( 'Font preset', 'marine-blocks' ) : __( 'Heading scope', 'marine-blocks' ),
			saved: group === 'product' ? formatProductValue( value ) : value,
			draft: group === 'product' ? formatProductValue( draft[ key ] as string | boolean | number ) : draft[ key ] as string,
		} ] );
	return <table style={ { width: '100%', tableLayout: 'fixed', overflowWrap: 'anywhere' } }>
		<caption>{ labels[ group ] }</caption>
		<thead><tr><th scope="col">{ __( 'Setting', 'marine-blocks' ) }</th><th scope="col">{ __( 'Current saved', 'marine-blocks' ) }</th><th scope="col">{ __( 'Your draft', 'marine-blocks' ) }</th></tr></thead>
		<tbody>{ rows.map( ( row ) => <tr key={ row.label }><th scope="row">{ row.label }</th><td>{ row.saved }</td><td>{ row.draft }</td></tr> ) }</tbody>
	</table>;
}

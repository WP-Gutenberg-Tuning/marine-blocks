/**
 * Selected-block Export / Import for one resolved Step Slider.
 * Re-checks the selection at click time the same way updateSlider does.
 */

import { Button, Notice, PanelBody, TextareaControl } from '@wordpress/components';
import { createBlock } from '@wordpress/blocks';
import { dispatch, select } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { createStepFillPreset, useStepFillPresets } from './step-fill-presets';
import {
	buildStepSliderExport,
	isReservedFillPresetSlug,
	readStepSliderExport,
	type ReadStepSliderExportError,
	type StepSliderExportLibrary,
	type StepSliderTransferDocument,
} from './step-slider-transfer';

const TAB_HEIGHT_DEFAULT = 54;
const TAB_HEIGHT_MIN = 40;
const TAB_HEIGHT_MAX = 120;

type NoticeState = {
	status: 'success' | 'error' | 'warning';
	message: string;
};

function clampTabHeight( value: unknown ): number {
	// Same bounds as clampTabHeight in src/step-slider/edit.tsx. Applied only when writing the block.
	const next = typeof value === 'number' ? value : Number( value );
	if ( ! Number.isFinite( next ) ) {
		return TAB_HEIGHT_DEFAULT;
	}
	return Math.min( TAB_HEIGHT_MAX, Math.max( TAB_HEIGHT_MIN, Math.round( next ) ) );
}

function selectionStillTargetsSlider( selectedClientId: string, sliderClientId: string ): boolean {
	const editor = select( 'core/block-editor' );
	if ( editor.getSelectedBlockClientIds().length !== 1 || editor.getSelectedBlockClientId() !== selectedClientId ) {
		return false;
	}
	if ( ! editor.getBlock( sliderClientId ) ) {
		return false;
	}
	return true;
}

function replaceSelectedStepSlider(
	clientId: string,
	document: StepSliderTransferDocument,
	fillPreset: string,
	selectedClientId: string
): boolean {
	const editor = select( 'core/block-editor' );
	if ( editor.getSelectedBlockClientIds().length !== 1 || editor.getSelectedBlockClientId() !== selectedClientId ) {
		return false;
	}
	if ( ! editor.getBlock( clientId ) ) {
		return false;
	}

	const slides = document.slides.map( ( slide ) =>
		createBlock( 'marine-blocks/step-slide', slide.attributes, slide.innerBlocks )
	);
	const attributes: Record< string, unknown > = { ...document.slider };
	if ( fillPreset ) {
		attributes.fillPreset = fillPreset;
	} else {
		delete attributes.fillPreset;
	}
	if ( Object.prototype.hasOwnProperty.call( attributes, 'tabHeight' ) ) {
		attributes.tabHeight = clampTabHeight( attributes.tabHeight );
	}
	const next = createBlock( 'marine-blocks/step-slider', attributes, slides );
	dispatch( 'core/block-editor' ).replaceBlocks( clientId, [ next ] );
	dispatch( 'core/block-editor' ).selectBlock( next.clientId );
	return true;
}

function noticeForReadError( error: ReadStepSliderExportError ): string {
	switch ( error ) {
		case 'invalid-json':
			return __( 'The box does not contain JSON. The Step Slider was not changed.', 'marine-blocks' );
		case 'too-long':
			return __( 'The JSON is too long. The Step Slider was not changed.', 'marine-blocks' );
		case 'unsupported-version':
			return __( 'This JSON uses an unsupported version. The Step Slider was not changed.', 'marine-blocks' );
		case 'invalid-schema':
			return __( 'This JSON is not a Step Slider export. The Step Slider was not changed.', 'marine-blocks' );
		case 'invalid-slider':
			return __( 'A Step Slider setting in the JSON is not valid. The Step Slider was not changed.', 'marine-blocks' );
		case 'invalid-slides':
			return __( 'The steps in the JSON are not valid. The Step Slider was not changed.', 'marine-blocks' );
		case 'invalid-preset':
			return __( 'The fill preset in the JSON is not valid. The Step Slider was not changed.', 'marine-blocks' );
		case 'invalid-inner-content':
			return __( 'Step content in the JSON is not valid. The Step Slider was not changed.', 'marine-blocks' );
		default:
			return __( 'The JSON could not be imported. The Step Slider was not changed.', 'marine-blocks' );
	}
}

export function StepSliderTransferPanel( {
	selectedClientId,
	sliderClientId,
}: {
	selectedClientId: string;
	sliderClientId: string;
} ) {
	const { snapshot, loading, canManageOptions } = useStepFillPresets();
	const [ text, setText ] = useState( '' );
	const [ confirming, setConfirming ] = useState( false );
	const [ busy, setBusy ] = useState( false );
	const [ notice, setNotice ] = useState< NoticeState | null >( null );
	const running = useRef( false );
	const mounted = useRef( true );

	useEffect( () => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, [] );

	const library: StepSliderExportLibrary = ! snapshot || loading
		? { ready: false }
		: { ready: true, presets: snapshot.presets };

	const onExport = () => {
		if ( busy ) {
			return;
		}
		if ( ! selectionStillTargetsSlider( selectedClientId, sliderClientId ) ) {
			setNotice( {
				status: 'error',
				message: __( 'Select the Step Slider again, then export.', 'marine-blocks' ),
			} );
			return;
		}
		const slider = select( 'core/block-editor' ).getBlock( sliderClientId );
		const result = buildStepSliderExport( slider, library );
		if ( ! result.ok ) {
			if ( result.error === 'library-loading' ) {
				setNotice( {
					status: 'error',
					message: __( 'The preset library is still loading. Export again when it finishes.', 'marine-blocks' ),
				} );
				return;
			}
			if ( result.error === 'no-slides' ) {
				setNotice( {
					status: 'error',
					message: __( 'This Step Slider needs between 1 and 8 steps to export.', 'marine-blocks' ),
				} );
				return;
			}
			setNotice( {
				status: 'error',
				message: __( 'Select the Step Slider again, then export.', 'marine-blocks' ),
			} );
			return;
		}
		setText( JSON.stringify( result.value, null, 2 ) );
		setConfirming( false );
		setNotice( {
			status: 'success',
			message: __( 'Copied this Step Slider into the box.', 'marine-blocks' ),
		} );
	};

	const onReplace = async () => {
		if ( running.current || busy ) {
			return;
		}
		running.current = true;
		setBusy( true );
		let added = false;
		try {
			if ( ! selectionStillTargetsSlider( selectedClientId, sliderClientId ) ) {
				setNotice( {
					status: 'error',
					message: __( 'Select the Step Slider again, then import.', 'marine-blocks' ),
				} );
				return;
			}
			const read = readStepSliderExport( text );
			if ( 'error' in read ) {
				setNotice( { status: 'error', message: noticeForReadError( read.error ) } );
				return;
			}
			const imported = read.document;
			const fileSlug = typeof imported.slider.fillPreset === 'string' ? imported.slider.fillPreset : '';
			const reserved = fileSlug !== '' && isReservedFillPresetSlug( fileSlug );
			const hasPreset = imported.preset !== undefined;
			let fillPreset = fileSlug;
			let skippedPermission = false;

			if ( hasPreset && reserved ) {
				// Reserved slug: drop the file preset, do not call save.
			} else if ( hasPreset && ! canManageOptions ) {
				skippedPermission = true;
			} else if ( hasPreset && canManageOptions && imported.preset ) {
				try {
					fillPreset = await createStepFillPreset( imported.preset.name, imported.preset.fills );
					added = true;
				} catch ( failure ) {
					const message = failure instanceof Error && failure.message
						? failure.message
						: __( 'The preset could not be added. The Step Slider was not changed.', 'marine-blocks' );
					setNotice( { status: 'error', message } );
					return;
				}
			}

			if ( ! selectionStillTargetsSlider( selectedClientId, sliderClientId ) ) {
				setNotice( {
					status: added ? 'warning' : 'error',
					message: added
						? __( 'The fill preset was added to the library, but the Step Slider was not replaced. Select the Step Slider again, then import.', 'marine-blocks' )
						: __( 'Select the Step Slider again, then import.', 'marine-blocks' ),
				} );
				return;
			}

			const replaced = replaceSelectedStepSlider( sliderClientId, imported, fillPreset, selectedClientId );
			if ( ! replaced ) {
				setNotice( {
					status: added ? 'warning' : 'error',
					message: added
						? __( 'The fill preset was added to the library, but the Step Slider was not replaced. Select the Step Slider again, then import.', 'marine-blocks' )
						: __( 'Select the Step Slider again, then import.', 'marine-blocks' ),
				} );
				return;
			}

			const slugKnown = snapshot !== null && ! loading && snapshot.presets.some( ( preset ) => preset.slug === fileSlug );
			if ( added ) {
				setNotice( {
					status: 'success',
					message: __( 'Step Slider replaced. The fill preset was added to the library.', 'marine-blocks' ),
				} );
			} else if ( skippedPermission ) {
				setNotice( {
					status: 'warning',
					message: __( 'Step Slider replaced. The fill preset was not added. Only administrators can add presets. This slider keeps the slug from the file. If this site does not have that slug, the background uses Deep Marine.', 'marine-blocks' ),
				} );
			} else if ( ! hasPreset && fileSlug !== '' && ! reserved && snapshot !== null && ! loading && ! slugKnown ) {
				setNotice( {
					status: 'warning',
					message: __( 'Step Slider replaced. This site does not have that fill preset, so the background uses Deep Marine.', 'marine-blocks' ),
				} );
			} else {
				setNotice( {
					status: 'success',
					message: __( 'Step Slider replaced.', 'marine-blocks' ),
				} );
			}
		} catch {
			if ( ! mounted.current ) {
				return;
			}
			setNotice( {
				status: 'error',
				message: added
					? __( 'The fill preset was added to the library, but the Step Slider was not replaced. Select the Step Slider again, then import.', 'marine-blocks' )
					: __( 'The Step Slider was not changed.', 'marine-blocks' ),
			} );
		} finally {
			running.current = false;
			if ( mounted.current ) {
				setBusy( false );
				setConfirming( false );
			}
		}
	};

	return (
		<PanelBody initialOpen={ true } title={ __( 'Export and import', 'marine-blocks' ) }>
			<p>
				{ __( 'Export copies this Step Slider into the box. Import replaces this Step Slider with the JSON in the box. Image IDs and URLs stay until you choose new media. A guest fill preset is added to the shared library. Undo restores the block and does not remove that preset.', 'marine-blocks' ) }
			</p>
			{ notice && (
				<Notice isDismissible={ false } status={ notice.status }>
					{ notice.message }
				</Notice>
			) }
			<TextareaControl
				disabled={ busy }
				label={ __( 'Step Slider JSON', 'marine-blocks' ) }
				onChange={ setText }
				rows={ 10 }
				value={ text }
			/>
			<div style={ { display: 'flex', gap: 8 } }>
				<Button disabled={ busy || confirming } onClick={ onExport } variant="secondary">
					{ __( 'Export', 'marine-blocks' ) }
				</Button>
				{ ! confirming && (
					<Button
						disabled={ busy || text.trim() === '' }
						onClick={ () => {
							setNotice( null );
							setConfirming( true );
						} }
						variant="secondary"
					>
						{ __( 'Import', 'marine-blocks' ) }
					</Button>
				) }
			</div>
			{ confirming && (
				<div>
					<p>
						{ __( 'Replace this Step Slider with the JSON in the box? Undo restores the block. A preset added to the library stays until you delete it in the Plugin tab.', 'marine-blocks' ) }
					</p>
					<div style={ { display: 'flex', gap: 8 } }>
						<Button disabled={ busy } onClick={ onReplace } variant="primary">
							{ __( 'Replace', 'marine-blocks' ) }
						</Button>
						<Button disabled={ busy } onClick={ () => setConfirming( false ) } variant="tertiary">
							{ __( 'Keep', 'marine-blocks' ) }
						</Button>
					</div>
				</div>
			) }
		</PanelBody>
	);
}

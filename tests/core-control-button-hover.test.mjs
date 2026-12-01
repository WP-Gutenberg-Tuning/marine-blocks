import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve( import.meta.dirname, '..' );
const buttonHoverPhp = readFileSync(
	resolve(
		root,
		'wp-content/plugins/skvn-marine-blocks/modules/core-control/features/button-hover.php',
	),
	'utf8',
);

assert.doesNotMatch(
	buttonHoverPhp,
	/return\s+\$inline_style\s*\.\s*\$block_content/,
	'button-hover.php must not prepend a <style> tag into button markup',
);

assert.match(
	buttonHoverPhp,
	/has-skvn-button-hover/,
	'button-hover.php must add has-skvn-button-hover class on the wrapper',
);

assert.match(
	buttonHoverPhp,
	/--skvn-btn-hover-text:/,
	'button-hover.php must define --skvn-btn-hover-text on the wrapper scope',
);

assert.match(
	buttonHoverPhp,
	/--skvn-btn-hover-bg:/,
	'button-hover.php must define --skvn-btn-hover-bg on the wrapper scope',
);

assert.match(
	buttonHoverPhp,
	/wp_add_inline_style\s*\(\s*['"]skvn-marine-core-button-hover['"]/,
	'button-hover.php must emit frontend hover CSS via wp_add_inline_style on skvn-marine-core-button-hover',
);

assert.match(
	buttonHoverPhp,
	/wp_register_style\s*\(\s*['"]skvn-marine-core-button-hover['"]/,
	'button-hover.php must register skvn-marine-core-button-hover without a bundle file URL',
);

assert.doesNotMatch(
	buttonHoverPhp,
	/style-index\.ts\.css/,
	'button-hover.php must not enqueue the full plugin style bundle for hover alone',
);

assert.match(
	buttonHoverPhp,
	/skvn-marine-style/,
	'button-hover.php must depend on the theme skvn-marine-style handle for cascade order',
);

/**
 * Mirror PHP render transform for behavioral assertions (no WordPress runtime).
 */
function sanitizeHexColor( value ) {
	if ( ! value ) {
		return '';
	}

	return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test( value ) ? value : '';
}

function sanitizeHoverBg( raw ) {
	let bg = sanitizeHexColor( raw );

	if ( ! bg && /^(?:linear|radial|conic)-gradient\(/i.test( raw ) ) {
		const cleaned = raw.replace( /[^a-zA-Z0-9\s\-,#().%\/]+/g, '' );
		bg = /^(?:linear|radial|conic)-gradient\(/i.test( cleaned ) ? cleaned : '';
	}

	return bg;
}

function sanitizePresetSlug( value ) {
	const slug = String( value ?? '' ).trim().toLowerCase();
	return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test( slug ) ? slug : '';
}

function sanitizeHoverAnimation( value ) {
	return [ 'rise', 'pop', 'slide', 'wipe', 'bounce' ].includes( value )
		? value
		: '';
}

function sanitizeHoverEasing( value ) {
	return value === 'ease-in' || value === 'ease-out' || value === 'ease-in-out'
		? value
		: 'ease-in-out';
}

function buttonRestBackground( attrs ) {
	const gradient = attrs.style?.color?.gradient;
	const fromGradient = sanitizeHoverBg(
		typeof gradient === 'string' ? gradient : ''
	);
	if ( fromGradient ) {
		return fromGradient;
	}

	const gradientSlug = sanitizePresetSlug( attrs.gradient );
	if ( gradientSlug ) {
		return `var(--wp--preset--gradient--${ gradientSlug })`;
	}

	const background = attrs.style?.color?.background;
	const fromBackground = sanitizeHoverBg(
		typeof background === 'string' ? background : ''
	);
	if ( fromBackground ) {
		return fromBackground;
	}

	const backgroundSlug = sanitizePresetSlug( attrs.backgroundColor );
	if ( backgroundSlug ) {
		return `var(--wp--preset--color--${ backgroundSlug })`;
	}

	return '';
}

function resolveHoverFields( attrs ) {
	const mirror = attrs.style?.skvnHover;
	if ( mirror && typeof mirror === 'object' ) {
		return {
			text: mirror.text ?? '',
			background: mirror.background ?? '',
			gradient: mirror.gradient ?? '',
			animation: mirror.animation ?? '',
			easing: mirror.easing ?? '',
		};
	}
	return {
		text: attrs.skvnHoverTextColor ?? '',
		background: attrs.skvnHoverBgColor ?? '',
		gradient: attrs.skvnHoverBgGradient ?? '',
		animation: attrs.skvnHoverAnimation ?? '',
		easing: attrs.skvnHoverEasing ?? '',
	};
}

function mockRenderButtonHover( blockContent, attrs ) {
	const fields = resolveHoverFields( attrs );
	const hoverText = sanitizeHexColor( fields.text );
	const hoverBgRaw = fields.gradient || fields.background || '';
	const hoverBg = sanitizeHoverBg( hoverBgRaw );

	if ( ! hoverText && ! hoverBg ) {
		return blockContent;
	}

	const cssVars = [];
	const markers = [ 'has-skvn-button-hover' ];

	if ( hoverText ) {
		cssVars.push( `--skvn-btn-hover-text:${ hoverText }` );
		markers.push( 'has-skvn-btn-hover-text' );
	}
	if ( hoverBg ) {
		cssVars.push( `--skvn-btn-hover-bg:${ hoverBg }` );
		markers.push( 'has-skvn-btn-hover-bg' );
	}
	const animation = sanitizeHoverAnimation( fields.animation );
	if ( animation && hoverBg ) {
		markers.push( `has-skvn-btn-hover-${ animation }` );
		if ( animation !== 'bounce' ) {
			cssVars.push(
				`--skvn-btn-hover-ease:${ sanitizeHoverEasing( fields.easing ) }`
			);
		}
		const restBg = buttonRestBackground( attrs );
		if ( restBg ) {
			cssVars.push( `--skvn-btn-rest-bg:${ restBg }` );
			markers.push( 'has-skvn-btn-rest-bg' );
		}
	}

	const styleAttr = `${ cssVars.join( ';' ) };`;

	return blockContent.replace(
		/(<div\s+class="([^"]*wp-block-button[^"]*)")(\s+style="([^"]*)")?/i,
		( _match, _open, classes, _stylePart, existing ) => {
			let updatedClasses = classes;

			for ( const marker of markers ) {
				if ( ! updatedClasses.includes( marker ) ) {
					updatedClasses += ` ${ marker }`;
				}
			}

			let merged = existing ?? '';

			if ( merged !== '' && ! merged.trimEnd().endsWith( ';' ) ) {
				merged += ';';
			}

			merged += styleAttr;

			return `<div class="${ updatedClasses }" style="${ merged }"`;
		},
	);
}

const input =
	'<div class="wp-block-button skvn-button--primary"><a class="wp-block-button__link">Quote</a></div>';

const output = mockRenderButtonHover( input, {
	skvnHoverTextColor: '#ffffff',
	skvnHoverBgColor: '#112233',
} );

assert.match(
	output,
	/has-skvn-button-hover/,
	'render output must include has-skvn-button-hover class',
);

assert.match(
	output,
	/--skvn-btn-hover-text:#ffffff/,
	'render output must include --skvn-btn-hover-text inline var',
);

assert.match(
	output,
	/--skvn-btn-hover-bg:#112233/,
	'render output must include --skvn-btn-hover-bg inline var',
);

const gradientOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor:
		'linear-gradient(135deg, #112233 0%, #445566 100%)',
} );

assert.match(
	gradientOutput,
	/--skvn-btn-hover-bg:linear-gradient\(135deg, #112233 0%, #445566 100%\)/,
	'render output must preserve sanitized gradient hover background',
);

const unchanged = mockRenderButtonHover( input, {} );

assert.equal(
	unchanged,
	input,
	'render output must be unchanged when no hover attrs are set',
);

const riseOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'rise',
	backgroundColor: 'navy',
} );

assert.match(
	riseOutput,
	/has-skvn-btn-hover-rise/,
	'rise animation adds the rise marker when a hover background exists',
);

assert.match(
	riseOutput,
	/--skvn-btn-rest-bg:var\(--wp--preset--color--navy\)/,
	'rise animation records the core button resting background',
);

assert.match(
	riseOutput,
	/--skvn-btn-hover-ease:ease-in-out/,
	'rise without an easing attribute uses ease-in-out',
);

const easeInOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'rise',
	skvnHoverEasing: 'ease-in',
} );

assert.match(
	easeInOutput,
	/--skvn-btn-hover-ease:ease-in/,
	'ease-in is printed on the rise fill',
);

const unknownEasing = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'rise',
	skvnHoverEasing: 'bounce',
} );

assert.match(
	unknownEasing,
	/--skvn-btn-hover-ease:ease-in-out/,
	'an unknown easing value falls back to ease-in-out',
);

assert.doesNotMatch(
	output,
	/--skvn-btn-hover-ease:/,
	'the fade path does not print a rise easing variable',
);

const pastedOverStale = mockRenderButtonHover( input, {
	skvnHoverTextColor: '#000000',
	skvnHoverBgColor: '#000000',
	skvnHoverAnimation: '',
	style: {
		skvnHover: {
			text: '#ffffff',
			background: '#112233',
			animation: 'rise',
			easing: 'ease-out',
		},
	},
} );

assert.match(
	pastedOverStale,
	/--skvn-btn-hover-text:#ffffff/,
	'paste styles mirror wins over a stale top-level hover color',
);

assert.match(
	pastedOverStale,
	/--skvn-btn-hover-ease:ease-out/,
	'paste styles mirror keeps the copied easing',
);

assert.doesNotMatch(
	pastedOverStale,
	/--skvn-btn-hover-text:#000000/,
	'stale top-level hover color is not rendered when the style mirror exists',
);

assert.match(
	buttonHoverPhp,
	/var\(--skvn-btn-hover-ease, ease-in-out\)/,
	'clip-path timing reads the easing variable',
);

const riseWithoutBackground = mockRenderButtonHover( input, {
	skvnHoverTextColor: '#ffffff',
	skvnHoverAnimation: 'rise',
} );

assert.doesNotMatch(
	riseWithoutBackground,
	/has-skvn-btn-hover-rise/,
	'rise without a hover background does not add the fill marker',
);

const unknownAnimation = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'bounce',
} );

assert.doesNotMatch(
	unknownAnimation,
	/has-skvn-btn-hover-rise/,
	'an unknown animation value stays on the fade path',
);

assert.doesNotMatch(
	unknownAnimation,
	/has-skvn-btn-hover-pop/,
	'an unknown animation value does not add the pop marker',
);

assert.match(
	buttonHoverPhp,
	/:not\(\.has-skvn-btn-hover-pop\)/,
	'the fade background rule must skip pop buttons',
);

assert.match(
	buttonHoverPhp,
	/transform:\s*scale\(0\.6\)/,
	'pop fill starts scaled down from the center',
);

const popOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'pop',
	skvnHoverEasing: 'ease-in',
} );

assert.match(
	popOutput,
	/has-skvn-btn-hover-pop/,
	'pop animation adds the pop marker when a hover background exists',
);

assert.match(
	popOutput,
	/--skvn-btn-hover-ease:ease-in/,
	'pop animation prints the easing variable',
);

assert.doesNotMatch(
	popOutput,
	/has-skvn-btn-hover-rise/,
	'pop animation does not add the rise marker',
);

const popWithoutBackground = mockRenderButtonHover( input, {
	skvnHoverTextColor: '#ffffff',
	skvnHoverAnimation: 'pop',
} );

assert.doesNotMatch(
	popWithoutBackground,
	/has-skvn-btn-hover-pop/,
	'pop without a hover background does not add the fill marker',
);

const pastedPop = mockRenderButtonHover( input, {
	skvnHoverAnimation: 'rise',
	style: {
		skvnHover: {
			background: '#112233',
			animation: 'pop',
			easing: 'ease-out',
		},
	},
} );

assert.match(
	pastedPop,
	/has-skvn-btn-hover-pop/,
	'paste styles mirror pop wins over a stale rise attribute',
);

const slideOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'slide',
	skvnHoverEasing: 'ease-out',
} );

assert.match(
	slideOutput,
	/has-skvn-btn-hover-slide/,
	'slide animation adds the slide marker when a hover background exists',
);

assert.match(
	slideOutput,
	/--skvn-btn-hover-ease:ease-out/,
	'slide animation prints the easing variable',
);

const wipeOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'wipe',
} );

assert.match(
	wipeOutput,
	/has-skvn-btn-hover-wipe/,
	'wipe animation adds the wipe marker when a hover background exists',
);

const bounceOutput = mockRenderButtonHover( input, {
	skvnHoverBgColor: '#112233',
	skvnHoverAnimation: 'bounce',
	skvnHoverEasing: 'ease-in',
} );

assert.match(
	bounceOutput,
	/has-skvn-btn-hover-bounce/,
	'bounce animation adds the bounce marker when a hover background exists',
);

assert.doesNotMatch(
	bounceOutput,
	/--skvn-btn-hover-ease:/,
	'bounce does not print an easing variable',
);

const pastedSlide = mockRenderButtonHover( input, {
	skvnHoverAnimation: 'rise',
	style: {
		skvnHover: {
			background: '#112233',
			animation: 'slide',
		},
	},
} );

assert.match(
	pastedSlide,
	/has-skvn-btn-hover-slide/,
	'paste styles mirror slide wins over a stale rise attribute',
);

assert.doesNotMatch(
	pastedSlide,
	/has-skvn-btn-hover-rise/,
	'paste styles mirror slide does not keep the stale rise marker',
);

assert.match(
	buttonHoverPhp,
	/translateX\(-100%\)/,
	'slide fill starts off the left edge',
);

assert.match(
	buttonHoverPhp,
	/inset\(0% 100% 0% 0%\)/,
	'wipe fill starts clipped from the left',
);

assert.match(
	buttonHoverPhp,
	/cubic-bezier\(0\.34, 1\.56, 0\.64, 1\)/,
	'bounce uses a fixed overshoot curve',
);

assert.match(
	buttonHoverPhp,
	/:not\(\.has-skvn-btn-hover-slide\)/,
	'the fade background rule must skip slide buttons',
);

assert.doesNotMatch(
	pastedPop,
	/has-skvn-btn-hover-rise/,
	'paste styles mirror pop does not keep the stale rise marker',
);

assert.match(
	buttonHoverPhp,
	/:not\(\.has-skvn-btn-hover-rise\)/,
	'the instant background rule must skip rise buttons',
);

assert.match(
	buttonHoverPhp,
	/link:hover::before[\s\S]*transition:\s*clip-path 600ms/,
	'the hover fill must transition clip-path on the way in, not only on the way out',
);

console.log( 'core-control-button-hover.test.mjs: ok' );
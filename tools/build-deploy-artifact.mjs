import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const artifactRoot = resolve(root, 'build');
const pluginRoot = resolve(root, 'wp-content/plugins/marine-blocks');
const themeSource = resolve(root, 'wp-content/themes/skvn-marine');
const pluginSource = resolve(root, 'wp-content/plugins/marine-blocks');
const themeTarget = resolve(artifactRoot, 'wp-content/themes/skvn-marine');
const pluginTarget = resolve(artifactRoot, 'wp-content/plugins/marine-blocks');

function assertInsideRoot(path) {
	const rel = relative(root, path);
	if (rel === '' || rel.startsWith('..') || rel.includes(`..${sep}`)) {
		throw new Error(`Refusing to operate outside repo root: ${path}`);
	}
}

function run(command, args, options = {}) {
	const result = spawnSync(command, args, {
		cwd: options.cwd ?? root,
		stdio: 'inherit',
		shell: process.platform === 'win32',
	});

	if (result.status !== 0) {
		throw new Error(`${command} ${args.join(' ')} failed`);
	}
}

function assertExists(path, label) {
	if (!existsSync(path)) {
		throw new Error(`Deploy artifact missing ${label}: ${path}`);
	}
}

assertInsideRoot(artifactRoot);
assertInsideRoot(themeTarget);
assertInsideRoot(pluginTarget);

run('npm', ['run', 'build'], { cwd: pluginRoot });

if (existsSync(artifactRoot)) {
	rmSync(artifactRoot, { recursive: true, force: true });
}

mkdirSync(resolve(artifactRoot, 'wp-content/themes'), { recursive: true });
mkdirSync(resolve(artifactRoot, 'wp-content/plugins'), { recursive: true });

cpSync(themeSource, themeTarget, {
	recursive: true,
	filter: (source) => !source.includes(`${sep}node_modules${sep}`),
});

mkdirSync(pluginTarget, { recursive: true });
cpSync(resolve(pluginSource, 'marine-blocks.php'), resolve(pluginTarget, 'marine-blocks.php'));
cpSync(resolve(pluginSource, 'build'), resolve(pluginTarget, 'build'), { recursive: true });
if (existsSync(resolve(pluginSource, 'modules'))) {
	cpSync(resolve(pluginSource, 'modules'), resolve(pluginTarget, 'modules'), { recursive: true });
}
if (existsSync(resolve(pluginSource, 'assets'))) {
	cpSync(resolve(pluginSource, 'assets'), resolve(pluginTarget, 'assets'), { recursive: true });
}
if (existsSync(resolve(pluginSource, 'compat'))) {
	cpSync(resolve(pluginSource, 'compat'), resolve(pluginTarget, 'compat'), { recursive: true });
}

assertExists(resolve(pluginTarget, 'marine-blocks.php'), 'plugin bootstrap');
assertExists(resolve(pluginTarget, 'build'), 'plugin build directory');
assertExists(resolve(pluginTarget, 'modules/collection-render/cards.php'), 'public product card presenter');
assertExists(resolve(pluginTarget, 'assets/css/product-card.css'), 'standalone product card stylesheet');
assertExists(resolve(pluginTarget, 'assets/icons/marine-blocks-admin-menu-20.svg'), 'wp-admin menu icon SVG');
assertExists(resolve(pluginTarget, 'modules/footer-settings/admin-menu-icon.php'), 'wp-admin menu icon helper');
assertExists(resolve(pluginTarget, 'compat/public-functions.php'), 'compat public functions required by the bootstrap');
assertExists(resolve(themeTarget, 'inc/templates/archive-product-card.php'), 'native Woo archive card adapter');
assertExists(resolve(themeTarget, 'inc/templates/related-product-card.php'), 'native Woo related card adapter');
if (existsSync(resolve(pluginSource, 'modules'))) {
	assertExists(resolve(pluginTarget, 'modules'), 'plugin runtime modules directory');
}

console.log(`Deploy artifact ready: ${artifactRoot}`);
console.log('Copy these two folders to the target WordPress site:');
console.log(`- ${themeTarget}`);
console.log(`- ${pluginTarget}`);

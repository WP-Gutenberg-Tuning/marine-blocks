#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd "$script_dir/.." && pwd)"

mode="${1:-all}"
case "$mode" in
	all | wave-tuning) ;;
	*)
		echo "Usage: bash tools/package-theme-zip.sh [all|wave-tuning]" >&2
		echo "Default all packages skvn-marine and wave-tuning. wave-tuning packages that theme only." >&2
		exit 1
		;;
esac

source_dir="$repo_root/build/wp-content/themes/skvn-marine"
output_zip="$repo_root/build/skvn-marine.zip"

if [[ "$mode" != "wave-tuning" ]]; then
	if [[ ! -d "$source_dir" ]]; then
		echo "Missing theme artifact: $source_dir"
		echo "Run tools/build-deploy-artifact.mjs before packaging."
		exit 1
	fi

	rm -f "$output_zip"

	if command -v zip >/dev/null 2>&1; then
		(
			cd "$(dirname "$source_dir")"
			zip -qr "$output_zip" "$(basename "$source_dir")"
		)
	elif command -v python3 >/dev/null 2>&1; then
		python3 - "$source_dir" "$output_zip" <<'PY'
import os
import sys
import zipfile

source_dir, output_zip = sys.argv[1], sys.argv[2]
root_name = os.path.basename(source_dir.rstrip(os.sep))

with zipfile.ZipFile(output_zip, "w", zipfile.ZIP_DEFLATED) as archive:
    for current_root, _, files in os.walk(source_dir):
        for filename in files:
            full_path = os.path.join(current_root, filename)
            rel_path = os.path.relpath(full_path, source_dir)
            archive.write(full_path, os.path.join(root_name, rel_path))
PY
	else
		echo "Missing zip tool. Install zip or ensure python3 is available."
		exit 1
	fi

	echo "Created: $output_zip"
fi

wave_source="$repo_root/wp-content/themes/wave-tuning"
wave_staged="$repo_root/build/wp-content/themes/wave-tuning"
wave_zip="$repo_root/build/wave-tuning.zip"

if [[ ! -d "$wave_source" ]]; then
	echo "Missing theme source: $wave_source"
	exit 1
fi

mkdir -p "$repo_root/build/wp-content/themes"
rm -rf "$wave_staged"
mkdir -p "$wave_staged"
tar \
	--exclude-vcs \
	--exclude='node_modules' \
	--exclude='./node_modules' \
	--exclude='.git' \
	--exclude='./.git' \
	-C "$wave_source" -cf - . | tar -C "$wave_staged" -xf -

if [[ ! -f "$wave_staged/style.css" ]]; then
	echo "Wave Tuning stage missing style.css: $wave_staged" >&2
	exit 1
fi

rm -f "$wave_zip"

if command -v zip >/dev/null 2>&1; then
	(
		cd "$(dirname "$wave_staged")"
		zip -qr "$wave_zip" "$(basename "$wave_staged")" \
			-x '*/node_modules/*' -x '*/.git/*' -x '*/node_modules/**' -x '*/.git/**'
	)
elif command -v python3 >/dev/null 2>&1; then
	python3 - "$wave_staged" "$wave_zip" <<'PY'
import os
import sys
import zipfile

source_dir, output_zip = sys.argv[1], sys.argv[2]
root_name = os.path.basename(source_dir.rstrip(os.sep))
skip_dirs = {"node_modules", ".git"}

with zipfile.ZipFile(output_zip, "w", zipfile.ZIP_DEFLATED) as archive:
    for current_root, dirnames, files in os.walk(source_dir):
        dirnames[:] = [name for name in dirnames if name not in skip_dirs]
        for filename in files:
            full_path = os.path.join(current_root, filename)
            rel_path = os.path.relpath(full_path, source_dir)
            archive.write(full_path, os.path.join(root_name, rel_path))
PY
else
	echo "Missing zip tool. Install zip or ensure python3 is available."
	exit 1
fi

echo "Created: $wave_zip"

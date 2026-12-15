#!/usr/bin/env sh
set -eu

destination=${1:?Usage: sh scripts/deploy.sh /path/to/served/site}
repository_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)

cd "$repository_root"
npm run build
mkdir -p "$destination"
cp -R dist/. "$destination/"

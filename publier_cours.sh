#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$(realpath "$0")")"

python3 scripts/dev_publish_symlinks.py \
    --src "/home/pierre/workspace/enseignement-lycee" \
    --dst "/var/www/pierreandrieu/media/documents" \
    --mode copy --prune

echo "Publication des cours terminée."
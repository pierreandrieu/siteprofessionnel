#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$(realpath "$0")")"

COMPOSE=(
    docker compose
    -f docker-compose.prod.yml
    --env-file .env.prod
)

# Vérification de la branche et de la propreté du dépôt
if [[ "$(git branch --show-current)" != "master" ]]; then
    echo "Erreur : le dépôt doit être sur master."
    exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
    echo "Erreur : le dépôt contient des modifications locales."
    git status --short
    exit 1
fi

# Récupération du code depuis GitHub
echo "Mise à jour du dépôt..."
git pull --ff-only origin master

# Construction des images
echo "Construction des images Docker..."
"${COMPOSE[@]}" build web worker

# Redéploiement des services applicatifs
echo "Redéploiement..."
"${COMPOSE[@]}" up -d \
    --no-deps \
    --no-build \
    --wait \
    --wait-timeout 120 \
    web worker

# Vérifications finales
"${COMPOSE[@]}" ps

curl -fsS --max-time 10 https://pierreandrieu.fr/healthz

"${COMPOSE[@]}" logs --tail=20 web worker

echo
echo "Déploiement terminé."
git log -1 --oneline
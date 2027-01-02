#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: scripts/launch-orbstack-demo.sh [--reset-db] [--from-tar <path>]

Builds accustandard-portfolio-app:latest inside OrbStack (or loads a saved
image archive), stages the Compose file under
~/docker/portfolio/accustandard, and starts the two-container portfolio demo.

  --reset-db         Remove the disposable demo database volume before launch.
  --from-tar <path>  Load accustandard-portfolio-app:latest from a Docker archive
                     instead of building it from deploy/demo/Dockerfile.
EOF
}

RESET_DB=0
TAR_PATH=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --reset-db)
      RESET_DB=1
      shift
      ;;
    --from-tar)
      if [ "$#" -lt 2 ]; then
        printf '%s\n' 'Error: --from-tar requires an archive path.' >&2
        usage >&2
        exit 2
      fi
      TAR_PATH="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      printf 'Error: unknown option %s\n' "$1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "${SCRIPT_DIR}")"
DEPLOY_DIR="${HOME}/docker/portfolio/accustandard"
SECRETS_DIR="${DEPLOY_DIR}/secrets"
SECRET_FILE="${SECRETS_DIR}/postgres_password.txt"
COMPOSE_FILE="${DEPLOY_DIR}/compose.yaml"
APP_IMAGE="accustandard-portfolio-app:latest"
POSTGRES_IMAGE="docker.io/library/postgres:19-alpine"
COMPOSE_PROJECT="accustandard-portfolio"

if ! command -v orb >/dev/null 2>&1; then
  printf '%s\n' 'Error: OrbStack CLI (orb) is not installed or not in PATH.' >&2
  exit 1
fi

if ! orb status >/dev/null 2>&1; then
  printf '%s\n' 'Starting OrbStack...'
  orb start
fi

if ! docker network inspect cloudflared-network >/dev/null 2>&1; then
  printf '%s\n' 'Creating external network cloudflared-network...'
  docker network create cloudflared-network
fi

for retired in accustandard-portfolio_frontend accustandard-portfolio_api; do
  if docker container inspect "$retired" >/dev/null 2>&1; then
    printf 'Removing retired container %s...\n' "$retired"
    docker rm -f "$retired" >/dev/null
  fi
done

mkdir -p "${SECRETS_DIR}"
chmod 700 "${SECRETS_DIR}"
if [ ! -s "${SECRET_FILE}" ]; then
  secret_value="$(openssl rand -hex 32)"
  printf '%s' "${secret_value}" > "${SECRET_FILE}"
fi
chmod 600 "${SECRET_FILE}"

cp "${REPO_DIR}/deploy/demo/compose.yaml" "${COMPOSE_FILE}"

printf 'Pulling %s...\n' "${POSTGRES_IMAGE}"
docker pull "${POSTGRES_IMAGE}"

if [ -n "${TAR_PATH}" ]; then
  if [ ! -f "${TAR_PATH}" ]; then
    printf 'Error: archive not found: %s\n' "${TAR_PATH}" >&2
    exit 1
  fi
  printf 'Loading %s from %s...\n' "${APP_IMAGE}" "${TAR_PATH}"
  docker load --input "${TAR_PATH}"
else
  ARCH="$(uname -m)"
  case "${ARCH}" in
    x86_64|amd64) ARCH="amd64" ;;
    arm64|aarch64) ARCH="arm64" ;;
    *) printf 'Error: unsupported architecture %s\n' "${ARCH}" >&2; exit 1 ;;
  esac
  printf 'Building %s for linux/%s...\n' "${APP_IMAGE}" "${ARCH}"
  (
    cd "${REPO_DIR}"
    docker build --pull --provenance=false \
      --platform "linux/${ARCH}" \
      -t "${APP_IMAGE}" \
      -f deploy/demo/Dockerfile .
  )
fi

docker compose -p "${COMPOSE_PROJECT}" -f "${COMPOSE_FILE}" config --quiet

if [ "${RESET_DB}" -eq 1 ]; then
  printf '%s\n' 'Resetting disposable demo database volume...'
  docker compose -p "${COMPOSE_PROJECT}" -f "${COMPOSE_FILE}" down -v --remove-orphans
fi

printf '%s\n' 'Starting the two-container portfolio demo...'
docker compose -p "${COMPOSE_PROJECT}" -f "${COMPOSE_FILE}" \
  up -d --wait --wait-timeout 90 --pull never --remove-orphans

if ! docker exec accustandard-portfolio_app \
  wget -q -T 5 -O - http://127.0.0.1:8080/healthz >/dev/null; then
  printf '%s\n' 'Error: /healthz probe failed.' >&2
  exit 1
fi
if ! docker exec accustandard-portfolio_app \
  wget -q -T 5 -O - http://127.0.0.1:8080/api/v1/readiness >/dev/null; then
  printf '%s\n' 'Error: /api/v1/readiness probe failed.' >&2
  exit 1
fi

printf '%s\n' 'AccuStandard portfolio demo is running.'
printf '%s\n' 'Local OrbStack URL: https://accustandard-portfolio-app.orb.local'
printf '%s\n' 'Public hostname: https://accustandard.delegateops.business'

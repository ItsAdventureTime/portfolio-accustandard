#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "${SCRIPT_DIR}")"
TEMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/accustandard-demo-contract.XXXXXX")"
trap 'rm -rf -- "${TEMP_DIR}"' EXIT

cp "${REPO_DIR}/deploy/demo/compose.yaml" "${TEMP_DIR}/compose.yaml"
mkdir -p "${TEMP_DIR}/secrets"
printf 'contract-only-secret\n' > "${TEMP_DIR}/secrets/postgres_password.txt"

CONFIG_JSON="${TEMP_DIR}/compose.json"
docker compose -f "${TEMP_DIR}/compose.yaml" config --format json > "${CONFIG_JSON}"

python3 - "${CONFIG_JSON}" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as handle:
    config = json.load(handle)

assert config.get("name") == "accustandard-portfolio", config.get("name")

services = config["services"]
assert set(services) == {"db", "app"}, set(services)

expected_images = {
    "db": "docker.io/library/postgres:19-alpine",
    "app": "accustandard-portfolio-app:latest",
}
expected_containers = {
    "db": "accustandard-portfolio_db",
    "app": "accustandard-portfolio_app",
}
for name, image in expected_images.items():
    service = services[name]
    assert service.get("image") == image, (name, service.get("image"))
    assert service.get("container_name") == expected_containers[name], (name, service.get("container_name"))
    for forbidden in ("ports", "build", "env_file"):
        assert forbidden not in service, (name, forbidden)

db_volumes = services["db"].get("volumes", [])
assert len(db_volumes) == 1, db_volumes
assert db_volumes[0].get("type") == "volume", db_volumes
assert db_volumes[0].get("source") == "postgres_data", db_volumes
assert db_volumes[0].get("target") == "/var/lib/postgresql", db_volumes
assert config["volumes"]["postgres_data"].get("name") == (
    "accustandard-portfolio_postgres_19"
), config["volumes"]

assert set(services["db"]["networks"]) == {"accustandard-internal"}
assert set(services["app"]["networks"]) == {"accustandard-internal", "cloudflared-network"}

cloudflared = services["app"]["networks"]["cloudflared-network"]
aliases = cloudflared.get("aliases", []) if isinstance(cloudflared, dict) else []
assert aliases == ["accustandard-portfolio-app"], aliases
all_aliases = [
    alias
    for service in services.values()
    for network in service.get("networks", {}).values()
    if isinstance(network, dict)
    for alias in network.get("aliases", [])
]
assert all_aliases == ["accustandard-portfolio-app"], all_aliases

assert config["networks"]["accustandard-internal"].get("internal") is True
assert config["networks"]["cloudflared-network"].get("external") is True
assert config["networks"]["cloudflared-network"].get("name") == "cloudflared-network"

assert set(config["secrets"]) == {"postgres_password"}
assert config["secrets"]["postgres_password"]["file"].endswith(
    "/secrets/postgres_password.txt"
)
assert "contract-only-secret" not in json.dumps(config)
for service_name in ("db", "app"):
    environment = services[service_name].get("environment", {})
    assert "POSTGRES_PASSWORD" not in environment, environment
    assert "DATABASE_PASSWORD" not in environment, environment
assert services["db"]["environment"]["POSTGRES_PASSWORD_FILE"] == (
    "/run/secrets/postgres_password"
)
assert services["app"]["environment"]["DATABASE_PASSWORD_FILE"] == (
    "/run/secrets/postgres_password"
)
assert services["app"]["environment"]["APP_ENV"] == "demo"
assert services["app"]["environment"]["DEMO_RESET_AFTER"] == "1h"
assert services["app"]["environment"]["STATIC_DIR"] == "/app/public"
assert services["app"]["environment"]["CORS_ALLOWED_ORIGINS"] == (
    "https://accustandard.delegateops.business"
)
PY

printf '%s\n' 'Demo deployment contract: pass'

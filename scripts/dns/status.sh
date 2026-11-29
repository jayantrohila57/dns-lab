#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

# shellcheck source=scripts/lib/compose-env.sh
source "$ROOT_DIR/scripts/lib/compose-env.sh"

load_compose_env "$ROOT_DIR"
BRIDGE="${1:-${DNS_BRIDGE_NAME:-br-dns-lab}}"
DOMAIN="${2:-${DNS_ROUTING_DOMAIN:-infra.test}}"

compose_env="$ROOT_DIR/infra/compose/.env"
if [[ ! -f "$compose_env" ]]; then
    compose_env="$ROOT_DIR/infra/compose/.env.example"
fi
read_var() { grep -E "^${1}=" "$compose_env" 2>/dev/null | head -1 | cut -d= -f2- || true; }
BIND=$(read_var COREDNS_BIND_ADDRESS)
DNS_PORT=$(read_var COREDNS_PORT)
BIND=${BIND:-127.0.0.1}
DNS_PORT=${DNS_PORT:-1053}

echo "=== Network ==="
ip -brief addr show "$BRIDGE"

echo
echo "=== DNS Registration ==="
resolvectl status "$BRIDGE"

echo
echo "=== Registration Timer ==="
if systemctl cat dns-lab-register.timer &>/dev/null; then
    systemctl is-enabled dns-lab-register.timer
    systemctl is-active dns-lab-register.timer
else
    echo "dns-lab-register.timer is not installed"
fi

echo
echo "=== DNS Resolution ==="
resolvectl query "$DOMAIN"

echo
echo "=== Health (liveness) ==="
if command -v curl >/dev/null 2>&1; then
    curl -fsS "http://${BIND}:8080/health" && echo
else
    echo "curl not available; skip HTTP health probe"
fi

echo
echo "=== Readiness ==="
if command -v curl >/dev/null 2>&1; then
    curl -fsS "http://${BIND}:8181/ready" && echo
else
    echo "curl not available; skip HTTP ready probe"
fi

if command -v dig >/dev/null 2>&1; then
    echo
    echo "=== DNS readiness (dig) ==="
    dig @"$BIND" -p "$DNS_PORT" app.infra.test +time=2 +tries=1 +short
fi
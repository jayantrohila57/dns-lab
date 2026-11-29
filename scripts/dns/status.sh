#!/usr/bin/env bash

set -uo pipefail

EXIT_CODE=0

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

# shellcheck source=scripts/lib/compose-env.sh
source "$ROOT_DIR/scripts/lib/compose-env.sh"

load_compose_env "$ROOT_DIR" || exit 1

BRIDGE="${1:-${DNS_BRIDGE_NAME:-br-dns-lab}}"
DOMAIN="${2:-${DNS_ROUTING_DOMAIN:-infra.test}}"

compose_env="$ROOT_DIR/infra/compose/.env"

if [[ ! -f "$compose_env" ]]; then
    compose_env="$ROOT_DIR/infra/compose/.env.example"
fi

read_var() {
    grep -E "^${1}=" "$compose_env" 2>/dev/null |
        head -1 |
        cut -d= -f2- || true
}

BIND=$(read_var COREDNS_BIND_ADDRESS)
DNS_PORT=$(read_var COREDNS_PORT)

BIND=${BIND:-127.0.0.1}
DNS_PORT=${DNS_PORT:-1053}

echo "=== Network ==="
ip -brief addr show "$BRIDGE" || EXIT_CODE=1

echo
echo "=== DNS Registration ==="
resolvectl status "$BRIDGE" || EXIT_CODE=1

echo
echo "=== Registration Timer ==="

if systemctl cat dns-lab-register.timer &>/dev/null; then
    systemctl is-enabled dns-lab-register.timer || EXIT_CODE=1
    systemctl is-active dns-lab-register.timer || EXIT_CODE=1
else
    echo "dns-lab-register.timer is not installed"
    EXIT_CODE=1
fi

echo
echo "=== DNS Resolution ==="
timeout 10s resolvectl query "$DOMAIN" || EXIT_CODE=1

echo
echo "=== Health (liveness) ==="

if command -v curl >/dev/null 2>&1; then
    curl -fsS --max-time 5 \
        "http://${BIND}:8080/health" || EXIT_CODE=1
    echo
else
    echo "curl not available; skipping health probe"
    EXIT_CODE=1
fi

echo
echo "=== Readiness ==="

if command -v curl >/dev/null 2>&1; then
    curl -fsS --max-time 5 \
        "http://${BIND}:8181/ready" || EXIT_CODE=1
    echo
else
    echo "curl not available; skipping readiness probe"
    EXIT_CODE=1
fi

echo
echo "=== DNS Readiness (dig) ==="

if command -v dig >/dev/null 2>&1; then
    if RESPONSE=$(dig @"$BIND" -p "$DNS_PORT" \
        app.infra.test +time=2 +tries=1 +short) &&
        [[ -n "$RESPONSE" ]]; then
        echo "$RESPONSE"
    else
        echo "DNS query failed"
        EXIT_CODE=1
    fi
else
    echo "dig not available; skipping DNS probe"
    EXIT_CODE=1
fi

echo
echo "=== Overall Status ==="

if [[ "$EXIT_CODE" -eq 0 ]]; then
    echo "HEALTHY"
else
    echo "UNHEALTHY"
fi

exit "$EXIT_CODE"
#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

# shellcheck source=scripts/lib/compose-env.sh
source "$ROOT_DIR/scripts/lib/compose-env.sh"

load_compose_env "$ROOT_DIR"
BRIDGE="${1:-${DNS_BRIDGE_NAME:-br-dns-lab}}"
DOMAIN="${2:-${DNS_ROUTING_DOMAIN:-infra.test}}"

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
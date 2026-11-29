#!/usr/bin/env bash

set -euo pipefail

BRIDGE="${1:?Bridge name required}"
DNS_IP="${2:?DNS IP required}"
DOMAIN="${3:?Routing domain required}"

if ! ip link show "$BRIDGE" >/dev/null 2>&1; then
    echo "Bridge '$BRIDGE' is not available." >&2
    exit 1
fi

resolvectl default-route "$BRIDGE" no
resolvectl domain "$BRIDGE" "~$DOMAIN"
resolvectl dns "$BRIDGE" "$DNS_IP"

echo "Split DNS registered successfully."
#!/usr/bin/env bash

set -euo pipefail

BRIDGE="${1:-br-dns-lab}"
DOMAIN="${2:-infra.test}"

echo "=== Network ==="
ip -brief addr show "$BRIDGE"

echo
echo "=== DNS Registration ==="
resolvectl status "$BRIDGE"

echo
echo "=== Registration Timer ==="
systemctl is-enabled dns-lab-register.timer
systemctl is-active dns-lab-register.timer

echo
echo "=== DNS Resolution ==="
resolvectl query "$DOMAIN"
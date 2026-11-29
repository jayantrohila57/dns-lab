#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INSTALL_DIR="/usr/local/libexec/dns-lab"
SYSTEMD_DIR="/etc/systemd/system"
CONFIG_DIR="/etc/dns-lab"

# shellcheck source=scripts/lib/compose-env.sh
source "$ROOT_DIR/scripts/lib/compose-env.sh"

load_compose_env "$ROOT_DIR"
BRIDGE="${1:-${DNS_BRIDGE_NAME:-br-dns-lab}}"

echo "Stopping DNS registration timer..."

if systemctl cat dns-lab-register.timer &>/dev/null; then
    sudo systemctl disable --now dns-lab-register.timer || true
fi
if systemctl cat dns-lab-register.service &>/dev/null; then
    sudo systemctl stop dns-lab-register.service 2>/dev/null || true
    sudo systemctl reset-failed dns-lab-register.service 2>/dev/null || true
fi

echo "Removing DNS registration..."

if [[ -x "$INSTALL_DIR/unregister.sh" ]]; then
    sudo "$INSTALL_DIR/unregister.sh" "$BRIDGE" || true
elif [[ -x "$ROOT_DIR/scripts/dns/unregister.sh" ]]; then
    sudo "$ROOT_DIR/scripts/dns/unregister.sh" "$BRIDGE" || true
else
    echo "Unregister script not found; skipping resolver revert."
fi

echo "Removing systemd units..."

sudo rm -f \
    "$SYSTEMD_DIR/dns-lab-register.service" \
    "$SYSTEMD_DIR/dns-lab-register.timer"

echo "Removing installed scripts..."

sudo rm -f \
    "$INSTALL_DIR/register.sh" \
    "$INSTALL_DIR/unregister.sh"
sudo rmdir "$INSTALL_DIR" 2>/dev/null || true

sudo rm -f "$CONFIG_DIR/environment"
sudo rmdir "$CONFIG_DIR" 2>/dev/null || true

sudo systemctl daemon-reload

echo "DNS Lab integration uninstalled successfully."
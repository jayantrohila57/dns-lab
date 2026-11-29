#!/usr/bin/env bash

set -euo pipefail

INSTALL_DIR="/usr/local/libexec/dns-lab"
SYSTEMD_DIR="/etc/systemd/system"
CONFIG_DIR="/etc/dns-lab"
ENV_FILE="$CONFIG_DIR/environment"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
# shellcheck source=scripts/lib/compose-env.sh
source "$ROOT_DIR/scripts/lib/compose-env.sh"

if [[ ! -f "$ENV_FILE" ]]; then
    echo "No installed configuration at $ENV_FILE" >&2
    exit 1
fi

load_installed_env "$ENV_FILE"
require_compose_network_env
BRIDGE="${1:-$DNS_BRIDGE_NAME}"

echo "Stopping DNS registration timer..."

if systemctl cat dns-lab-register.timer &>/dev/null; then
    sudo systemctl disable --now dns-lab-register.timer
fi
if systemctl cat dns-lab-register.service &>/dev/null; then
    sudo systemctl stop dns-lab-register.service
    if systemctl is-failed dns-lab-register.service &>/dev/null; then
        sudo systemctl reset-failed dns-lab-register.service
    fi
fi

echo "Removing DNS registration..."

if [[ ! -x "$INSTALL_DIR/unregister.sh" ]]; then
    echo "Installed unregister script not found at $INSTALL_DIR/unregister.sh" >&2
    exit 1
fi
sudo "$INSTALL_DIR/unregister.sh" "$BRIDGE"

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
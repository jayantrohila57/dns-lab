#!/usr/bin/env bash

set -euo pipefail

BRIDGE="${1:-br-dns-lab}"
INSTALL_DIR="/usr/local/libexec/dns-lab"
SYSTEMD_DIR="/etc/systemd/system"

echo "Stopping DNS registration timer..."

sudo systemctl disable --now dns-lab-register.timer
sudo systemctl stop dns-lab-register.service

echo "Removing DNS registration..."

sudo "$INSTALL_DIR/unregister.sh" "$BRIDGE"

echo "Removing systemd units..."

sudo rm -f \
    "$SYSTEMD_DIR/dns-lab-register.service" \
    "$SYSTEMD_DIR/dns-lab-register.timer"

echo "Removing installed scripts..."

sudo rm -f \
    "$INSTALL_DIR/register.sh" \
    "$INSTALL_DIR/unregister.sh"

sudo systemctl daemon-reload

echo "DNS Lab integration uninstalled successfully."
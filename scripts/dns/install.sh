#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INSTALL_DIR="/usr/local/libexec/dns-lab"
SYSTEMD_DIR="/etc/systemd/system"

echo "Installing DNS Lab scripts..."

for script in register unregister; do
    sudo install -D -o root -g root -m 755 \
        "$ROOT_DIR/scripts/dns/$script.sh" \
        "$INSTALL_DIR/$script.sh"
done

echo "Validating systemd units..."

systemd-analyze verify \
    "$ROOT_DIR/infra/systemd/dns-lab-register.service" \
    "$ROOT_DIR/infra/systemd/dns-lab-register.timer"

echo "Installing systemd units..."

for unit in service timer; do
    sudo install -o root -g root -m 644 \
        "$ROOT_DIR/infra/systemd/dns-lab-register.$unit" \
        "$SYSTEMD_DIR/dns-lab-register.$unit"
done

sudo systemctl daemon-reload
sudo systemctl enable --now dns-lab-register.timer
sudo systemctl start dns-lab-register.service

echo "DNS Lab integration installed successfully."
#!/usr/bin/env bash

set -euo pipefail

BRIDGE="${1:?Bridge name required}"

if ip link show "$BRIDGE" >/dev/null 2>&1; then
    resolvectl revert "$BRIDGE"
    echo "Split DNS unregistered successfully."
else
    echo "Bridge unavailable. No registration to remove."
fi
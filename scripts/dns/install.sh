#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
INSTALL_DIR="/usr/local/libexec/dns-lab"
SYSTEMD_DIR="/etc/systemd/system"
CONFIG_DIR="/etc/dns-lab"
SYSTEMD_SRC="$ROOT_DIR/infra/systemd"
BACKUP_DIR=""

PREVIOUS_INSTALLED=false
HAD_SERVICE=false
HAD_TIMER=false
HAD_ENVIRONMENT=false
HAD_REGISTER=false
HAD_UNREGISTER=false

SAVED_TIMER_ENABLED=disabled
SAVED_TIMER_ACTIVE=inactive
SAVED_RESOLVER_REGISTERED=false
SAVED_RESOLVER_BRIDGE=""

STEP_REGISTER_SCRIPT=false
STEP_UNREGISTER_SCRIPT=false
STEP_ENV=false
STEP_UNIT_SERVICE=false
STEP_UNIT_TIMER=false
STEP_TIMER=false
STEP_SERVICE=false

# shellcheck source=scripts/lib/compose-env.sh
source "$ROOT_DIR/scripts/lib/compose-env.sh"

load_compose_env "$ROOT_DIR"
validate_compose_network_env || exit 1

render_template() {
    local src=$1 dst=$2
    sed \
        -e "s/@DNS_BRIDGE_NAME@/${DNS_BRIDGE_NAME}/g" \
        -e "s/@COREDNS_NETWORK_IP@/${COREDNS_NETWORK_IP}/g" \
        -e "s/@DNS_ROUTING_DOMAIN@/${DNS_ROUTING_DOMAIN}/g" \
        "$src" >"$dst"
}

backup_existing() {
    local path=$1 name=$2 had_var=$3
    if sudo test -e "$path"; then
        PREVIOUS_INSTALLED=true
        printf -v "$had_var" true
        sudo cp -a "$path" "$BACKUP_DIR/$name"
    fi
}

capture_timer_state() {
    if ! systemctl cat dns-lab-register.timer &>/dev/null; then
        SAVED_TIMER_ENABLED=disabled
        SAVED_TIMER_ACTIVE=inactive
        return 0
    fi

    SAVED_TIMER_ENABLED=$(systemctl is-enabled dns-lab-register.timer 2>/dev/null || echo disabled)
    SAVED_TIMER_ACTIVE=$(systemctl is-active dns-lab-register.timer 2>/dev/null || echo inactive)
}

resolver_is_configured() {
    local bridge=$1
    resolvectl status "$bridge" 2>/dev/null | grep -qE '(DNS Server|Current DNS Server|Domains:)'
}

capture_resolver_state() {
    local scratch prev_bridge prev_ip prev_domain

    SAVED_RESOLVER_REGISTERED=false
    SAVED_RESOLVER_BRIDGE=""

    if ! sudo test -r "$CONFIG_DIR/environment"; then
        return 0
    fi

    scratch=$(mktemp)
    if ! sudo cp "$CONFIG_DIR/environment" "$scratch"; then
        rm -f "$scratch"
        return 0
    fi

    prev_bridge=${DNS_BRIDGE_NAME-}
    prev_ip=${COREDNS_NETWORK_IP-}
    prev_domain=${DNS_ROUTING_DOMAIN-}

    unset DNS_BRIDGE_NAME COREDNS_NETWORK_IP DNS_ROUTING_DOMAIN
    if parse_env_file "$scratch" && validate_compose_network_env; then
        if ip link show "$DNS_BRIDGE_NAME" &>/dev/null && resolver_is_configured "$DNS_BRIDGE_NAME"; then
            SAVED_RESOLVER_REGISTERED=true
            SAVED_RESOLVER_BRIDGE=$DNS_BRIDGE_NAME
        fi
    fi
    rm -f "$scratch"

    export DNS_BRIDGE_NAME="${prev_bridge}"
    export COREDNS_NETWORK_IP="${prev_ip}"
    export DNS_ROUTING_DOMAIN="${prev_domain}"
}

restore_timer_state() {
    if ! systemctl cat dns-lab-register.timer &>/dev/null; then
        return 0
    fi

    case "$SAVED_TIMER_ENABLED" in
        enabled | static)
            sudo systemctl enable dns-lab-register.timer
            if [[ "$SAVED_TIMER_ACTIVE" == active ]]; then
                sudo systemctl start dns-lab-register.timer || true
            else
                sudo systemctl stop dns-lab-register.timer || true
            fi
            ;;
        masked)
            sudo systemctl unmask dns-lab-register.timer || true
            sudo systemctl mask dns-lab-register.timer || true
            ;;
        disabled | disabled-static | generated)
            sudo systemctl disable dns-lab-register.timer || true
            sudo systemctl stop dns-lab-register.timer || true
            ;;
        *)
            sudo systemctl disable dns-lab-register.timer || true
            sudo systemctl stop dns-lab-register.timer || true
            ;;
    esac
}

apply_resolver_registration() {
    local env_file=$1
    unset DNS_BRIDGE_NAME COREDNS_NETWORK_IP DNS_ROUTING_DOMAIN
    parse_env_file "$env_file"
    validate_compose_network_env
    if ip link show "$DNS_BRIDGE_NAME" &>/dev/null && [[ -x "$INSTALL_DIR/register.sh" ]]; then
        sudo "$INSTALL_DIR/register.sh" "$DNS_BRIDGE_NAME" "$COREDNS_NETWORK_IP" "$DNS_ROUTING_DOMAIN"
    fi
}

restore_resolver_state() {
    local bridge="${SAVED_RESOLVER_BRIDGE:-$DNS_BRIDGE_NAME}"

    if [[ "$PREVIOUS_INSTALLED" == true ]]; then
        if [[ "$SAVED_RESOLVER_REGISTERED" == true && -f "$BACKUP_DIR/environment" ]]; then
            apply_resolver_registration "$BACKUP_DIR/environment" || true
        elif [[ "$SAVED_RESOLVER_REGISTERED" != true ]] && { [[ "$STEP_SERVICE" == true ]] || [[ "$STEP_TIMER" == true ]]; }; then
            if [[ -n "$bridge" ]] && [[ -x "$INSTALL_DIR/unregister.sh" ]] && ip link show "$bridge" &>/dev/null; then
                sudo "$INSTALL_DIR/unregister.sh" "$bridge" || true
            fi
        fi
        return 0
    fi

    if { [[ "$STEP_SERVICE" == true ]] || [[ "$STEP_TIMER" == true ]]; } && [[ -x "$INSTALL_DIR/unregister.sh" ]]; then
        if ip link show "$DNS_BRIDGE_NAME" &>/dev/null; then
            sudo "$INSTALL_DIR/unregister.sh" "$DNS_BRIDGE_NAME" || true
        fi
    fi
}

remove_created_paths() {
    if [[ "$HAD_ENVIRONMENT" != true ]] && [[ "$STEP_ENV" == true ]]; then
        sudo rm -f "$CONFIG_DIR/environment"
        sudo rmdir "$CONFIG_DIR" 2>/dev/null || true
    fi
    if [[ "$HAD_REGISTER" != true ]] && [[ "$STEP_REGISTER_SCRIPT" == true ]]; then
        sudo rm -f "$INSTALL_DIR/register.sh"
    fi
    if [[ "$HAD_UNREGISTER" != true ]] && [[ "$STEP_UNREGISTER_SCRIPT" == true ]]; then
        sudo rm -f "$INSTALL_DIR/unregister.sh"
    fi
    if [[ ! -f "$INSTALL_DIR/register.sh" && ! -f "$INSTALL_DIR/unregister.sh" ]]; then
        sudo rmdir "$INSTALL_DIR" 2>/dev/null || true
    fi
    if [[ "$HAD_SERVICE" != true ]] && [[ "$STEP_UNIT_SERVICE" == true ]]; then
        sudo rm -f "$SYSTEMD_DIR/dns-lab-register.service"
    fi
    if [[ "$HAD_TIMER" != true ]] && [[ "$STEP_UNIT_TIMER" == true ]]; then
        sudo rm -f "$SYSTEMD_DIR/dns-lab-register.timer"
    fi
}

restore_previous_installation() {
    echo "Restoring previous installation..." >&2

    declare -A restore_map=(
        [dns-lab-register.service]="$SYSTEMD_DIR/dns-lab-register.service"
        [dns-lab-register.timer]="$SYSTEMD_DIR/dns-lab-register.timer"
        [environment]="$CONFIG_DIR/environment"
        [register.sh]="$INSTALL_DIR/register.sh"
        [unregister.sh]="$INSTALL_DIR/unregister.sh"
    )

    local name dest
    for name in "${!restore_map[@]}"; do
        dest="${restore_map[$name]}"
        if [[ -f "$BACKUP_DIR/$name" ]]; then
            sudo cp -a "$BACKUP_DIR/$name" "$dest"
        fi
    done

    remove_created_paths

    sudo systemctl daemon-reload
    restore_timer_state
    restore_resolver_state
}

remove_partial_installation() {
    echo "Removing partial installation..." >&2

    if [[ "$STEP_TIMER" == true ]]; then
        sudo systemctl disable --now dns-lab-register.timer || true
    fi

    if [[ "$STEP_UNIT_SERVICE" == true ]] || [[ "$STEP_UNIT_TIMER" == true ]]; then
        [[ "$STEP_UNIT_SERVICE" == true ]] && sudo rm -f "$SYSTEMD_DIR/dns-lab-register.service"
        [[ "$STEP_UNIT_TIMER" == true ]] && sudo rm -f "$SYSTEMD_DIR/dns-lab-register.timer"
    fi

    remove_created_paths

    sudo systemctl daemon-reload
    restore_resolver_state
}

rollback() {
    local exit_code=$?
    [[ "$exit_code" -eq 0 ]] && return 0

    echo "Install failed; rolling back..." >&2

    if [[ "$PREVIOUS_INSTALLED" == true ]]; then
        restore_previous_installation
    else
        remove_partial_installation
    fi

    exit "$exit_code"
}

trap rollback ERR

TMP_DIR="$(mktemp -d)"
BACKUP_DIR="$TMP_DIR/backup"
mkdir -p "$BACKUP_DIR"
cleanup_tmp() { rm -rf "$TMP_DIR"; }
trap cleanup_tmp EXIT

capture_timer_state
capture_resolver_state

echo "Backing up any existing installation..."
backup_existing "$SYSTEMD_DIR/dns-lab-register.service" dns-lab-register.service HAD_SERVICE
backup_existing "$SYSTEMD_DIR/dns-lab-register.timer" dns-lab-register.timer HAD_TIMER
backup_existing "$CONFIG_DIR/environment" environment HAD_ENVIRONMENT
backup_existing "$INSTALL_DIR/register.sh" register.sh HAD_REGISTER
backup_existing "$INSTALL_DIR/unregister.sh" unregister.sh HAD_UNREGISTER

echo "Installing DNS Lab scripts..."

sudo install -D -o root -g root -m 755 \
    "$ROOT_DIR/scripts/dns/register.sh" \
    "$INSTALL_DIR/register.sh"
STEP_REGISTER_SCRIPT=true

sudo install -D -o root -g root -m 755 \
    "$ROOT_DIR/scripts/dns/unregister.sh" \
    "$INSTALL_DIR/unregister.sh"
STEP_UNREGISTER_SCRIPT=true

echo "Writing host environment from infra/compose/.env..."
sudo install -d -o root -g root -m 755 "$CONFIG_DIR"
sudo tee "$CONFIG_DIR/environment" >/dev/null <<EOF
# Generated by dns-lab install.sh — re-run install after changing infra/compose/.env
DNS_BRIDGE_NAME=${DNS_BRIDGE_NAME}
COREDNS_NETWORK_IP=${COREDNS_NETWORK_IP}
DNS_ROUTING_DOMAIN=${DNS_ROUTING_DOMAIN}
EOF
sudo chmod 644 "$CONFIG_DIR/environment"
STEP_ENV=true

echo "Validating systemd units..."

render_template "$SYSTEMD_SRC/dns-lab-register.service" "$TMP_DIR/dns-lab-register.service"
cp "$SYSTEMD_SRC/dns-lab-register.timer" "$TMP_DIR/dns-lab-register.timer"

systemd-analyze verify \
    "$TMP_DIR/dns-lab-register.service" \
    "$TMP_DIR/dns-lab-register.timer"

echo "Installing systemd units..."

sudo install -o root -g root -m 644 \
    "$TMP_DIR/dns-lab-register.service" \
    "$SYSTEMD_DIR/dns-lab-register.service"
STEP_UNIT_SERVICE=true

sudo install -o root -g root -m 644 \
    "$TMP_DIR/dns-lab-register.timer" \
    "$SYSTEMD_DIR/dns-lab-register.timer"
STEP_UNIT_TIMER=true

sudo systemctl daemon-reload
sudo systemctl enable --now dns-lab-register.timer
STEP_TIMER=true
sudo systemctl start dns-lab-register.service
STEP_SERVICE=true

trap - ERR
echo "DNS Lab integration installed successfully."
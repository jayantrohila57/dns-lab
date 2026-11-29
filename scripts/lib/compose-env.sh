#!/usr/bin/env bash

# shellcheck shell=bash

load_compose_env() {
    local root="${1:?repository root required}"
    local env_file="$root/infra/compose/.env"
    local example="$root/infra/compose/.env.example"

    if [[ -f "$env_file" ]]; then
        set -a
        # shellcheck source=/dev/null
        source "$env_file"
        set +a
    elif [[ -f "$example" ]]; then
        set -a
        # shellcheck source=/dev/null
        source "$example"
        set +a
    fi
}

require_compose_network_env() {
    : "${DNS_BRIDGE_NAME:?DNS_BRIDGE_NAME is required (set in infra/compose/.env)}"
    : "${COREDNS_NETWORK_IP:?COREDNS_NETWORK_IP is required (set in infra/compose/.env)}"
    : "${DNS_ROUTING_DOMAIN:?DNS_ROUTING_DOMAIN is required (set in infra/compose/.env)}"
}
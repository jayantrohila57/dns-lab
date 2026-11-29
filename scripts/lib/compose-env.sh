#!/usr/bin/env bash

# shellcheck shell=bash

parse_env_file() {
    local file="${1:?env file path required}"

    [[ -f "$file" ]] || return 1

    while IFS= read -r line || [[ -n "$line" ]]; do
        [[ "$line" =~ ^[[:space:]]*# ]] && continue
        [[ "$line" =~ ^[[:space:]]*$ ]] && continue
        [[ "$line" =~ ^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]] || continue

        local key="${BASH_REMATCH[1]}"
        local value="${BASH_REMATCH[2]}"
        value="${value#"${value%%[![:space:]]*}"}"
        value="${value%"${value##*[![:space:]]}"}"

        if [[ "$value" == \"*\" && "$value" == *\" ]]; then
            value="${value:1:${#value}-2}"
        elif [[ "$value" == \'*\' && "$value" == *\' ]]; then
            value="${value:1:${#value}-2}"
        fi

        export "${key}=${value}"
    done <"$file"
}

load_compose_env() {
    local root="${1:?repository root required}"
    local env_file="$root/infra/compose/.env"
    local example="$root/infra/compose/.env.example"

    if [[ -f "$env_file" ]]; then
        parse_env_file "$env_file"
    elif [[ -f "$example" ]]; then
        parse_env_file "$example"
    else
        return 1
    fi
}

load_installed_env() {
    local config_file="${1:-/etc/dns-lab/environment}"
    parse_env_file "$config_file"
}

require_compose_network_env() {
    : "${DNS_BRIDGE_NAME:?DNS_BRIDGE_NAME is required}"
    : "${COREDNS_NETWORK_IP:?COREDNS_NETWORK_IP is required}"
    : "${DNS_ROUTING_DOMAIN:?DNS_ROUTING_DOMAIN is required}"
}
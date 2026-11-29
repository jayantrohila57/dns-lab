#!/usr/bin/env bash

# shellcheck shell=bash

DNS_LAB_ENV_KEYS=(
    DNS_BRIDGE_NAME
    COREDNS_NETWORK_IP
    DNS_ROUTING_DOMAIN
)

env_key_allowed() {
    local key=$1 k
    for k in "${DNS_LAB_ENV_KEYS[@]}"; do
        [[ "$key" == "$k" ]] && return 0
    done
    return 1
}

parse_env_file() {
    local file="${1:?env file path required}"

    [[ -f "$file" ]] || return 1

    while IFS= read -r line || [[ -n "$line" ]]; do
        [[ "$line" =~ ^[[:space:]]*# ]] && continue
        [[ "$line" =~ ^[[:space:]]*$ ]] && continue
        [[ "$line" =~ ^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]] || continue

        local key="${BASH_REMATCH[1]}"
        env_key_allowed "$key" || continue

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

validate_ipv4() {
    local ip=$1
    [[ "$ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] || return 1
    local o1 o2 o3 o4
    IFS=. read -r o1 o2 o3 o4 <<<"$ip"
    for o in "$o1" "$o2" "$o3" "$o4"; do
        [[ "$o" =~ ^[0-9]+$ ]] || return 1
        (( o >= 0 && o <= 255 )) || return 1
    done
}

validate_compose_network_env() {
    require_compose_network_env

    [[ "$DNS_BRIDGE_NAME" =~ ^[a-zA-Z0-9._-]{1,64}$ ]] || {
        echo "Invalid DNS_BRIDGE_NAME: $DNS_BRIDGE_NAME" >&2
        return 1
    }

    validate_ipv4 "$COREDNS_NETWORK_IP" || {
        echo "Invalid COREDNS_NETWORK_IP: $COREDNS_NETWORK_IP" >&2
        return 1
    }

    [[ "$DNS_ROUTING_DOMAIN" =~ ^[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$ ]] || {
        echo "Invalid DNS_ROUTING_DOMAIN: $DNS_ROUTING_DOMAIN" >&2
        return 1
    }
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
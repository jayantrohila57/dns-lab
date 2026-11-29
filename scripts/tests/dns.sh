#!/usr/bin/env bash

set -uo pipefail

DNS_HOST="${DNS_HOST:-127.0.0.1}"
DNS_PORT="${DNS_PORT:-1053}"

PASSED=0
FAILED=0

assert_dns() {
    local name="$1"
    local type="$2"
    local expected="$3"
    local response

    if response=$(dig @"$DNS_HOST" -p "$DNS_PORT" \
        "$name" "$type" +short +time=2 +tries=1) &&
        grep -Fxq -- "$expected" <<< "$response"; then
        echo "[PASS] $type $name"
        ((PASSED+=1))
    else
        echo "[FAIL] $type $name"
        echo "       Expected: $expected"
        echo "       Actual: ${response:-empty}"
        ((FAILED+=1))
    fi
}

echo "=== DNS Record Tests ==="

assert_dns app.infra.test A 127.0.0.1
assert_dns app.infra.test AAAA ::1
assert_dns www.infra.test CNAME app.infra.test.
assert_dns infra.test NS ns1.infra.test.
assert_dns infra.test TXT '"environment=development"'
assert_dns infra.test TXT '"project=infra-lab"'
assert_dns 1.0.0.127.in-addr.arpa PTR app.infra.test.
assert_dns regression.infra.test A 127.0.0.1

echo
echo "=== SOA and Transport Tests ==="

if response=$(dig @"$DNS_HOST" -p "$DNS_PORT" \
    infra.test SOA +short +time=2 +tries=1) &&
    grep -Eq '^ns1\.infra\.test\. admin\.infra\.test\. [0-9]+ 3600 600 86400 60$' \
        <<< "$response"; then
    echo "[PASS] SOA infra.test"
    ((PASSED+=1))
else
    echo "[FAIL] SOA infra.test"
    ((FAILED+=1))
fi

for transport in udp tcp; do
    if [[ "$transport" == "tcp" ]]; then
        option="+tcp"
    else
        option="+notcp"
    fi

    if response=$(dig @"$DNS_HOST" -p "$DNS_PORT" \
        app.infra.test A "$option" \
        +short +time=2 +tries=1) &&
        [[ "$response" == "127.0.0.1" ]]; then
        echo "[PASS] $transport transport"
        ((PASSED+=1))
    else
        echo "[FAIL] $transport transport"
        ((FAILED+=1))
    fi
done

echo
echo "=== HTTP Health Tests ==="

assert_http() {
    local name="$1"
    local url="$2"
    local response

    if response=$(curl -fsS --max-time 5 "$url") &&
        [[ "$response" == "OK" ]]; then
        echo "[PASS] $name"
        ((PASSED+=1))
    else
        echo "[FAIL] $name"
        ((FAILED+=1))
    fi
}

assert_http "Liveness" "http://${DNS_HOST}:8080/health"
assert_http "Readiness" "http://${DNS_HOST}:8181/ready"


echo
echo "=== External Forwarding Tests ==="

if response=$(dig @"$DNS_HOST" -p "$DNS_PORT" \
    google.com A +short +time=5 +tries=1) &&
    grep -Eq '^([0-9]{1,3}\.){3}[0-9]{1,3}$' <<< "$response"; then
    echo "[PASS] External DNS forwarding"
    ((PASSED+=1))
else
    echo "[FAIL] External DNS forwarding"
    ((FAILED+=1))
fi

echo
echo "=== System Resolver Tests ==="

if response=$(timeout 10s getent ahostsv4 grafana.infra.test) &&
    grep -Eq '^127\.0\.0\.1[[:space:]]' <<< "$response"; then
    echo "[PASS] System DNS resolution"
    ((PASSED+=1))
else
    echo "[FAIL] System DNS resolution"
    ((FAILED+=1))
fi
echo
echo "=== Test Summary ==="
echo "Passed: $PASSED"
echo "Failed: $FAILED"
echo "Total:  $((PASSED + FAILED))"

if (( FAILED > 0 )); then
    exit 1
fi

exit 0
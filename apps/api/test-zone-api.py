#!/usr/bin/env python3
"""Live, opt-in test: creates, updates and deletes one unique temporary record."""
import json
import urllib.request
import urllib.error
import uuid

BASE = 'http://127.0.0.1:4000'
ZONE = '/api/dns/zones/infra.test'
RECORDS = ZONE + '/records'
NAME = 'api-test-' + uuid.uuid4().hex[:12]
FQDN = NAME + '.infra.test.'


def request(method, path, data=None, revision=None, expected=200):
    headers = {'Content-Type': 'application/json'}
    if revision is not None:
        headers['If-Match'] = '"' + revision + '"'
    body = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(BASE + path, data=body, headers=headers, method=method)
    try:
        res = urllib.request.urlopen(req, timeout=50)
    except urllib.error.HTTPError as err:
        res = err
    with res:
        payload = res.read().decode()
        assert res.code == expected, f'{method} {path}: expected {expected}, got {res.code}: {payload}'
        result = json.loads(payload)
    print(f'PASS {method} {path}: {expected}', flush=True)
    return result


def record(zone):
    return next(r for r in zone['records'] if r['name'] == FQDN and r['type'] == 'A')


def lookup(ip):
    data = request('POST', '/api/dns/lookup', {'name': FQDN, 'type': 'A'})
    assert data['status'] == 'NOERROR' and data['authoritative']
    assert any(r['type'] == 'A' and r['value'] == ip for r in data['answers']), data


def main():
    request('GET', '/health')
    request('GET', '/api/dns/health')
    zones = request('GET', '/api/dns/zones')
    assert {z['name'] for z in zones} >= {'infra.test.', '0.0.127.in-addr.arpa.'}
    request('GET', ZONE)
    before = request('GET', RECORDS)
    assert not any(r['name'] == FQDN for r in before['records'])
    body = {'name': NAME, 'type': 'A', 'ttl': 60, 'value': '127.0.0.42'}
    request('POST', RECORDS, body, expected=428)
    created = request('POST', RECORDS, body, before['revision'], 201)
    assert created['serial'] == (before['serial'] + 1) % (2**32)
    lookup('127.0.0.42')
    request('POST', RECORDS, body, before['revision'], 412)
    request('POST', RECORDS, body, created['revision'], 409)
    body['value'] = '127.0.0.43'
    updated = request('PUT', RECORDS + '/' + record(created)['id'], body, created['revision'])
    assert updated['serial'] == (created['serial'] + 1) % (2**32)
    lookup('127.0.0.43')
    deleted = request('DELETE', RECORDS + '/' + record(updated)['id'], revision=updated['revision'])
    assert deleted['serial'] == (updated['serial'] + 1) % (2**32)
    assert not any(r['name'] == FQDN for r in deleted['records'])
    lookup('127.0.0.1')  # existing wildcard takes effect again
    print('Live CRUD test passed. Temporary record removed.')


if __name__ == '__main__':
    print('Temporary test owner:', FQDN, flush=True)
    try:
        main()
    except Exception:
        print('Test stopped. Inspect this owner and any .api.pending marker before retrying:', FQDN, flush=True)
        raise

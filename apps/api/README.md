# DNS lab — zone API batch

Copy the `cmd/` and `internal/` trees into the existing `apps/api/` (merge directories; replace only `cmd/server/main.go` and `internal/server/server.go`). The existing lookup client, config, response utilities, module files and middleware are required. `test-zone-api.py` is an optional live integration test. No new dependencies.

Run from `apps/api`: `go fmt ./... && go vet ./... && go build ./... && go test ./... -v && go test ./... -race`. Stop the old server gracefully, then `go run ./cmd/server`. In another terminal, run `python3 test-zone-api.py` if you copied the test script. The live script changes only a unique temporary A record, but increments the zone serial and retains backups. On failure it stops without blind retry or cleanup; inspect the printed owner.

## API contract

* GET `/api/dns/zones`: array of summaries (name, serial, revision, record_count).
* GET `/api/dns/zones/{zone}`: summary, with ETag.
* GET `/api/dns/zones/{zone}/records`: summary plus records, with ETag. Each record contains id, name, type, class, ttl, value, editable.
* POST `/api/dns/zones/{zone}/records`: create (201).
* PUT `/api/dns/zones/{zone}/records/{id}`: replace one record (200).
* DELETE `/api/dns/zones/{zone}/records/{id}`: delete one record (200).
* All writes require `If-Match: "<revision>"`, using the latest GET or write response. Writes return the complete updated zone and a new ETag. A stale revision returns 412; missing revision returns 428. IDs are content-derived and change when the record changes. Refetch after a failed write.
* POST/PUT JSON: `{"name":"test-api","type":"A","ttl":60,"value":"127.0.0.42"}`. Names may be zone-relative, `@`, or absolute; use trailing dots on RDATA domain targets; TXT values use DNS master-file quotation syntax. SOA and NS are read-only. Supported editable types: A, AAAA, CNAME, MX, TXT, PTR, SRV, CAA.

## Local-only operating constraints

* Linux (flock). API should remain bound to 127.0.0.1. No authentication or CORS added. Use a trusted local environment, and keep the API as the sole zone-file writer. Advisory locks do not prevent manual editors or non-cooperating programs from racing. Do not run as root.
* The managed registry explicitly matches the two existing Corefile zone blocks. Set `DNS_ZONE_DIR` if running outside `apps/api`. No new zone creation, Corefile editing, DNSSEC, delegation, $INCLUDE or $GENERATE support. Keep the current 5-second CoreDNS file reload interval.
* The directory must be writable by the Go process; zone files must be regular and readable by CoreDNS. Writes normalize zone formatting and expand relative names; comments and directives are not preserved in the active file. Raw pre-change contents are retained in `.api-backups/`. File mode is retained; owner/group/ACLs are not cloned. Review permissions if deploying under a different user.
* A write checks the current authoritative SOA serial, takes a durable backup, leaves a pending marker, publishes a parsed replacement by same-directory rename and waits for authoritative SOA confirmation. Rollback restores records with a newer serial (not the original bytes); it verifies that serial too. Verification checks SOA, not every RR or every downstream cache. A failed verification/rollback or process interruption may leave `.api.pending`; writes then refuse to continue. Inspect the marker and referenced backup, disk contents, and live authoritative SOA before manual recovery; do not blindly remove markers. Read endpoints can inspect disk state after the lock is released. No automatic crash recovery or backup retention policy yet.
* Add these root `.gitignore` entries (do not overwrite existing entries): `infra/coredns/zones/*.api.lock`, `infra/coredns/zones/*.api.pending`, `infra/coredns/zones/.api-backups/`, `infra/coredns/zones/.zone-write-*`. Do not delete lock files while the API is running.
* The original DNS lookup and health routes are unchanged. HTTP write and graceful shutdown deadlines are increased to 45 seconds to allow synchronous reload confirmation and rollback.

## Verification status

Source was gofmt-formatted. This environment has Go 1.23 and cannot fetch the miekg/dns dependency or access your local CoreDNS; the Go build, tests and live CRUD are not yet verified. Mocked unit tests use temporary files and a simulated authoritative SOA, not a running CoreDNS. Run the commands above locally before relying on the feature.

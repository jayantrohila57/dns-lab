# dns-lab

Self-hosted DNS infrastructure laboratory built around [CoreDNS](https://coredns.io/), Docker Compose, and Bash. The goal is a modular, reusable stack you can run on your own hardware without depending on a cloud control plane.

## Status

Modular CoreDNS stack on Docker Compose with optional host split-DNS integration via `systemd-resolved`, a local Go zone API under `apps/api/`, the DNS Manager web UI under `apps/web/`, and `scripts/dns/`.

## Repository layout

| Path | Purpose |
|------|---------|
| `infra/coredns/` | CoreDNS Corefile |
| `infra/coredns/zones/` | Authoritative zone files (`file` plugin) |
| `infra/compose/` | Docker Compose project, networks, and service fragments |
| `infra/data/` | Local runtime state (gitignored except `.gitkeep`) |
| `infra/backup/` | Backup artifacts (gitignored except `.gitkeep`) |
| `scripts/dns/` | Install, register, status, and uninstall helpers |
| `scripts/tests/` | DNS, health, and forwarding validation (`dns.sh`) |
| `scripts/lib/` | Shared shell utilities (as they are added) |
| `apps/api/` | Local HTTP API for authoritative zone record CRUD |
| `apps/web/` | DNS Manager UI (Vite/React); see `apps/web/README.md` |
| `infra/systemd/` | Unit and timer templates for resolver registration |
| `docs/` | Design notes and runbooks |

## Prerequisites

- Docker Engine with Compose v2
- Bash
- `dig` or `drill` for manual checks (optional)
- `systemd-resolved` and `resolvectl` for optional split-DNS registration on Linux

## Configuration

Copy `infra/compose/.env.example` to `infra/compose/.env` and adjust values (bind address, port, bridge name, subnet, CoreDNS IP, routing domain). Host install reads this file for split-DNS settings. Runtime `.env` files, secrets, and backups are not tracked in git.

From `infra/compose/`, bring the stack up with `docker compose up -d` and query via `dig @127.0.0.1 -p 1053 app.infra.test`.

## Host split DNS (optional)

After the stack is running and `br-dns-lab` exists, install host integration (requires sudo):

```bash
sudo ./scripts/dns/install.sh
sudo ./scripts/dns/status.sh
```

CoreDNS exposes HTTP **liveness** (`/health` on port `8080`) and **readiness** (`/ready` on port `8181`) on the compose bind address. `status.sh` reports **HEALTHY** or **UNHEALTHY** after checks; run `./scripts/tests/dns.sh` for record, transport, forwarding, and resolver tests.

To remove registration and systemd units (reads `/etc/dns-lab/environment` when present; exits cleanly if already removed):

```bash
sudo ./scripts/dns/uninstall.sh
```

Manual registration (values must match `infra/compose/.env`; do not `source` the file—pass literals or read keys with `grep`/`cut`):

```bash
sudo ./scripts/dns/register.sh \
  "$(grep '^DNS_BRIDGE_NAME=' infra/compose/.env | cut -d= -f2-)" \
  "$(grep '^COREDNS_NETWORK_IP=' infra/compose/.env | cut -d= -f2-)" \
  "$(grep '^DNS_ROUTING_DOMAIN=' infra/compose/.env | cut -d= -f2-)"
```

The `dns-lab-register.timer` unit re-runs registration every **30 seconds** (`OnCalendar=*-*-* *:*:00/30`).

## Development

- Pin container images with immutable digests in Compose files.
- Validate configs and scripts before deploying.
- Do not point host DNS or network interfaces at the lab without an explicit plan.

See [AGENTS.md](AGENTS.md) for contributor and automation guidelines. Zone API: [apps/api/README.md](apps/api/README.md). Web UI: [apps/web/README.md](apps/web/README.md).

## Versioning

Release version is recorded in [VERSION](VERSION). User-facing changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

See [LICENSE](LICENSE).

## Upstream

- GitHub: [jayantrohila57/dns-lab](https://github.com/jayantrohila57/dns-lab)

## Project completion

**MVP: 100% (4/4)** · **Overall: 71% (5/7)** — milestone-based estimate, 2026-12-28.

The documented lab MVP covers the CoreDNS stack, authoritative zone files, management scripts, and health/DNS checks. Overall scope also includes the Go zone API and React manager as a combined management checkpoint; cross-host deployment verification and production security/operations validation are not confirmed in this review. This is an implementation estimate, not a fresh network test.

Milestones are equally weighted; this is an evidence-based scope snapshot, not a time estimate or certification of untested functionality.

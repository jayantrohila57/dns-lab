# dns-lab

Self-hosted DNS infrastructure laboratory built around [CoreDNS](https://coredns.io/), Docker Compose, and Bash. The goal is a modular, reusable stack you can run on your own hardware without depending on a cloud control plane.

## Status

Modular CoreDNS stack on Docker Compose with optional host split-DNS integration via `systemd-resolved` and `scripts/dns/`.

## Repository layout

| Path | Purpose |
|------|---------|
| `infra/coredns/` | CoreDNS Corefile |
| `infra/coredns/zones/` | Authoritative zone files (`file` plugin) |
| `infra/compose/` | Docker Compose project, networks, and service fragments |
| `infra/data/` | Local runtime state (gitignored except `.gitkeep`) |
| `infra/backup/` | Backup artifacts (gitignored except `.gitkeep`) |
| `scripts/dns/` | Install, register, status, and uninstall helpers |
| `scripts/lib/` | Shared shell utilities (as they are added) |
| `infra/systemd/` | Unit and timer templates for resolver registration |
| `docs/` | Design notes and runbooks |

## Prerequisites

- Docker Engine with Compose v2
- Bash
- `dig` or `drill` for manual checks (optional)
- `systemd-resolved` and `resolvectl` for optional split-DNS registration on Linux

## Configuration

Copy `infra/compose/.env.example` to `infra/compose/.env` and adjust values (bind address, port, bridge name, subnet, CoreDNS IP). Runtime `.env` files, secrets, and backups are not tracked in git.

From `infra/compose/`, bring the stack up with `docker compose up -d` and query via `dig @127.0.0.1 -p 1053 app.infra.test`.

## Host split DNS (optional)

After the stack is running and `br-dns-lab` exists, install host integration (requires sudo):

```bash
./scripts/dns/install.sh
./scripts/dns/status.sh
```

To remove registration and systemd units:

```bash
./scripts/dns/uninstall.sh
```

Manual registration: `./scripts/dns/register.sh br-dns-lab 172.30.0.2 infra.test`

## Development

- Pin container images with immutable digests in Compose files.
- Validate configs and scripts before deploying.
- Do not point host DNS or network interfaces at the lab without an explicit plan.

See [AGENTS.md](AGENTS.md) for contributor and automation guidelines.

## Versioning

Release version is recorded in [VERSION](VERSION). User-facing changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

See [LICENSE](LICENSE).

## Upstream

- GitHub: [jayantrohila57/dns-lab](https://github.com/jayantrohila57/dns-lab)
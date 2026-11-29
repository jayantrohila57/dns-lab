# dns-lab

Self-hosted DNS infrastructure laboratory built around [CoreDNS](https://coredns.io/), Docker Compose, and Bash. The goal is a modular, reusable stack you can run on your own hardware without depending on a cloud control plane.

## Status

Early scaffolding. A modular CoreDNS Compose stack is under `infra/compose/`; scripts and runbooks will land incrementally.

## Repository layout

| Path | Purpose |
|------|---------|
| `infra/coredns/` | CoreDNS Corefile and zone data |
| `infra/compose/` | Docker Compose project and service fragments |
| `infra/data/` | Local runtime state (gitignored except `.gitkeep`) |
| `infra/backup/` | Backup artifacts (gitignored except `.gitkeep`) |
| `scripts/` | Deployment and maintenance scripts |
| `scripts/lib/` | Shared shell utilities (as they are added) |
| `docs/` | Design notes and runbooks |

## Prerequisites

- Docker Engine with Compose v2
- Bash
- `dig` or `drill` for manual checks (optional)

## Configuration

Copy `.env.example` to `.env` when it is added and adjust values for your environment. Runtime `.env` files, secrets, and backups are not tracked in git.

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
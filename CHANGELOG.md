# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-11-29

### Added

- Project scaffolding (`infra/`, `scripts/`, `docs/`)
- Contributor guidelines in `AGENTS.md`
- README with repository layout and development notes
- Modular Compose stack under `infra/compose/` with digest-pinned CoreDNS service
- `infra/compose/.env.example` for local configuration
- CoreDNS `Corefile` with `file` zones for `infra.test` and `0.0.127.in-addr.arpa`
- Zone files `infra.test.zone` and `127.0.0.zone`
- Default forward and cache block for recursive queries in the Corefile
- Custom bridge network fragment (`infra/compose/networks/dns.yaml`) with static CoreDNS IP
- Runtime placeholder directories `infra/data/` and `infra/backup/`
- Cursor rule `.cursor/rules/commit-and-release.mdc` for agent commit workflow

### Changed

- Expanded `.gitignore` for runtime data, backups, logs, and editor artifacts
- `AGENTS.md` defines full prepare-then-commit workflow (version, changelog, tag before `git commit` is final step)

[0.1.0]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.1.0
# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Project scaffolding (`infra/`, `scripts/`, `docs/`)
- Contributor guidelines in `AGENTS.md`
- README with repository layout and development notes
- Modular Compose stack under `infra/compose/` with digest-pinned CoreDNS service
- `infra/compose/.env.example` for local configuration
- CoreDNS `Corefile` for `infra.test` (`app.infra.test` → `127.0.0.1`)
- Runtime placeholder directories `infra/data/` and `infra/backup/`
- Cursor rule `.cursor/rules/commit-and-release.mdc` mirroring commit vs release workflow

### Changed

- Expanded `.gitignore` for runtime data, backups, logs, and editor artifacts
- `AGENTS.md` commit checklist and release/tag policy (annotated tags on explicit release only)
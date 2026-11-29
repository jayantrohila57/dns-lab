# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.9.0] - 2026-11-29

### Added

- Manage DNS Records page at `/zones/$zone/records`: searchable table, type/name filters, create/edit sheet, and delete confirmation with optimistic refresh
- Zone record API client (`lib/api/zone-records.ts`) with Zod schemas, field-level error mapping (`record-errors.ts`), and TanStack Query mutations via `useZoneRecordsPage` / `useZoneRecordsMutations`
- Record domain helpers under `lib/records/` (rdata parsing, form schema, filters, table columns, revision tokens) with Vitest coverage
- Shared `ZonePageMeta` header strip (FQDN, zone kind, last updated) on zone detail and records routes

### Changed

- Card and dashboard block padding tightened for denser tables; `DataTableCard` accepts `tableClassName` and refined embedded pagination sizing
- Select popups use scrollable lists with visible scrollbars; dialog/drawer/sheet/alert-dialog footers use consistent `px-4` padding
- Zone and overview table columns, refresh badge, and health badge styling aligned with compact shell chrome
- Global table cell padding tokens (`index.css`); combobox command list keyboard focus behavior adjusted

### Fixed

- Embedded data table pagination row alignment and compact height on zone records and zones list tables
- Zone detail and records pages: loading/error handling, route meta, and links between zone summary and record management

## [0.8.0] - 2026-11-29

### Added

- Zone detail page at `/zones/$zone`: tabbed sections (Summary, SOA, Record types, Nameservers, Preview) with collapsible icon headers and table-based layout
- `useZoneDetailPage` composition hook; zone domain helpers (`zone-detail`, `soa-parse`, `zone-fqdn`, `page-title`) with Vitest coverage
- Zone detail table primitives (`zone-detail-columns`, `zone-detail-cell`) with overflow truncation and consistent row height on preview rows
- `zoneDetailCardDescriptions` copy for zone detail stat and section cards

### Changed

- App shell: show breadcrumb trail (including current page) in the header when depth ≥ 2; omit duplicate shell `h1` when breadcrumbs are visible
- Breadcrumbs use `BreadcrumbPage` on the active crumb, FQDN labels via `zoneFqdnFromRouteParam`, and `text-sm` sizing
- Document titles and shell meta use `zoneScopedPageTitle` (`Zone - {fqdn}`) for zone routes
- Default UI font: Geist Variable sans (replacing global Inter/mono on `html`); Geist Mono retained for code and monospace tokens
- `PageLayout` optional `headerLeading` slot for section context above the page title

### Fixed

- Zone detail loads handle 404, generic errors, and malformed SOA with dedicated empty and retry states

## [0.7.0] - 2026-11-29

### Added

- DNS Zones page: stat cards (segmented meter, step sparklines), authoritative zones table with search, kind filter, and row actions
- Dashboardcn `Sparkline` and `SegmentedMeter` components; `useZonesPage` hook and `lib/zones/*` domain helpers with unit tests
- Unified page chrome: `PageLayout` sub-header (health, last updated, refresh), `useInfrastructureHealth`, and shared layout props on all routes

### Changed

- Overview spacing, record-type distribution row gaps, compact card descriptions, and larger page titles
- Biome formatting and import-style fixes across Dashboardcn blocks

### Fixed

- Overview and zones pages use full-width dense layout consistent with the rest of the app shell

## [0.6.1] - 2026-11-29

### Added

- Overview page-level degraded status rail, record-loading detection, and skeleton placeholders to limit layout shift
- Theme init script in `index.html` to prevent light flash on refresh; `ThemeProvider` mounted from `main.tsx`
- Global thumb-only scrollbar styling (wider handle, hidden track and arrows)

### Changed

- Overview widgets use stable min-heights, reserved card footers, and per-card loading/error/empty states
- Custom `ScrollArea` thumbs aligned with native scrollbar sizing

### Fixed

- Dark mode no longer flashes white while the bundle loads
- Record-backed overview cards wait for per-zone fetches instead of showing empty charts

## [0.6.0] - 2026-11-29

### Added

- Overview dashboard wired to API health, CoreDNS probes, zone list, and per-zone record fetches
- Dashboardcn metric blocks (tick KPI, ring KPI, stage bars, bar list, embedded data table) on a 12-column layout
- Web API layer (`lib/api/`) with Zod schemas, probe helpers, TanStack Query options, and overview domain logic in `lib/overview/`
- Managed zones table with icon column headers, zone links, type badges, and row actions
- Vite dev proxy for the zone API; Vitest coverage for overview aggregations and routing helpers

### Changed

- `apps/web/README.md` documents SOLID layering conventions for pages, hooks, and domain code

## [0.5.0] - 2026-11-29

### Added

- DNS Manager web UI (`apps/web/`) on Vite, React, TypeScript, Tailwind v4, Biome, and Vitest
- Coss UI (Base UI) component set, theme toggle (`next-themes`), and inset sidebar shell with `AppLogo`
- TanStack Router file routes, Query client wiring, Table/Zod/RHF tooling; type-safe nav and page meta
- Routes and placeholders for overview, zones (including `$zone` and records), records, lookup, diagnostics, settings, and 404
- Open Graph/meta tags, branded favicon assets (ICO/PNG/SVG), and `VITE_APP_ORIGIN` HTML injection in Vite build

### Changed

- Root README documents `apps/web/` in the repository layout

## [0.4.0] - 2026-11-29

### Added

- Go zone management API (`apps/api/`) with CRUD on CoreDNS zone files, ETags, and SOA verification
- DNS lookup and health HTTP handlers; unit tests for zones, lookup, and middleware
- `test-zone-api.py` optional live integration script
- Gitignore patterns for API zone locks, pending markers, and backups

### Changed

- `infra.test.zone` normalized to single-line master-file records (serial 8)

## [0.3.1] - 2026-11-29

### Added

- `scripts/tests/dns.sh` for zone records, SOA, UDP/TCP, HTTP health, forwarding, and system resolver checks

### Changed

- `status.sh` aggregates probe exit codes and reports HEALTHY/UNHEALTHY
- Move `health` and `ready` plugins into the forward server block in the Corefile

## [0.3.0] - 2026-11-29

### Added

- CoreDNS `health` and `ready` HTTP endpoints on `127.0.0.1:8080` and `8181` inside the container
- Compose publishes health/readiness ports on `COREDNS_BIND_ADDRESS`
- `status.sh` probes `/health`, `/ready`, and `dig` for `app.infra.test`

## [0.2.4] - 2026-11-29

### Fixed

- Install rollback restores per-file artifacts, timer enable/active/disabled states, and prior resolver registration
- Timer/resolver capture avoids `set -e` exit on disabled or inactive units
- Validated with path-mocked install failure, uninstall twice, and reinstall-from-disabled integration tests

## [0.2.3] - 2026-11-29

### Fixed

- Whitelist and validate split-DNS env vars (`DNS_BRIDGE_NAME`, `COREDNS_NETWORK_IP`, `DNS_ROUTING_DOMAIN`)
- Install rollback restores exact file backups, timer enable/active state, and prior resolver registration
- Uninstall exits cleanly when already removed; handles leftover timer/scripts without installed env

## [0.2.2] - 2026-11-29

### Fixed

- Restore 30-second registration timer (`OnCalendar=*-*-* *:*:00/30`) and align README
- Install failure rollback restores prior libexec, env, and systemd files when upgrading
- Parse compose `.env` as assignments only (no shell `source`); uninstall reads `/etc/dns-lab/environment`
- Uninstall surfaces real errors instead of masking unregister/systemd failures

## [0.2.1] - 2026-11-29

### Fixed

- Systemd timer interval: use 30-minute `OnCalendar` instead of 30-second firing
- Render systemd register unit from `infra/compose/.env` (`DNS_BRIDGE_NAME`, `COREDNS_NETWORK_IP`, `DNS_ROUTING_DOMAIN`)
- Install rollback on failure; idempotent uninstall
- README `sudo` usage and env-based manual registration

### Added

- `scripts/lib/compose-env.sh` shared loader for compose network variables
- `DNS_ROUTING_DOMAIN` in `.env.example`

## [0.2.0] - 2026-11-29

### Added

- `scripts/dns/register.sh` and `unregister.sh` for split DNS via `resolvectl` on the Compose bridge
- `scripts/dns/install.sh` and `uninstall.sh` to install libexec scripts and systemd units on the host
- `scripts/dns/status.sh` to inspect bridge, resolver registration, and timer state
- Systemd oneshot service and 30-minute timer (`infra/systemd/dns-lab-register.*`)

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

[0.4.0]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.4.0
[0.3.1]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.3.1
[0.3.0]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.3.0
[0.2.4]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.2.4
[0.2.3]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.2.3
[0.2.2]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.2.2
[0.2.1]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.2.1
[0.2.0]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.2.0
[0.1.0]: https://github.com/jayantrohila57/dns-lab/releases/tag/v0.1.0
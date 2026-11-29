# AGENTS.md

## Project

`dns-lab` is an independent, self-hosted DNS infrastructure laboratory using CoreDNS, Docker Compose and Bash. Keep it modular, reusable and offline-capable.

## Implementation

- Work on one step at a time and confirm before proceeding.
- Keep changes minimal and focused.
- Validate configurations and scripts before deployment.
- Never report untested functionality as working.
- Never modify host DNS or networking without approval.

## Infrastructure

- Use modular Docker Compose configurations.
- Pin container images using immutable digests.
- Keep runtime `.env` files, secrets and backups gitignored.
- Maintain `.env.example` for configuration.
- Keep operational scripts under `scripts/` and shared utilities under `scripts/lib/`.

## Versioning

Maintain `VERSION`, `CHANGELOG.md` and annotated Git tags consistently.

- **MAJOR:** Breaking changes.
- **MINOR:** New backward-compatible capabilities.
- **PATCH:** Bug fixes, documentation and internal improvements.

Choose the version bump based on the actual diff.

## Release Workflow

When explicitly requested to release:

1. Review staged and unstaged changes.
2. Validate the implementation.
3. Update `CHANGELOG.md` and `README.md` where applicable.
4. Bump `VERSION`.
5. Stage intentional files.
6. Commit and create an annotated Git tag.
7. Verify version consistency.

During ordinary development, record changes under `Unreleased` without bumping the version.

## Commit Workflow

Use this checklist when the user asks to **commit**. Do **not** bump `VERSION` or create a Git tag.

1. Review staged and unstaged changes.
2. Validate configurations and scripts that changed.
3. Update `CHANGELOG.md` under **Unreleased** with concrete bullets.
4. Update `README.md` when the change affects operators or layout.
5. Stage intentional files only (never `.env`, secrets, or backups).
6. Commit with a descriptive, imperative subject within 72 characters.

## Release and Tags

**Who creates version tags:** the agent, only when the user explicitly asks to **release** (or tags a version). Ordinary **commit** requests never include a tag or `VERSION` bump.

When releasing:

1. Follow **Release Workflow** above (validate, docs, bump `VERSION`, move **Unreleased** entries into a new `## [X.Y.Z] — date` section in `CHANGELOG.md`).
2. Commit using the **Release** commit format below.
3. Create an **annotated** tag `vX.Y.Z` pointing at that commit, where `X.Y.Z` matches `VERSION`.
4. Verify tag name, `VERSION`, and `CHANGELOG` agree before any push.
5. Push commits and tags only after explicit user approval.

Never create, move, or delete tags without an explicit release request and approval.

## Commit Format

    Release vX.Y.Z

    SemVer: MINOR because <reason>.

    - <Concrete change>
    - <Concrete change>
    - <Validation or documentation>

For ordinary commits, use descriptive, imperative subjects within 72 characters.

## GitHub

- Account: `jayantrohila57`
- Repository: `dns-lab`
- Default branch: `main`
- Origin: `https://github.com/jayantrohila57/dns-lab.git`

Never commit, tag, push, rewrite history or perform destructive operations without explicit approval.
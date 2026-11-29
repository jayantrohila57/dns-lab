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

## Who maintains version metadata

The **agent** owns SemVer, `VERSION`, `CHANGELOG.md`, `README.md` updates, the Git commit, and the annotated version tag whenever the user asks to **commit**, **commit the code**, or equivalent. The user should not need to bump versions or edit the changelog by hand for routine work.

## Commit Workflow

When the user asks to **commit** (or similar), **`git commit` is the end task** — not the start. Finish every preparation step first; only then stage and commit. Tagging completes the request immediately after that commit.

### Prepare (no `git commit` during this phase)

1. **Review** staged and unstaged changes.
2. **Validate** configurations and scripts that changed (for example `docker compose config`).
3. **SemVer** — choose MAJOR, MINOR, or PATCH from the actual diff and note the reason for the commit message.
4. **README** — update `README.md` when operators, layout, configuration, or usage change.
5. **CHANGELOG** — ensure **Unreleased** describes the change with concrete bullets; add a dated `## [X.Y.Z] - YYYY-MM-DD` section, move the released bullets out of **Unreleased**, and leave **Unreleased** empty or minimal.
6. **VERSION** — set `VERSION` to `X.Y.Z` matching the new changelog section.
7. **Consistency** — confirm `VERSION`, the new changelog heading, and tag name `vX.Y.Z` all match.
8. **Stage** intentional files only (never `.env`, secrets, or backups).

### Finalize (only after prepare steps 1–8 are complete)

9. **Commit** — last step of repository work; use the **Release** commit format below (subject includes the version).
10. **Tag** — create an **annotated** Git tag `vX.Y.Z` on that commit.
11. **Verify** tag, `VERSION`, and `CHANGELOG` again.

**Push** commits and tags to `origin` only after explicit user approval. Never rewrite history or force-push without explicit approval.

Between user commit requests, you may record work-in-progress bullets under **Unreleased** only; those bullets must be finalized in steps 5–6 on the next commit request.

## Release

**Release** means the same sequence as **Commit Workflow** above. There is no separate shortcut path.

## Commit Format

    Release vX.Y.Z

    SemVer: MINOR because <reason>.

    - <Concrete change>
    - <Concrete change>
    - <Validation or documentation>

## GitHub

- Account: `jayantrohila57`
- Repository: `dns-lab`
- Default branch: `main`
- Origin: `https://github.com/jayantrohila57/dns-lab.git`

Never push, rewrite history, or perform destructive Git operations without explicit approval.
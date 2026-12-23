# dns-lab web (React + Vite)

React UI for the DNS lab, built with Vite, TypeScript, **Tailwind CSS v4**, and **Biome**.

## Meta and Open Graph

`index.html` includes description, Open Graph, Twitter, theme-color, and apple-touch-icon tags.

Set `VITE_APP_ORIGIN` in `apps/web/.env` (see `.env.example`) for production `canonical`, `og:url`, and `og:image` URLs (defaults to `http://localhost:5173` when unset). Static branding in `public/`: `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `favicon.svg`, `apple-touch-icon.svg`, `og-image.svg` (1200×630).

## Scripts

| Command           | Purpose                                       |
| ----------------- | --------------------------------------------- |
| `pnpm dev`        | Vite dev server                               |
| `pnpm build`      | Route codegen, typecheck, production build    |
| `pnpm typecheck`  | `tsr generate` + `tsc -b` (no Vite bundle)    |
| `pnpm test`       | Vitest unit tests (once)                      |
| `pnpm test:watch` | Vitest in watch mode                          |
| `pnpm preview`    | Preview production build                      |
| `pnpm lint`       | `biome check .` (lint + format check)         |
| `pnpm format`     | `biome check --write .` (format + safe fixes) |

## Layering (SOLID)

Keep responsibilities narrow and depend on abstractions, not concrete UI frameworks, in domain code.

| Layer                   | Path                                                                                   | Responsibility                                                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Domain / pure logic** | `src/lib/overview/*`, `src/lib/zones/*`, `src/lib/records/*`, `src/lib/api/schemas.ts` | Aggregations, zone list and record stats/filters/columns, rdata/form helpers, health math, routing — no React, no `fetch` in domain helpers |
| **I/O**                 | `src/lib/api/client.ts`, `queries.ts`, `probes.ts`                                     | HTTP, TanStack Query option factories, probe execution                                                                                      |
| **Composition hooks**   | `src/hooks/*`                                                                          | Wire queries to domain; expose view-model shapes to pages — no presentation markup                                                          |
| **Pages & feature UI**  | `src/pages/*`                                                                          | Route-level layout, loading/error states, inject actions into reusable column/chart config                                                  |
| **Reusable blocks**     | `src/components/dashboardcn/*`                                                         | Dashboardcn blocks and table primitives; extended via props, not forked for one screen                                                      |

Conventions:

- **SRP** — If a function is useful without React, it belongs under `lib/`, not in a hook or page file.
- **DIP** — Tables and menus take small action interfaces (e.g. `ManagedZoneTableActions`); pages supply `navigate`, toasts, etc.
- **OCP** — Extend overview via new `lib/overview` helpers or column factories; avoid editing generic `data-table.tsx` for one page.
- **ISP** — Props and action types stay minimal (only what the consumer needs).
- **Liskov** — Shared UI components honor their documented props; embedded blocks must work with `embedded` the same as standalone cards.

## Tooling

- **TanStack Router** — file routes in `src/routes/`; nav in `src/lib/navigation.ts`; page copy in `src/lib/route-meta.ts`; UI modules under `src/pages/`. `routeTree.gen.ts` from `tsr generate` (runs before `pnpm build`).
- **TanStack Query** — `QueryClientProvider` on the root route (`src/lib/query-client.ts`).
- **TanStack Table v9** — v8-style APIs via `@tanstack/react-table/legacy` until you adopt the v9 `useTable` hook.
- **Zod** + **React Hook Form** (`@hookform/resolvers`) — see the home route scaffold in `src/routes/index.tsx`.
- **Theming** — `next-themes` (`ThemeProvider`, `ModeToggle`) toggles the `.dark` class; tokens live in `src/index.css`.
- **App shell** — inset sidebar (`variant="inset"`), `SidebarHeader`, top bar with `SidebarTrigger` (`src/components/app-shell.tsx`).
- **Tailwind CSS v4** via [`@tailwindcss/vite`](https://tailwindcss.com/docs/installation/using-vite) — theme in `src/index.css`.
- **Base UI** (`@base-ui/react`) — unstyled primitives under the hood.
- **Coss UI** — Cal.com’s Base UI component set via the `@coss` registry in `components.json`.
  - Full preset: `pnpm dlx shadcn@latest add @coss/style -y`
  - Single primitive: `pnpm dlx shadcn@latest add @coss/button -y`
  - After CLI adds, if files land in `apps/web/@/`, merge into `src/` and delete `@/` (Vite alias quirk).
- **shadcn CLI** — registry runner; Lucide icons.
- **Biome** — config in `biome.json`.

## React Compiler

The React Compiler is not enabled by default. See [React docs](https://react.dev/learn/react-compiler/installation) to opt in.

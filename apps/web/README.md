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

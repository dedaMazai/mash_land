# CLAUDE.md

## Project Overview

Kod Otkrytiya Landing — marketing website for «Код открытия», the IT company supporting Sheremetyevo Airport. Next.js 16 / React 19 / TypeScript / Tailwind CSS 4 + SCSS Modules.

The landing is built around an animated isometric airport (custom SVG engine, no WebGL): scrolling moves the camera from department to department, each department is a company product (AOS/AODB, RMS, Coreon, passenger information, digital twin, AI forecast, GIS, ROSA, Coparking, 1C/ERP). Multi-language (ru/en), dark/light theme (night airport), contact form (SMTP via nodemailer, Mail.ru).

## Commands

```bash
yarn dev                 # Dev server (port 3003, Turbopack); on the server: npx next dev -H 127.0.0.1 -p 3003
yarn build               # Production build
yarn start               # Start production server
yarn lint                # ESLint
```

Package manager: yarn (yarn.lock). Content source for products: cd-it.ru.

## Structure

- `app/` (root, not `src/app`) — App Router: `[locale]/layout.tsx`, pages, `globals.css` (design tokens incl. `--iso-*`), OG images, `api/contact`.
- `src/app` — providers (theme, Lenis smooth scroll), SCSS variables.
- `src/views` — page compositions (`MainPage`, legal pages).
- `src/widgets` — sections. `AirportJourney` is the main one:
  - `model/layout.ts` — world coordinates of every airport object;
  - `model/zones.ts` — steps (camera bounds, focus tags, docs links) — single source for scene, cards and step rail;
  - `scene/parts` — models (buildings, aircraft, vehicles, ground), `scene/layers` — per-zone animated overlays;
  - `lib/useIsoCamera.ts` — camera fit + flight (CSS transform during flight, exact viewBox on landing).
- `src/shared/lib/iso` — pure isometric math (25° projection, prisms, extrude, routes, camera, rAF ticker).
- `src/shared/ui/Iso` — SVG primitives (`Prism`, `Plate`, `Extrude`, `Panel`, `Wall`, `IsoLabel`, `IsoTag`, `Beads`, `Pulse`, `Beacon`, `Mover`).
- `i18n/` — next-intl routing and `locales/{ru,en}.json` (keys must stay in parity).

## Key Rules

- **FSD-inspired architecture**: `app` > `views` > `widgets` > `shared`. Import ONLY downward, `@/` prefix (`@/src/...`, `@/i18n/...`).
- **TypeScript**: strict mode, NO `any`, interfaces for all props, no `@ts-ignore` without comment.
- **i18n**: all user-facing text via `useTranslations` (including labels drawn inside the SVG scene — `journey.scene.*`).
- **Styling**: SCSS Modules + CSS custom properties; Tailwind 4 is available (`@import "tailwindcss"`). No inline styles except CSS custom properties (`--var`). SCSS variables in `src/app/styles/variables.scss`.
- **Scene performance**: animate via the shared ticker / CSS, write SVG attributes through refs (no React state per frame); avoid `mix-blend-mode`, `backdrop-filter` and filters over the scene; keep primitives memoized.
- **Sticky**: never use `overflow-x: hidden` on ancestors of the journey (use `clip`), it breaks `position: sticky`.
- **Barrel exports**: named only, no `default`, no `export *`.

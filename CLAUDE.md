# CLAUDE.md

## Project Overview

Kod Otkrytiya Landing — marketing website for «Код открытия», the IT company supporting Sheremetyevo Airport. Next.js 16 / React 19 / TypeScript / Tailwind CSS 4 + SCSS Modules.

The landing is built around an interactive isometric airport map (custom SVG engine, no WebGL). Departments are clickable (numbered pins, building hotspots, list in the side panel); a click flies the camera to a close-up and opens the product card (AOS/AODB, AI forecast, passenger information, digital twin, RMS, Coreon, GIS, ROSA, 1C/ERP, Coparking). Page scroll is not tied to the scene. Palette follows svo.su (amber #FFAC02, graphite #131313). Multi-language (ru/en), dark/light theme (night airport), contact form (SMTP via nodemailer, Mail.ru).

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
- `src/app` — theme provider, SCSS variables.
- `src/views` — page compositions (`MainPage`, legal pages).
- `src/widgets` — sections. `AirportJourney` is the main one:
  - `model/layout.ts` — world coordinates of every airport object;
  - `model/zones.ts` — products: camera close-up, focus tags, click hotspot, pin, docs link — single source for map, cards and navigation (order = tour order);
  - `scene/parts` — models (buildings, aircraft, vehicles, ground), `scene/layers` — per-zone animated overlays;
  - `lib/useIsoCamera.ts` — camera fit + flight (CSS transform during flight, exact viewBox on landing);
  - `scene/AirportScene.tsx` — transition order: old layer fades out → camera flies (scene frozen) → new layer fades in. Keep it: mixing states caused visible jumps.
- `src/shared/lib/iso` — pure isometric math (25° projection, prisms, extrude, routes, camera, rAF ticker).
- `src/shared/ui/Iso` — SVG primitives (`Prism`, `Plate`, `Extrude`, `Panel`, `Wall`, `IsoLabel`, `IsoTag`, `Beads`, `Pulse`, `Beacon`, `Mover`).
- `i18n/` — next-intl routing and `locales/{ru,en}.json` (keys must stay in parity). Russian has no prefix (`localePrefix: 'as-needed'`) so old cd-it.ru URLs keep working; `/ru/…` → 301 to unprefixed (proxy.ts). The new English version is not published yet: `/en` serves the old static English landing from `public/en` (proxy rewrite), the header shows an EN link instead of `LanguageSwitch`.
- Documentation: pages `/documents`, `/documents/{system}/{version}` (systems without versions — `/documents/{system}`; versioned `/documents/{system}` redirects to the latest). Versions and files — `src/shared/config/documentation.ts` (`DOC_VERSIONS`, `DOC_SHELVES`); document descriptions — `src/views/DocumentationPage/content`. Files live in `storage/documents/{collection}/{version?}/{file}` (outside `public/`, so direct URLs are 404) and are served only by `app/download/[...path]/route.ts` (`/download/{collection}/{version?}/docs/{file}`), downloaded on the client via fetch (`shared/ui/FileDownload`). New version: add folder + `DOC_SHELVES` entry + version first in `DOC_VERSIONS`. Old API `/api/documents/{folder}/downloadDocument` → 301 to `/download/…`.
- `/parking` — Coparking product page (`src/views/ParkingPage`), texts in `parking.*`.

## Key Rules

- **FSD-inspired architecture**: `app` > `views` > `widgets` > `shared`. Import ONLY downward, `@/` prefix (`@/src/...`, `@/i18n/...`).
- **TypeScript**: strict mode, NO `any`, interfaces for all props, no `@ts-ignore` without comment.
- **i18n**: all user-facing text via `useTranslations` (including labels drawn inside the SVG scene — `journey.scene.*`).
- **Styling**: SCSS Modules + CSS custom properties; Tailwind 4 is available (`@import "tailwindcss"`). No inline styles except CSS custom properties (`--var`). SCSS variables in `src/app/styles/variables.scss`.
- **Scene performance & calm**: animate via the shared ticker / CSS, write SVG attributes through refs (no React state per frame); avoid `mix-blend-mode`, `backdrop-filter`, filters and fine repeating patterns over the scene; few large slow beads, no blinking; keep primitives memoized.
- **Click map**: never reorder interactive SVG nodes on hover (it swallows the click) — draw a non-interactive copy on top instead.
- **Overflow**: prefer `overflow-x: clip` over `hidden` on page-level ancestors.
- **Barrel exports**: named only, no `default`, no `export *`.

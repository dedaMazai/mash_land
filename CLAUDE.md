# CLAUDE.md

## Project Overview

Pioneer Digital Platform (PDP) Landing — marketing website for PDP, the digital construction management platform (tenders, construction control, acceptance, deals, handover, operation). Next.js 16 / React 19 / TypeScript / Tailwind CSS 4 + SCSS Modules. Product facts come from `PDP-ОПИСАНИЕ-СИСТЕМЫ.md` (section 21 lists what not to promise; the owner chose to show the gopdp.ru figures: m², projects, remarks, +7% / +20%, price).

The landing is built around an interactive isometric construction site (custom SVG engine, no WebGL). Site areas are PDP modules (numbered pins, hotspots, legend in the side panel). A click flies the camera to the area, and the area tells its story step by step, like byte-sized-algorithms: actors (trucks, pallets, defect pins, documents, phone, bars) move between per-step poses, the card shows "step N of M" with a status lifecycle strip (current status highlighted). ←/→ walk steps and areas, Esc returns to the map, the URL is `#zone/step`. Page scroll is not tied to the scene. Design follows gopdp.ru: monochrome black/white, Golos Text, 20px radius, pill buttons; colour only for statuses (alert / work / ok). Dark theme is default; light and dark sections alternate via `.section-inverse`. Multi-language (ru/en), contact form (SMTP via nodemailer).

## Commands

```bash
yarn dev                 # Dev server (port 3003, Turbopack); on the server: npx next dev -H 127.0.0.1 -p 3003
yarn build               # Production build
yarn start               # Start production server
yarn lint                # ESLint
```

Package manager: yarn (yarn.lock). Content source: `PDP-ОПИСАНИЕ-СИСТЕМЫ.md`, design reference: gopdp.ru.

## Structure

- `app/` (root, not `src/app`) — App Router: `[locale]/layout.tsx`, pages, `globals.css` (design tokens incl. `--iso-*`), OG images, `api/contact`.
- `src/app` — theme provider, SCSS variables.
- `src/views` — page compositions (`MainPage`, documentation, legal pages).
- `src/widgets` — sections. `SiteJourney` is the main one:
  - `model/layout.ts` — world coordinates of every site object (tall buildings at the back, low ones in front — nothing hides behind the frame);
  - `model/zones.ts` — areas = modules: camera close-up (`z` lifts the shot to a roof), focus tags, hotspot, pin, steps (`lifecycle`, optional per-step `camera`) — single source for map, cards and navigation (order = construction lifecycle);
  - `model/flows.ts` — status lifecycles for the card strip; `model/state.ts` — per-step tones of shared objects (frame floor edges, unit-grid facade cells);
  - `scene/parts` — models (ground, fence, cabins, frame, section, crane, structures, props, vehicles), `scene/layers` — one story layer per area, `{ active, step, text }`, step `-1` = hidden;
  - `scene/layers/Ambient.tsx` — background life independent of steps (street traffic, concrete mixer loop into the yard, foreman, pedestrians) on `Mover`; the crane runs its own pick-and-place cycle (`CraneJib`) and parks over the section in zones whose story is on the frame top. Lane phases are chosen so nothing drives through anything — re-check with a simulation when changing routes, periods or vehicle sizes. Ambient groups dim with their surroundings and hide in zones where they would cross a story;
  - `lib/useIsoCamera.ts` — camera fit + flight (CSS transform during flight, exact viewBox on landing);
  - `scene/SiteScene.tsx` — transition order: area change — old layer fades out → camera flies (scene frozen) → new layer fades in; step change — camera first (if the step has its own shot), then actors. Keep it: mixing states caused visible jumps.
- Page sections: `Lifecycle`, `Modules`, `MobileApp` (`#app` — `#mobile` is an area), `Platform`, `Launch`, `Documents`, `Faq`, `Contact`.
- `src/shared/lib/iso` — pure isometric math (25° projection, prisms, extrude, routes, camera, rAF ticker, actor tween).
- `src/shared/ui/Iso` — SVG primitives (`Prism`, `Plate`, `Extrude`, `Panel`, `Wall`, `IsoLabel`, `IsoTag`, `Beads`, `Pulse`, `Beacon`, `Mover`) and step actors: `IsoActor` (pose tween via ref: `to`, `from`, `enter`, `arc`, `delay`) and `IsoBar` (animated height).
- `i18n/` — next-intl routing and `locales/{ru,en}.json` (keys must stay in parity).

## Key Rules

- **FSD-inspired architecture**: `app` > `views` > `widgets` > `shared`. Import ONLY downward, `@/` prefix (`@/src/...`, `@/i18n/...`).
- **TypeScript**: strict mode, NO `any`, interfaces for all props, no `@ts-ignore` without comment.
- **i18n**: all user-facing text via `useTranslations` (including labels drawn inside the SVG scene — `journey.scene.*`).
- **Styling**: SCSS Modules + CSS custom properties; Tailwind 4 is available (`@import "tailwindcss"`). No inline styles except CSS custom properties (`--var`). SCSS variables in `src/app/styles/variables.scss`.
- **Scene performance & calm**: animate via the shared ticker / CSS / `IsoActor`, write SVG attributes through refs (no React state per frame); avoid `mix-blend-mode`, `backdrop-filter`, filters and fine repeating patterns over the scene; few large slow beads, no blinking; keep primitives memoized. Status colour goes on edges and small actors, not on large surfaces.
- **Scene tags** (`IsoTag`) scale around their own point: never put them inside a translated `IsoActor` — wrap them in `Show` (opacity only).
- **Click map**: never reorder interactive SVG nodes on hover (it swallows the click) — draw a non-interactive copy on top instead.
- **Overflow**: prefer `overflow-x: clip` over `hidden` on page-level ancestors.
- **Barrel exports**: named only, no `default`, no `export *`.

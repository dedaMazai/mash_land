# CLAUDE.md

## Project Overview

Kod Otkrytiya Landing — marketing website for «Код открытия», an airport software development company. Next.js 15 / React 19 / TypeScript 5.9+ / Tailwind CSS 4 + SCSS Modules.

Multi-language (ru/en) landing with dark/light theme, animated sections (framer-motion), contact form (SMTP via nodemailer, Mail.ru). Self-hosted server deployment.

## Commands

```bash
npm run dev              # Dev server (port 3001, Turbopack)
npm run build            # Production build
npm run start            # Start production server
npm run lint             # ESLint check (next lint)
npm run generate-icons   # Generate PWA icons
```

## Key Rules

- **FSD-inspired architecture**: `app` (Next.js App Router, providers, styles) > `views` (page-level compositions) > `widgets` (composite sections: Header, Hero, Footer) > `shared` (ui, lib, assets). Import ONLY downward, `@/` prefix for cross-layer imports.
- **TypeScript**: strict mode, NO `any`, interfaces for all props, no `@ts-ignore` without comment.
- **i18n**: all user-facing text via `useTranslations` from `next-intl`. Locales: `ru` (default), `en`. Translation files in `i18n/locales/`.
- **Styling**: Tailwind CSS (primary) + CSS Modules (`.module.scss`). No inline styles, no magic numbers. SCSS variables in `src/app/styles/variables.scss`. Theme via `next-themes` + CSS custom properties.
- **Components**: prefer `@/src/shared/ui` -> Tailwind utilities -> new component (last resort).
- **State**: React hooks only (useState, useEffect). No global state library.
- **Performance**: SSG/SSR via Next.js App Router, `framer-motion` for animations, `react-intersection-observer` for scroll-triggered content.
- **Barrel exports**: named only, no `default`, no `export *`.
- **Routing**: Next.js App Router with `[locale]` param. Type-safe navigation via `next-intl/navigation`.
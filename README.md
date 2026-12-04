# ShowPass Frontend

Original BookMyShow-inspired ticketing experience built with **React 18**, **TypeScript (strict)**, **Vite**, **Tailwind CSS**, **Zustand**, **TanStack Query**, and **Leaflet**.

## 3-Command Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

- **App URL:** `http://localhost:5173`
- **Organizer Studio / Gate Scanner PWA / Admin Console:** `/organizer`, `/scanner`, `/admin`
- **UI Style Guide Workbench:** `http://localhost:5173/dev/ui`
- **Demo Accounts:** Use the **Demo Accounts Quick-Fill** buttons inside the Sign-In modal (`user@showpass.dev`, `organizer@showpass.dev`, `scanner@showpass.dev`, `admin@showpass.dev`).

## Scripts

```bash
npm run api:types      # Regenerate TypeScript types from backend OpenAPI spec
npm run lint           # ESLint strict check
npm run typecheck      # tsc -b --noEmit
npm test               # Vitest unit & component suite
npm run build          # Production build into dist/
npm run test:e2e       # Playwright Chromium end-to-end tests
```

## Documentation

- Routes & screen states: [docs/screens.md](docs/screens.md)
- UI reviews & screenshots: [docs/UI-STATE.md](docs/UI-STATE.md)
- External UI sources & licenses: [docs/UI-SOURCES.md](docs/UI-SOURCES.md)
- Design tokens: [docs/design-system.md](docs/design-system.md)

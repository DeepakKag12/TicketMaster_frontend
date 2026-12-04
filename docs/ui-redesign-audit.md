# ShowPass — Phase 6 UI Redesign Audit

**Audit Scope:** `360px` & `1280px` (Light & Dark), comparing against `docs/screenshots/before/`.

## Findings & Fixes
| Screen / Layer | Issue Observed | Severity | Fix |
| :--- | :--- | :---: | :--- |
| **Design Tokens (`index.css`, `design-system.md`)** | Primary accent was Electric Indigo (`#4F46E5` / `#6366F1`), which feels generic/AI-template rather than a warm Indian ticketing brand. | High | Switch `--accent-primary` to **Crimson Rose** (`#E23758` light / `#F04D6D` dark, hover `#C92A49`; distinct from BookMyShow's `#F84464`). |
| **Event & Attraction Detail (`EventDetailPage`, `AttractionDetailPage`)** | Category badges and metadata icons used `bg-indigo-500` and `text-indigo-300`. | Medium | Replace with `bg-primary text-primary-foreground` and `text-rose-300` so badges & icons match the warm red-pink brand accent. |
| **Virtual Waiting Room (`WaitingRoomPage`)** | Progress bar, queue pill, and CTA buttons hardcoded `bg-indigo-600` / `text-indigo-600`. | High | Replace with semantic `bg-primary` / `text-primary` tokens and `tabular-nums` on position & ETA countdowns. |
| **Venue Detail (`VenueDetailPage`)** | Section color fallback used `#4f46e5`. | Low | Update fallback to `#E23758`. |
| **UI Style Guide (`DevUiPage`)** | Referenced "Primary Indigo" and Electric Indigo copy. | Low | Update swatch label & copy to "Primary Crimson Rose (`#E23758`)". |
| **Typography & Numeric Alignment** | Prices, hold timers, and KPI counts benefit from strict `font-variant-numeric: tabular-nums`. | Medium | Add `.tabular-nums` utility enforcement on price tags, countdowns, and analytics KPIs. |

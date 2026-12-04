# ShowPass Frontend UI State & Reviews

## Phase 1 UI Review — Foundation, Discovery, Auth & Event Pages

**Reviewed Viewports:** `360x800` (Mobile), `768x1024` (Tablet), `1280x800` (Desktop Light & Dark)

### Design & Visual Quality Verification
- **8px Spacing Grid & Typography Hierarchy:** Verified across Home, Explore, Event Detail, and `/dev/ui`. `Plus Jakarta Sans` (`font-display`) headlines scale cleanly from `text-2xl` (mobile) to `text-4xl` (desktop hero) over `Inter` body text and tabular INR (`₹`) pricing.
- **Single Brand Accent + Contrast:** Electric Indigo (`#4F46E5` light / `#6366F1` dark) acts as the sole primary CTA & active-control hue paired with deep navy header `#0F172A`, green `#16A34A` availability, and amber `#F59E0B` high-demand/filling-fast accents. Dark mode (`#090D16` canvas, `#111827` surface cards, `#F8FAFC` text) verified crisp after theme-switch transition tuning (`transition-[transform,box-shadow,border-color]`).
- **Complete Interactive States:** Loading skeletons (`PosterCardSkeleton`, section placeholders), error states with retry CTA, empty states with reset/category suggestions, toast feedback (`aria-live="polite"`), optimistic favorite hearts (`aria-pressed`), and `StatusBanner` countdowns all implemented.
- **Original Vector Poster Artwork:** All 72 events and 26 attractions render deterministic gradient SVG artwork served by `/api/v1/assets/posters/{slug}.svg` (`200 OK`, `image/svg+xml`).
- **Accessibility & Modern Web Guidance Compliance:**
  - Native `<dialog>` (`showModal()`, `closedby="any"`, `overscroll-behavior: contain`) powers `AuthModal`, `CityPickerModal`, and `Sheet`.
  - Sign-in/sign-up forms use visible `<label>` bindings, `autocomplete="username"` / `current-password` / `new-password`, `aria-pressed` password reveal toggle, password strength indicator, and no disabled paste.
  - Header search wrapped in semantic `<search><form>` with live debounced `aria-expanded` suggestions grouped by Events / Artists / Venues.
  - Verified zero horizontal scroll (`scrollWidth <= innerWidth`) on both `360x800` mobile and `768x1024` tablet via Playwright.

### Visual Audit Screenshots
- [home-desktop-light.png](screenshots/home-desktop-light.png) (`1280px` full-page light mode home feed & shelves)
- [home-desktop-dark.png](screenshots/home-desktop-dark.png) (`1280px` dark mode home hero & category tiles)
- [home-mobile-360.png](screenshots/home-mobile-360.png) (`360px` mobile header, hero, and bottom nav bar)
- [explore-tablet-768.png](screenshots/explore-tablet-768.png) (`768px` tablet filtered catalog & chips)
- [event-detail-desktop.png](screenshots/event-detail-desktop.png) (`1280px` blurred hero, status banner, ticket limit notice, date pills, and map)
- [dev-ui.png](screenshots/dev-ui.png) (`/dev/ui` design system tokens & component workbench)

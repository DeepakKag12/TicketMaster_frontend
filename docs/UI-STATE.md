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

---

## Phase 2 UI Review — Interactive Seat Map, Holds & Live Sync

**Reviewed Viewports:** `360x800` (Mobile) and `1280x800` (Desktop)

### Design & Visual Quality Verification
- **Interactive SVG Seat Map (`SeatCanvasSvg`):** Crisp curved stage indicator, distinct price-level section outlines, aisle gap (`gridX=7`), accessible wheelchair icons, hover tooltip (`Pavilion VIP • Row A, Seat 9 • ₹8,999`), zoom/pan controls (`-`, `100%`, `+`, reset), and section-level virtualization for venues exceeding `1,200` seats.
- **Hold Countdown & Persistence:** `HoldCountdownBanner` displays live `10:00` countdown with summary (`Pavilion VIP (A-5), Pavilion VIP (A-9) • Subtotal ₹17,998`) and `Release Seats` CTA, surviving full page reload cleanly.
- **Seat Tray & Sticky Mobile Bar:** Right-hand `SeatTraySidebar` offers `Seat Map`, `Best Seats`, and `GA Zones` tabs, quantity selector (`1–4`), itemized removal, and tabular subtotal; sticky bottom bar keeps primary CTA reachable on both `1280px` and `360px` without horizontal overflow.
- **Live Sync Indicator:** Header `Live Sync` badge confirms STOMP `/ws` connection with 5s polling fallback.

### Visual Audit Screenshots
- [seatmap-selected-desktop.png](screenshots/seatmap-selected-desktop.png) (`1280px` selected seats in SVG map + right tray + sticky bottom bar)
- [seatmap-hold-desktop.png](screenshots/seatmap-hold-desktop.png) (`1280px` active 10:00 hold banner + green-locked seats + confirmation toast)
- [seatmap-mobile-360.png](screenshots/seatmap-mobile-360.png) (`360px` mobile header, quantity picker, hold banner, and sticky checkout bar with zero horizontal overflow)

---

## Phase 3 UI Review — Virtual Waiting Room, Pricing & Promos

**Reviewed Viewports:** `1280x800` (Desktop)

### Design & Visual Quality Verification
- **Virtual Waiting Room (`WaitingRoomPage`):** Displays queue position (`#1`), estimated wait (`5s`), batch cadence (`25 every 5s`), animated progress bar, explicit "Please do not refresh or open multiple tabs" banner, STOMP live admission subscription + 4s polling fallback, and `Admit Me Now (Demo)` control.
- **Itemized Pricing & Promo Sidebar (`PricingBreakdownPanel`):** Renders pre-hold live quote and post-hold snapshotted breakdown (`Tickets`, `High-Demand Pricing (+15%)` surge badge when triggered, `Convenience Fee (10%)`, `Venue Facility Charge`, `Order Processing Fee`, `GST (18% on Fees)`, `Promo (WELCOME10) −₹500`, and `All-in Total`), plus inline promo validation errors (`EXPIRED20`).

### Visual Audit Screenshots
- [waiting-room-desktop.png](screenshots/waiting-room-desktop.png) (`1280px` high-demand virtual waiting room card with position, ETA, progress bar, and notice)
- [pricing-promo-desktop.png](screenshots/pricing-promo-desktop.png) (`1280px` active hold with itemized fees, GST, and `WELCOME10` −₹500 promo discount)

---

## Phase 4 UI Review — Checkout, Payments, Rotating QR Tickets, Refunds, Transfer & Resale

**Reviewed Viewports:** `1280x800` (Desktop)

### Design & Visual Quality Verification
- **Checkout (`CheckoutPage`):** Displays itemized order summary (`PricingBreakdownPanel`), active hold countdown banner, attendee contact form, double-submit-safe `Idempotency-Key` payment flow (`Pay Now`), and retryable failure handling (`card_declined`).
- **Order Confirmation (`OrderConfirmationPage`):** Shows confirmed order number, itemized paid total, ticket cards, PDF pass download, and direct link to `/tickets`.
- **My Tickets & Rotating QR (`MyTicketsPage`, `RotatingQrModal`):** Displays active/transferred/resold/cancelled tickets, 30-second HMAC-TOTP rotating QR code (`qrcode.react`) with live `TTL` countdown (`4s`/`30s` window), PDF ticket download, self-service refund eligibility, email transfer initiation, and capped resale listing (`<= 115%` face value).
- **Transfer & Resale (`TransferAcceptPage`, `ResaleMarketplacePage`):** Supports tokenized transfer claim/decline and browsing/purchasing capped fan-to-fan resale listings.

### Visual Audit Screenshots
- [checkout-desktop.png](screenshots/checkout-desktop.png) (`1280px` checkout route after `Proceed to Checkout`)
- [my-tickets-qr-desktop.png](screenshots/my-tickets-qr-desktop.png) (`1280px` My Tickets rotating QR modal showing live HMAC-TOTP QR payload and countdown)

---

## Phase 5 UI Review — Organizer Studio, Gate Scanner PWA & Admin Console

**Reviewed Viewports:** `1280x800` (Desktop)

### Design & Visual Quality Verification
- **Organizer Studio (`/organizer`):** Role-gated for `ORGANIZER`/`ADMIN`, displaying KPI metrics (`Tickets Sold`, `Gross Revenue`, `Active Holds`, `Checked In`), `Recharts` section sales bar chart, showtime scheduling, CSV report export, presale stage creation, and gate scanner staff assignment.
- **Gate Scanner PWA (`/scanner`):** Role-gated for `SCANNER`/`ORGANIZER`/`ADMIN`, supporting online rotating QR (`SP1.<ticketId>.<window>.<sig>`) and manual ticket-code verification, color-coded entry status cards (`VALID`, `ALREADY_USED`, `INVALID`/`EXPIRED`/`CANCELLED`), offline IndexedDB manifest prefetch, and queued offline scan reconciliation.
- **Admin Console (`/admin`):** Role-gated for `ADMIN`, displaying platform KPIs (`Users / Organizers`, `Total Events`, `Confirmed GMV`, `Audit Events`), organizer approval/suspension, event moderation, and filterable immutable audit logs.

### Visual Audit Screenshots
- [organizer-desktop.png](screenshots/organizer-desktop.png) (`1280px` Organizer Studio KPIs & Recharts section analytics)
- [scanner-desktop.png](screenshots/scanner-desktop.png) (`1280px` Gate Scanner PWA online/offline mode & manifest controls)
- [admin-desktop.png](screenshots/admin-desktop.png) (`1280px` Admin Console overview, organizer moderation & audit trail)

---

## Phase 6 UI Redesign — BookMyShow-Style Crimson Rose Polish

**Reviewed Viewports:** `360x800` & `1280x800` (Light & Dark)

### Design & Visual Quality Verification
- **Original Warm Red-Pink Accent:** Replaced Electric Indigo (`#4F46E5`) with **Crimson Rose** (`#E23758` light / `#F04D6D` dark, hover `#C92A49`; distinct from BookMyShow's `#F84464`) across CSS tokens, `HeroCarousel`, `WaitingRoomPage`, `EventDetailPage`, `AttractionDetailPage`, `VenueDetailPage`, and `DevUiPage`.
- **Before / After Audit:** Documented in [ui-redesign-audit.md](ui-redesign-audit.md) with `before/` and `after/` Playwright screenshots at `360px` & `1280px` (light & dark).
- **Zero Horizontal Overflow & WCAG AA Contrast:** `#FFFFFF` on `#E23758` (`4.74:1`) and `#141722` on `#F5F5F7` (`16.8:1`) meet WCAG AA contrast requirements.

### Before / After Screenshots
- `docs/screenshots/before/{home,explore,resale}-{360,1280}-{light,dark}.png`
- `docs/screenshots/after/{home,explore,resale}-{360,1280}-{light,dark}.png`

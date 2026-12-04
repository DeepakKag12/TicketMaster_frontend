# ShowPass Design System

- **Theme Strategy:** Light mode first (`#F5F5F7` canvas, `#FFFFFF` cards, `#1A1D29` charcoal-navy header), with a full dark mode (`#0B0D14` canvas, `#131622` surface) driven by `<meta name="color-scheme">` and CSS `light-dark()` + `prefers-color-scheme` fallback.
- **Primary Accent:** **Crimson Rose** (`#E23758` light / `#F04D6D` dark, hover `#C92A49` — distinct original hex, not `#F84464`) — reserved for main booking CTAs, active tabs, and focus rings.
- **Semantic Status Colors:** Emerald (`#16A34A`) for selected seats & success, Amber (`#F59E0B`) for filling-fast / warnings, Red (`#DC2626`) for errors/destructive states — always paired with Lucide icons and labels.
- **Typography:** `Plus Jakarta Sans` (display headings) + `Inter` (UI/body).
- **Layout & Geometry:** 8px spacing grid, `1280px` max container width, `14px` card border radius (`12–16px`), subtle 1px borders and light shadows.
- **Motion:** 150–250ms `ease-out`, strictly honoring `@media (prefers-reduced-motion: reduce)`.

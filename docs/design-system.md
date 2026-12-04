# ShowPass Design System

- **Theme Strategy:** Light mode first (`#F4F6F9` canvas, `#FFFFFF` cards, `#0F172A` navy header), with a full dark mode (`#090D16` canvas, `#111827` surface) driven by `<meta name="color-scheme">` and CSS `light-dark()` + `prefers-color-scheme` fallback.
- **Primary Accent:** Electric Indigo (`#4F46E5` light / `#6366F1` dark) — reserved exclusively for main CTAs and focus rings (never BookMyShow's pink/red).
- **Semantic Status Colors:** Emerald (`#16A34A`) for selected seats & success, Amber (`#F59E0B`) for filling-fast / warnings, Red (`#DC2626`) for errors/destructive states — always paired with Lucide icons and labels.
- **Typography:** `Plus Jakarta Sans` (display headings) + `Inter` (UI/body).
- **Layout & Geometry:** 8px spacing grid, `1280px` max container width, `14px` card border radius (`12–16px`), subtle 1px borders and light shadows.
- **Motion:** 150–250ms `ease-out`, strictly honoring `@media (prefers-reduced-motion: reduce)`.

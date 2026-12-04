# External UI Components & Sources

> Every external UI component used in ShowPass frontend: component name, source URL, license, and local modifications.

| Component / Library | Source / Package | URL | License | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `Button`, `Badge`, `Card`, `Input`, `Skeleton`, `Avatar`, `EmptyState`, `ErrorState`, `PosterCard`, `SectionCarousel` | shadcn/ui patterns + `class-variance-authority` + `@radix-ui/react-slot` | https://ui.shadcn.com/docs | MIT | Styled with original ShowPass Electric Indigo CSS variables (`--accent-primary`, `--bg-surface`, `--bg-header`), subtle elevation shadows, and INR currency formatting. |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | Radix UI Primitives (`@radix-ui/react-tabs`) | https://www.radix-ui.com/primitives/docs/components/tabs | MIT | Styled to match `--bg-surface-muted` pill strip and focus-visible primary ring. |
| `Tooltip`, `TooltipProvider`, `TooltipTrigger`, `TooltipContent` | Radix UI Primitives (`@radix-ui/react-tooltip`) | https://www.radix-ui.com/primitives/docs/components/tooltip | MIT | Popover-styled elevated tooltip with smooth fade-in. |
| `Modal` & `Sheet` | Native HTML `<dialog>` (`showModal()` + `closedby="any"` + backdrop pointer handlers) | https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog | Standard Web API | Guided by `modern-web-guidance` (`dialog` guide); includes `overscroll-behavior: contain` and sticky sheet header. |
| Icons | `lucide-react` | https://lucide.dev | ISC | Consistent `1.5px` stroke geometric UI icons paired with `aria-hidden="true"` when decorative. |
| `VenueMap` | `leaflet` + OpenStreetMap Tiles | https://leafletjs.com | BSD-2-Clause | Custom inline SVG `L.divIcon` marker (`#4f46e5`) so marker rendering never breaks on Vite asset paths; DOM-node popup binding avoids string HTML interpolation. |
| Typography | `Plus Jakarta Sans` + `Inter` (Google Fonts) | https://fonts.google.com | OFL-1.1 | Loaded in `index.html` with `preconnect` hints; mapped to `font-display` and `font-sans` tokens. |
| `SeatCanvasSvg`, `HoldCountdownBanner`, `ExpiredHoldModal`, `SeatTraySidebar` | Original ShowPass Implementation (`@stomp/stompjs`) | https://stomp-js.github.io | Apache-2.0 (`@stomp/stompjs`) | Custom SVG seat map built in-house (zero third-party seat map libraries): curved stage, zoom/pan/pinch, virtualization for 10,000+ seats, ARIA keyboard roving navigation, and server-synced countdown timer. |

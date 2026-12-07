# CraveBite: Restaurant Online Ordering (Angular 14 + PrimeNG PWA)

A mobile-first restaurant ordering Progressive Web App. Customers can browse the menu, search and filter dishes, view dish details, manage a cart, choose delivery or pickup, check out and get an order confirmation. It is fully frontend: mock data, Angular services and LocalStorage, with no backend.

| | |
|---|---|
| **Live app** | _add your deployed URL here_ |
| **Repository** | _add your public GitHub URL here_ |
| **Stack** | Angular 14.2 · PrimeNG 14 (Lara theme, re-skinned) · PrimeIcons · RxJS · Angular Service Worker |

---

## User journey

| # | Step | Where / how |
|---|------|-------------|
| 1–2 | Open the app, view the home page | `/`: hero search, swipeable categories, popular-dish carousel, promo |
| 3 | Navigate to the menu | Bottom tab bar (phones) or header nav (desktop), or any "Explore" link |
| 4 | Browse categories | Category pills on `/menu`, also linked from the home tiles (`?category=Pizza`) |
| 5 | Search for a dish | Debounced search on `/menu` (matches name, description and ingredients) and on the home hero, plus Veg / Non-veg and rating (4.5+, 4.8+) filter chips |
| 6 | View dish details | Tap a dish: **bottom sheet** on phones, centred dialog on desktop (PrimeNG Dialog). Deep-linkable via `?item=<id>`; the phone back button closes it |
| 7 | Add to cart | "Add" on a card or in the detail sheet; the button becomes a quantity stepper and a toast confirms |
| 8 | Increase / decrease quantity | Steppers on cards, in the detail sheet and in the cart; removing offers **Undo** |
| 9 | View cart & order summary | `/cart`: line items, bill details and a free-delivery progress bar |
| 10 | Proceed to checkout | Sticky "Checkout" bar on phones, sidebar button on desktop |
| 11 | Enter customer & delivery info | Reactive form with validation, correct mobile keyboards and autocomplete; focuses the first invalid field |
| 12 | Choose Delivery or Pickup | PrimeNG SelectButton. Pickup hides the address and waives the delivery fee |
| 13 | Review the final amount | Live bill (item total, delivery, 5% GST); the total also appears on the Place order button |
| 14 | Place the order | Saved to LocalStorage, cart cleared |
| 15 | Order confirmation | `/confirmation`: order number, ETA, address or pickup point, itemised bill |

Extras: cart persists across reloads and stays in sync across browser tabs; checkout is prefilled from your previous order; filters live in the URL, so refresh and back work as expected.

## Mobile-first UI/UX

- **Styles are written for phones first.** Base CSS targets a ~360px screen, and `@include up(sm | md | lg)` adds tablet (600/768px) and desktop (1024px) layouts. See `src/styles/_mixins.scss`.
- **App-style navigation**: a bottom tab bar with a cart badge, a floating "View cart" bar, a sticky filter toolbar (on phones the search slides under the header while the diet/rating chips and category pills stay pinned), swipeable carousels and a bottom-sheet detail view.
- **Touch and readability**: tap targets of 40–48px, at least 12px for any text (16px in form fields so iOS doesn't zoom), `env(safe-area-inset-bottom)` for notched phones, and `touch-action: manipulation`.
- **Accessibility**: semantic landmarks, a skip link, labelled controls, `aria-live` result counts, visible `:focus-visible` rings, AA-contrast action colour and `prefers-reduced-motion` support.
- **Performance**: see [Performance](#performance) below.

## Performance

Measured with Lighthouse 9 (mobile: simulated slow 4G, 4× CPU slowdown), median of 3 runs, before → after the optimisation pass:

| Page | Score | Largest Contentful Paint | Page weight |
|---|---|---|---|
| Home | 77 → 84 | 4.9 s → 3.6 s | 619 KB → 361 KB |
| Menu | 78 → 84 | 4.6 s → 3.7 s | 550 KB → 256 KB |
| Cart | 84 → 87 | 3.7 s → 3.3 s | 302 KB → 256 KB |

Accessibility, Best Practices, SEO and PWA all score 100.

- **Less code and CSS up front.** Routes are lazy-loaded and preloaded once the app is idle. Each page loads only the PrimeNG widgets it renders: dish UI on home/menu, bill summary on cart/checkout/confirmation, form controls only where there are forms. The PrimeNG theme and icon CSS are reduced at build time to the rules the app can use (194 KB → 32 KB; `scripts/build-vendor-css.js` runs automatically before `start`/`build`).
- **Images.** Every photo is requested at the size and shape it's displayed. Phones get square 112px thumbnails for list rows, and the hero is art-directed: a wide crop on phones, a near-square crop on desktop. The home hero is preloaded from `index.html` before Angular starts. Off-screen images are lazy-loaded, and a broken photo falls back to a placeholder.
- **Data.** The menu is `src/assets/data/menu.json` (a stand-in for an API). It's preloaded alongside the scripts, cached by the service worker, and indexed once at startup (by id, by category, and a normalised search string per dish).
- **Runtime.** `OnPush` everywhere, `trackBy` on every list, and no scroll listeners: infinite scroll uses an `IntersectionObserver` outside Angular's zone. Sticky and fixed bars don't use `backdrop-filter`, which costs a re-blur on every scroll frame on budget phones.

### Large menus

The menu page renders dishes in batches of 24 and adds the next batch as the end of the list approaches. A "Show more dishes" button is there for keyboard users. Search matches every word in any order and ignores accents ("jalapenos" finds "jalapeños"). Going back to the menu restores both the list length and the scroll position.

Stress test with generated menus (4× CPU slowdown, phone viewport). "Before" renders every dish at once, as the original code did:

| | 2,000 dishes: before → after | 10,000 dishes: before → after |
|---|---|---|
| Menu ready | 11.8 s → 1.3 s | 41.6 s → 1.7 s |
| Clear the search (re-render full list) | 7.1 s → 0.14 s | 29.7 s → 0.14 s |
| Tap "Add" (to next frame) | 403 ms → 80 ms | 1,541 ms → 81 ms |
| DOM elements | 50,691 → 801 | 252,690 → 801 |
| JS heap | 28 MB → 6 MB | 119 MB → 12 MB |

Search is 3.4× faster per query on 10,000 dishes (2.0 ms → 0.6 ms), after a one-off 25 ms index build. Beyond a few thousand dishes the download of `menu.json` itself becomes the cost (10,000 dishes ≈ 4 MB raw), and search and paging should move to a server API.

## Progressive Web App

- `manifest.webmanifest`: name, theme colours, standalone display, 192/512 **and maskable** icons, and app shortcuts (Menu, Cart).
- Angular Service Worker (`ngsw-config.json`):
  - pre-caches the app shell
  - caches fonts
  - caches food images (from Unsplash) with a performance strategy
  - the menu, cart and checkout keep working offline
- In-app **install button** (via `beforeinstallprompt`), an **"update available"** toast with Reload, and an **offline banner**.
- iOS support: `apple-touch-icon`, `apple-mobile-web-app-*` meta tags, `viewport-fit=cover`.

> The service worker runs only in production builds (`npm run build:prod`). `ng serve` doesn't register it.

## Architecture

```
src/app
├── core/                       # app-wide, framework-agnostic logic (singletons)
│   ├── data/                   # restaurant details (address, phone, hours)
│   ├── models/                 # Food, CartItem, OrderTotals, PlacedOrder…
│   ├── services/               # Food, Cart, Order, Storage, Notification, Pwa
│   └── utils/                  # pricing (fees, tax, ETA), scrolling, structured data
├── shared/                     # reusable standalone UI, imported one by one where used
│   ├── components/             # food-card, food-detail-dialog, quantity-stepper, order-summary,
│   │                           # restaurant-info, page-hero, empty-state, veg-mark
│   ├── directives/             # in-viewport (infinite scroll), image fallback
│   └── pipes/                  # price (₹), compactCount (1.2k), imgSize / imgSrcset (responsive, cropped images)
├── pages/                      # one lazily loaded standalone component per route
│   ├── home/  menu/  cart/  checkout/  confirmation/
├── app.component.*             # shell: header, tab bar, cart bar, toast, offline banner
├── app.config.ts               # providers: router, animations, service worker, app initialisers
└── app.routes.ts               # routes (loadComponent + page titles)
src/main.ts                      # bootstrapApplication(AppComponent, appConfig)
src/assets/data/menu.json        # the menu (mock API response)
scripts/build-vendor-css.js      # trims PrimeNG/PrimeIcons CSS to what the app uses
```

- **Standalone, no NgModules** (Angular 14.2 standalone APIs): `bootstrapApplication`, `provideRouter` with `withPreloading`/`withInMemoryScrolling`, `provideAnimations`, and `loadComponent` routes. Every component, directive and pipe is standalone and imports exactly what its template uses (e.g. `NgIf`, `AsyncPipe`, `RouterLinkWithHref`, PrimeNG's `ButtonModule`), so each page chunk carries only its own dependencies.
- **Dependency injection** uses `inject()`, not constructor parameters. Imports use the `@core/*` and `@shared/*` path aliases.
- **Change detection**: every component is `OnPush` and reads data through the `async` pipe. The few imperative updates (dialog visibility, the checkout button after a failed navigation) call `markForCheck()`.
- **State**: `CartService` keeps a `BehaviorSubject` and exposes derived streams (`items$`, `totals$`, `itemCount$`, `quantities$`). Updates are immutable. Only `{id, quantity}` is persisted, so prices always come from the current menu.
- **Pricing** lives in one pure function, `calculateTotals(items, orderType)`, used by the cart, checkout, order creation and confirmation.
- **Presentational vs. container**: shared components are `OnPush` and work through `@Input`/`@Output`. Pages handle routing and services.
- **PrimeNG**: Button, InputText, InputTextarea, SelectButton, Dialog, Toast, Tag, Chip, ProgressBar. The Lara theme is re-coloured to the brand in `src/styles.scss`.

## Getting started

Requirements: **Node.js 14.15+ or 16.10+** (Angular 14's supported range) and npm.

```bash
npm install
npm start               # dev server at http://localhost:4200
npm run build:prod      # production build (with service worker) -> dist/cravebite
```

To try the PWA locally, serve `dist/cravebite` over `localhost` with any static server that falls back to `index.html`, for example `npx http-server dist/cravebite -p 8080 --proxy "http://localhost:8080?"`.

## Deployment

The app is a static site. Unknown routes must fall back to `index.html`.

- **Netlify**: `netlify.toml` is included (build command, publish dir, SPA redirect, no-cache headers for the service worker). For drag-and-drop deploys, `dist/cravebite/_redirects` is generated by the build.
- **Vercel**: `vercel.json` is included (build command, output dir, SPA rewrite). If the platform's Node version is newer than 16, Angular 14 prints an "unsupported Node version" warning but still builds.
- **Other static hosts**: deploy `dist/cravebite` and configure a rewrite of all paths to `/index.html`. Serve `ngsw-worker.js` and `ngsw.json` with `Cache-Control: no-cache`.

## Restaurant details

The restaurant's name, full address (street, landmark, area, city, PIN), phone, email and opening hours live in one file, `src/app/core/data/restaurant.data.ts`. Everything else is derived from it:

- header location pill (links to Google Maps)
- footer "Visit us", "Get in touch" and "Opening hours" columns
- pickup details at checkout and on the confirmation page
- "Need help with your order?" contact block
- schema.org `Restaurant` structured data added to the page `<head>` for search engines

The values in the repo are sample data. Replace them with the real restaurant's details before going live.

The dishes and categories live in `src/assets/data/menu.json`. Dish `image` values are Unsplash photo URLs without query parameters; the app adds size and crop parameters itself.

## Notes

- Orders are stored only in the browser, and no payment is taken (pay on delivery/pickup).
- Food photos are from [Unsplash](https://unsplash.com). They need a connection the first time, then they're cached by the service worker.

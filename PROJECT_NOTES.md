# CraveBite: Project Notes

Working notes for the *Software Engineer Technical Assessment: Restaurant Online Ordering Application*. They record what the brief asks for, how the app meets it, decisions taken, lessons learned while building it, and what is still left before submission.

> The user-facing README is [`README.md`](README.md). This file is the internal log.

---

## 1. Assessment requirements (from the brief)

| Area | Requirement |
|---|---|
| Technology | Angular 13–15 |
| UI framework | PrimeNG (preferred) |
| App type | Progressive Web App |
| Primary focus | **Mobile-first** responsive design: designed for phones first, then adapted for tablet and desktop. "One of the most important evaluation criteria." |
| Pages | Home, Menu, Shopping Cart, Checkout |
| Backend | None required. Mock JSON data, Angular services and LocalStorage are allowed. |
| Look & feel | Like a modern food-ordering mobile app, not a traditional desktop website |
| Evaluated on | Clean UI/UX, reusable components, responsive layouts, proper Angular architecture, performance, quality of the mobile experience, code structure, working functionality |
| Source code | Public GitHub repository |
| Hosting | Deployed to a public URL, testable without running locally |
| Submission | Full name, public GitHub repo URL, live application URL |

### Required user journey (all 15 steps must work)

1. Open the app
2. View the home page
3. Navigate to the menu
4. Browse food categories
5. Search for a food item
6. View food item details
7. Add items to the cart
8. Increase / decrease quantities
9. View cart and order summary
10. Proceed to checkout
11. Enter customer and delivery information
12. Select Delivery or Pickup
13. Review the final order amount
14. Place the order
15. Receive an order confirmation

---

## 2. Status: how each requirement is met

| Requirement | Status | Implementation |
|---|---|---|
| Angular 13–15 | ✅ | Angular 14.2, strict TypeScript, strict templates |
| PrimeNG | ✅ | Button, InputText, InputTextarea, SelectButton, Dialog, Toast, Badge, Tag, Chip, ProgressBar. Lara theme re-coloured in `src/styles.scss` |
| PWA | ✅ | Manifest (192/512 + maskable icons, shortcuts), Angular service worker, offline menu/cart, image and font caching, install button, update toast, offline banner |
| Mobile-first | ✅ | Base styles for phones; `up(sm/md/lg)` mixins (600/768/1024px) in `src/styles/_mixins.scss`. Bottom tab bar, floating cart bar, bottom-sheet details, swipeable rows, 40–48px tap targets, text ≥12px, inputs 16px |
| Home page | ✅ | Hero search, categories, popular-dish carousel, promo, footer with restaurant details |
| Menu page | ✅ | Sticky toolbar: search, Veg / Non-veg and rating (4.5+ / 4.8+) chips, category pills; filters stored in the URL (`?search=`, `?category=`, `?diet=veg` or `nonveg`, `?rating=4.5` or `4.8`) |
| Cart | ✅ | Steppers, remove with Undo, bill details, free-delivery progress, sticky checkout bar on phones |
| Checkout | ✅ | Reactive form with validation, mobile keyboards/autocomplete, Delivery/Pickup, live totals, prefilled from last order |
| Journey steps 1–15 | ✅ | Verified end-to-end in headless Chrome (see §5) |
| Reusable components | ✅ | `shared/`: food-card, food-detail-dialog, quantity-stepper, order-summary, restaurant-info, page-hero, empty-state, veg-mark; price/image pipes; in-viewport and image-fallback directives |
| No backend | ✅ | `src/assets/data/menu.json` (mock API) + `core/data/restaurant.data.ts`, services, LocalStorage |
| Performance | ✅ | Optimisation pass done, see §3a. Lighthouse mobile 84/84/87 (home/menu/cart); a11y, best practices, SEO and PWA all 100 |
| Public GitHub repo | ⏳ | **Not done.** The folder is not a git repo yet (git work was deliberately left to the user) |
| Public live URL | ⏳ | **Not done.** Netlify/Vercel configs are ready |
| Submission form | ⏳ | Full name, repo URL, live URL |

---

## 3. Architecture at a glance

```
src/app
├── core/          data (restaurant), models, services (Food, Cart, Order,
│                  Storage, Notification, Pwa), utils (pricing, scroll, structured-data)
├── shared/        reusable standalone OnPush components, pipes, directives (no NgModules)
├── pages/         one lazily loaded standalone component per route (loadComponent)
├── app.component  shell: header, tab bar, cart bar, footer, toast, offline banner
├── app.config.ts  bootstrap providers: provideRouter, provideAnimations, service worker, initialisers
└── app.routes.ts  routes with page titles
```

Key decisions:

- **Single source of truth for prices:** `core/utils/pricing.ts`, using `calculateTotals(items, orderType)`. Free delivery from ₹499, delivery fee ₹39, 5% tax, max 20 per item. Pickup has no delivery fee.
- **Single source of truth for the restaurant:** `core/data/restaurant.data.ts` holds the name, full address, landmark, phone, email and hours. It drives the header, footer, pickup info, confirmation and schema.org JSON-LD. ⚠️ **Current values are sample data. Replace them before submitting.**
- **Cart storage:** only `{id, quantity}` is saved, so prices always come from the current menu. The old `{food, quantity}` format is still read. Tabs stay in sync via the `storage` event.
- **Dish details live in the URL** (`?item=<id>`), so they can be deep-linked and the phone back button closes the sheet.
- **Scroll handling is custom** (in `AppComponent`). Query-param changes keep the scroll position; route changes scroll to the top; back/forward restores the previous position.
- **Fully standalone (no NgModules).** `main.ts` calls `bootstrapApplication(AppComponent, appConfig)`. All 20 components, directives and pipes are `standalone: true` and import exactly what their templates use, so each lazy page chunk holds only its own dependencies. Routes use `loadComponent`. DI uses `inject()`. Imports use the `@core/*` and `@shared/*` aliases (`tsconfig.json`).
- **All 14 components are `OnPush`.** Data flows in through the `async` pipe. Imperative state changes outside template events call `markForCheck()` (detail dialog, checkout button reset).
- **Menu data is JSON, loaded at startup** (`APP_INITIALIZER` → `FoodService.load()`, preloaded by `index.html`, in the service worker's app-shell group). It's kept out of the JS bundle so it can grow without slowing startup, and a menu change doesn't invalidate the cached JS. All `FoodService` lookups stay synchronous.
- **Colours:** `--cb-primary #f45b35` is for accents. `--cb-action #cc3713` is used for buttons and orange text, because white on `#f45b35` fails WCAG AA contrast.
- **Food images** come from Unsplash, sized per screen via the `imgSize`/`imgSrcset` pipes. They load with `crossorigin="anonymous"` so the service worker can cache them; Unsplash sends `Access-Control-Allow-Origin: *`.

### 3a. Performance work (optimisation pass)

Measured with Lighthouse 9 mobile (median of 3 runs) plus real-Chrome CPU profiles and a stress test. Full tables are in the README's "Performance" section.

| Change | Why / effect |
|---|---|
| Split `SharedModule` into Shared / FoodUi / OrderUi; form modules only in menu + checkout | The home page's lazy JS went from 114 KB to 66 KB raw (no `@angular/forms`, no unused PrimeNG) |
| `scripts/build-vendor-css.js` trims PrimeNG theme + PrimeIcons to used classes | Global CSS 175 KB → 35 KB raw (18.5 → 6 KB gzipped). Verified pixel-identical on 24 screens and states |
| Menu moved to `assets/data/menu.json` + indexes in `FoodService` | Smaller main bundle; filter 3.4× faster; accent-insensitive, multi-word search |
| Menu renders in batches of 24 (`InViewportDirective`) | 10,000 dishes: ready 41.6 s → 1.7 s, add-to-cart 1.5 s → 81 ms |
| Images: exact crops via `imgSize`/`imgSrcset` aspect parameter, `<picture>` art direction, hero preload in `index.html` | Home LCP 4.9 s → 3.6 s; home page weight 619 KB → 361 KB |
| `appImgFallback` directive + replaced a dead photo (Loaded Nachos, Unsplash 404) | No broken images |
| `--cb-action` #d63c17 → #cc3713 and the menu's result count is now an `h2` | a11y 97 → 100 (contrast 4.48 → 4.91; heading order) |
| Removed `backdrop-filter` from sticky/fixed bars; `p-badge` → plain span | No per-frame re-blur while scrolling; `BadgeModule` out of the main bundle |
| `ngZoneEventCoalescing` / `ngZoneRunCoalescing` | Fewer change-detection runs per tap. **Removed by the standalone migration** (see lesson 22); Lighthouse showed no difference |
| Scroll restoration waits for `NgZone.onStable` and scrolls instantly | Fixed a bug the original code already had: Back to the menu landed mid-page (clamped), and every restore smooth-scrolled |
| Menu filter change jumps to the results heading if scrolled past it | You're no longer left beyond the end of the new, shorter list |
| "We couldn't load the menu" state when `menu.json` fails | Previously the page would have said "No dishes found" |

Tried and rejected: `initialNavigation: 'enabledBlocking'` (FCP 2.7 → 3.3 s, LCP 3.6 → 4.3 s).

Remaining Lighthouse items are structural: FCP of about 2.7 s on simulated slow 4G is the cost of client-side rendering (the next step would be server-side rendering or prerendering), and "unused JavaScript" of about 47 KB is mostly Angular/animations code in `main.js`.

---

## 4. Lessons learned (pitfalls hit in this project)

1. **`isDevMode()` in an NgModule decorator breaks Angular 14 production builds.** The decorator runs at import time, which locks dev mode, and then `enableProdMode()` in `main.ts` throws *"Cannot enable prod mode after platform setup"*, leaving a blank page. The original project had this bug. Use `environment.production` instead.
2. **PrimeIcons 6.0.1 is missing several icons**, including `pi-sparkles`, `pi-shop`, `pi-glass` and `pi-receipt`; they render blank. Check `node_modules/primeicons/primeicons.css` before using an icon.
3. **The PrimeNG Lara theme hard-codes indigo hex values** instead of CSS variables, so re-colouring means overriding each component's selectors (see `styles.scss`).
4. **Lara's `.p-dialog` has a transparent background**; only the header, content and footer are painted. Anything drawn on the dialog itself, such as the bottom-sheet drag handle, needs `background: #fff`.
5. **A PrimeNG Dialog only gets an accessible label when its built-in header is shown.** Escape-to-close needs `closable` to be true.
6. **PrimeNG 14 SelectButton has no `allowEmpty`.** In single mode, clicking the selected option does nothing, so the value never becomes null.
7. **Toasts:** a cleared toast stays clickable while it fades out. Keep the hide transition short (`hideTransitionOptions="100ms ease-in"`).
8. **Global `h1–h3 { color: ink }` overrides colour inherited from dark sections.** Headings on dark backgrounds (promo banner, footer) need an explicit `color: #fff`.
9. **A flex container splits text and inline elements into separate items.** Wrap mixed text and `<b>` in a `<span>`, or the layout breaks into columns.
10. **`scrollPositionRestoration: 'enabled'` scrolls to the top on query-param-only navigations** (filters, opening a dialog). It's handled manually instead.
11. **Text below 16px in inputs makes iOS Safari zoom** on focus.
12. **Field initialisers that read injected services** (`readonly x = this.service.y`) must come after the `inject()` field they use: class fields run top to bottom. (With `inject()` this no longer depends on `useDefineForClassFields`, unlike constructor parameter properties.)
13. **The Angular 14 production build inlines Google Fonts CSS**, so it needs network access at build time.
14. **Angular 14's router emits the `Scroll` event before the new page renders.** Scrolling then gets clamped to the old page height. Wait for `NgZone.onStable` first. (The original app had this bug on Back to the menu.)
15. **`html { scroll-behavior: smooth }` also animates programmatic scrolls**, including scroll restoration. Use `scrollTo({ behavior: 'instant' })` (helper in `core/utils/scroll.ts`). Toggling the inline style doesn't work because Chrome reads the cached computed style.
16. **Image binding order matters:** Angular applies bindings in template order, so put `[attr.loading]`/`[sizes]`/`[srcset]` before `[src]`, or the browser can start the wrong (eager or oversized) download.
17. **`primeng/api` contains a `PrimeIcons` table naming every icon**, so naive class scanning keeps all icons. The CSS script ignores entries the app doesn't reference.
18. **Unsplash photos can disappear (404).** Keep the image-fallback directive, and check the URLs when editing the menu.
19. **Lighthouse "Total Blocking Time" can rise when an app paints earlier**, because work moves to after first paint. Compare real CPU profiles before concluding there's a regression. Here, JavaScript time actually went down by about 9%.
20. **Lighthouse 9 + Chrome 158:** `/json/new` now needs `PUT`; Lighthouse 9 sends `GET` (needed a local patch to run it). Lighthouse 9 also misreports the async (`media="print"`) stylesheet as render-blocking.
21. **Rating chip thresholds follow the data.** Sample ratings sit between 4.6 and 4.9, so the usual "4.0+" chip would match every dish. The chips are 4.5+ and 4.8+ (`RATING_FILTERS` in `menu.component.ts`); revisit them if the menu changes. Unknown `diet`/`rating` URL values are ignored.
22. **Angular 14 `bootstrapApplication` can't configure the zone.** It always creates `NgZone` with default options, so `ngZoneEventCoalescing`/`ngZoneRunCoalescing` are lost. `provideZoneChangeDetection({ eventCoalescing: true })` only arrived in v16.
23. **Standalone pitfalls in Angular 14.2:**
    - **Router setup:** `provideRouter` only emits the router's `Scroll` events (used for Back scroll restoration) when `withInMemoryScrolling()` is added. `RouterModule.forRoot` included it implicitly.
    - **Router links:** `<a routerLink>` needs `RouterLinkWithHref`, not `RouterLink` (the two merged in v15).
    - **Attribute-only directives fail silently:** a static `routerLink="/x"`, `pButton` or `pInputText` without its import is just an ignored attribute, with no compile error. Check the rendered DOM.
    - **APIs that arrived later:** forms directives are not standalone yet, so import `ReactiveFormsModule`. `provideServiceWorker` is v15, so use `importProvidersFrom(ServiceWorkerModule.register(...))`.

---

## 5. How to verify

```bash
npm install
npm start                 # dev server at http://localhost:4200 (no service worker)
npm run build:prod        # production build -> dist/cravebite (with service worker)
```

During this session an automated end-to-end check ran against the production build in headless Chrome over the DevTools Protocol, using the `ws` package from `node_modules`. It covered:

- all 15 journey steps and deep links
- persistence after reload, Undo, validation, and the pickup fee being waived on carts under ₹499
- desktop layouts
- no text under 12px
- PWA: service worker active, app and images loading offline, manifest icons
- restaurant address in the footer, header, pickup panel, confirmation and JSON-LD
- no console errors

**Result: 72/72 checks passed**, including on the optimised build. The optimisation pass added:
- edge-case checks (9/9): infinite scroll, Show more, Back restoring list length and scroll position, broken image, menu load failure, accent-insensitive search
- a 2k/10k-dish stress test
- standalone migration: 72/72 regression, 10/10 edge cases, 17/17 filter checks; a development build was clicked through on phone and desktop with no NG0303/NG0304 (missing import) warnings; Lighthouse unchanged (home 85, menu 90)
- quick-filter checks (17/17): veg/non-veg/rating counts, combined with category, URL restore, Clear filters, invalid params ignored, sticky toolbar position on phone and desktop
- before/after pixel diffs

These scripts were kept in a temporary folder, not in this repo. Ask to have them added (for example as `e2e/`) if you want to re-run them.

Manual spot checks worth doing before submitting:

- [ ] Chrome DevTools → Lighthouse (mobile): PWA installable, Performance, Accessibility
- [ ] DevTools → Application → Manifest / Service Workers / "Offline" checkbox
- [ ] A real phone: install to the home screen, place an order offline

---

## 6. What's still needed (to-do before submission)

1. **Replace the sample restaurant details** in `src/app/core/data/restaurant.data.ts` (address, landmark, phone, email, hours). Optionally also the menu in `src/assets/data/menu.json`.
2. **Create the git repo:**
   - add a `.gitignore` with at least `node_modules/`, `dist/`, `.angular/`
   - `git init`, commit, push to a **public** GitHub repository
3. **Deploy.** Netlify is recommended: `netlify.toml` pins Node 16, sets the SPA redirect and adds no-cache headers for the service worker. Vercel works via `vercel.json`, but its newer Node may print an "unsupported Node version" warning (untested). Drag-and-drop deploys also work, because `dist/cravebite/_redirects` is generated.
4. **Fill in the README placeholders** at the top of `README.md`: live URL and repository URL.
5. **Run the manual checks** in §5 on the deployed URL (the service worker needs HTTPS or localhost).
6. **Submit:** full name, GitHub repo URL, live app URL.

### Optional improvements (not required by the brief)

- Unit tests for `pricing.ts`, `CartService` and `FoodService` (no test setup exists yet)
- Commit the end-to-end script to the repo
- Prerendering/SSR (Angular Universal) to cut first paint on slow networks below ~2.7 s
- Server-side search and paging if the menu ever grows past a few thousand dishes
- Upgrade to Angular 15 (still within the brief's 13–15 range) for longer Node support

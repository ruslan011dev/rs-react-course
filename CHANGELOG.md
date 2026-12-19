# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Router choice

- **Did:** Chose the routing library for the SPA. No implementation yet.
- **Options considered:** React Router vs TanStack Router. Criteria: nested layouts, params, search params, data-loading model, bundle/learning cost, pairing with later state/query choices. Reading: `docs/router.md` → Getting Started / API Reference; TanStack Router official docs.
- **Decision & justification:** React Router — «Это проверенный стандарт с огромной базой примеров, его проще и быстрее настроить под наши требования (вложенный Outlet, параметры поиска и страниц), меньше порог входа, и его очень удобно тестировать в Vitest через MemoryRouter».
- **Concepts explained:** Task structure (layout, URL-synced pagination, master-detail, search, About, 404); library paths as later stack pairings, without a recommended pick.
- **TODO:** URL schema, testing strategy, and E2E scope still open.

## 2026-12-18 — React Router mode

- **Did:** Chose how React Router will be configured. No implementation yet.
- **Options considered:** Data mode (route config, `RouterProvider`, optional loaders/actions) vs declarative mode (`BrowserRouter`, `Routes`, `Route`). Criteria: app size, where loading/error are handled, testability. Reading: `docs/router.md` → Getting Started; Router Provider; Browser Router; Installation Declarative Mode.
- **Decision & justification:** Declarative mode (`BrowserRouter`, `Routes`, `Route`) — «Для нашего каталога этот подход проще и нагляднее: маршруты описываются понятным JSX, загрузка данных идёт через привычные эффекты внутри компонентов».
- **Concepts explained:** Declarative mode describes routes as JSX and typically loads data inside page components; data mode can attach loaders/actions to routes. Both support nested layouts, `Outlet`, params, search params, and 404.
- **TODO:** Sketch routes/layout before installing the router. Testing strategy and E2E scope still open.

## 2026-12-18 — URL schema

- **Did:** Chose how pagination, search, and the selected character are represented in the URL. No implementation yet.
- **Options considered:** All state in query string; all state in path segments; mixed path + query. Criteria: shareable links, back/forward behavior, visible state always matching the URL. Reading: `docs/router.md` → Basic Routing (URL values) and Hooks (`useSearchParams`, `useParams`); `docs/TASK.md` Features 3–5.
- **Decision & justification:** Mixed schema — `page` and `search` in query params; character details via nested route `/character/:id`; close returns toward the list so the card can render beside the list through `<Outlet />`. «Так параметры поиска и пагинации не теряются при открытии/закрытии карточки, работают кнопки «Назад/Вперёд», и ссылку можно скопировать целиком».
- **Concepts explained:** Path params identify a nested resource; query params carry list filters. Closing a detail must keep the current `page`/`search` if those values are the source of truth. The page param must stay in the URL even by default.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-18 — Route and layout plan

- **Did:** Clarified full URLs and sketched the route/layout architecture. React Router is not installed yet; the student will write the first route skeleton.
- **Options considered:** Close-detail URL (`/` vs keeping query params); whether `/` should become `/?page=1`. Criteria: visible state matching the URL, shareable links, back/forward. Reading: `docs/TASK.md` Features 2–7; `docs/router.md` → Navigation and Outlet.
- **Decision & justification:** Close keeps query params (`/character/42?page=2&search=rick` → `/?page=2&search=rick`). First visit becomes `/?page=1`. Examples: `/?page=1`, `/?page=2`, `/?page=1&search=rick`, `/character/42?page=1&search=rick`, then back to `/?page=1&search=rick`. Layout: `RootLayout` with header/footer and page `<Outlet />`; catalog is two columns with a nested `<Outlet />` for `/character/:id`; `/about` and `*` for 404. `page`/`search` via `useSearchParams()`, character `id` via `useParams()`. List and details load in their own `useEffect`s with separate loaders and errors. «Пагинацию показываем только после загрузки данных, а кнопка закрытия деталей доступна всегда.»
- **Concepts explained:** Nested routes render child UI through the parent `Outlet`. Path params and search params are read with different hooks. The first implementation slice is routing only, without fetching.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — Route skeleton

- **Did:** Student wrapped `App` in `BrowserRouter`, added `RootLayout`, placeholder pages, and nested catalog routes. Reviewed in the browser: `/`, `/character/1`, `/character/2`, close, `/about`, unknown URL.
- **Options considered:** Nested layout with two `Outlet`s vs separate full-page detail. Criteria: Feature 2 and Feature 4, list staying visible beside details. Reading: `docs/router.md` → Navigation and Outlet.
- **Decision & justification:** Two `Outlet`s — «Первый Outlet в RootLayout переключает страницы верхнего уровня (Catalog, About, 404) под общей шапкой. А второй Outlet внутри каталога нужен для Master-Detail отображения: он рендерит карточку выбранного персонажа сбоку в правой колонке, при этом левая колонка со списком не исчезает и не перерисовывается».
- **Concepts explained:** Parent `Outlet` swaps top-level pages; nested catalog `Outlet` renders the selected character beside the list. Direct visit to `/character/:id` keeps the catalog route mounted.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — Smoke tests and formatting

- **Did:** Student ran `pnpm format:fix`, restored the `Character Catalog` heading, and wrapped the unit test in `MemoryRouter`. Lint, format, unit tests, and e2e smoke test passed.
- **Options considered:** Render `App` as-is vs wrap with `MemoryRouter`. Criteria: router hooks need a router context; Vitest renders `App` without `main.tsx`. Reading: React Router testing via `MemoryRouter`.
- **Decision & justification:** Wrap unit tests in `MemoryRouter` — «main.tsx выполняется только в реальном браузере при сборке. А unit-тесты запускаются через Vitest в jsdom и тестируют `<App />` напрямую в изоляции, поэтому BrowserRouter из main.tsx туда не попадает.»
- **Concepts explained:** `BrowserRouter` in `main.tsx` does not apply to isolated Vitest renders. `MemoryRouter` supplies an in-memory history for tests.
- **TODO:** Next slice: normalize `/?page=1`, keep query params on open/close, then paginate from the URL. Testing strategy and E2E scope still open.

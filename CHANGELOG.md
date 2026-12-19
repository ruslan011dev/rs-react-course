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
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — URL normalization plan

- **Did:** Student specified how `page` is normalized and how query params are preserved on open/close. Implementation not started yet.
- **Options considered:** Normalize `page` in `CatalogPage` vs layout/`App`; preserve query via `searchParams.toString()` vs dropping params; reset invalid `page` vs leaving a mismatched URL. Criteria: `page` belongs to the catalog, visible state matching the URL, shareable links. Reading: `docs/router.md` → URL values and `useSearchParams`.
- **Decision & justification:** Normalize in `CatalogPage` with `useEffect` + `setSearchParams(..., { replace: true })`. Character links and Close keep current query via `searchParams.toString()`. Invalid `page` (`abc`, `0`, non-integer) resets to `1` with `replace`. «пагинация нужна только каталогу — не стоит насильно вешать ?page=1 на страницы /about или 404»; «Так ни страница, ни будущий поиск не потеряются»; «чтобы адрес всегда совпадал с тем, что на экране.»
- **Concepts explained:** `CatalogPage` stays mounted on `/character/:id`, so catalog URL rules also apply while a detail is open. `replace: true` avoids extra history entries for normalization. `Link` `search` must match the router’s expected format.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — URL normalization implementation

- **Did:** Student normalized missing/invalid `page` in `CatalogPage`, preserved query on character links and Close, and pointed Catalog nav to `/?page=1`. Browser check: `/` → `/?page=1`; `/about` unchanged; `/character/42` → `/character/42?page=1`; open/close keep `page` and `search`.
- **Options considered:** Catalog nav to `/` vs `/?page=1`. Criteria: catalog always showing `page` in the URL. Reading: `useSearchParams`, URL values.
- **Decision & justification:** Catalog in the header goes to `/?page=1`. Open/close keep current query. Direct `/character/42` becomes `/character/42?page=1`.
- **Concepts explained:** Nested catalog route keeps `CatalogPage` mounted, so missing `page` is filled even on a detail URL. Query string must be copied onto character and Close links.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — Invalid page and format fixes

- **Did:** Student added `Number.isInteger(page)`, copies params with `new URLSearchParams(searchParams)`, and ran `pnpm format:fix`. Lint, format, and unit tests passed. Browser: `/?page=1.5` → `/?page=1`; `/?page=2&search=rick` stays intact.
- **Options considered:** Mutate current `searchParams` vs copy into a new `URLSearchParams`. Criteria: avoid mutating hook state; URL matching the visible page. Reading: `useSearchParams`.
- **Decision & justification:** Treat non-integers as invalid and reset to `page=1`; copy params before writing. Student reported `/?page=1.5` now resets to `/?page=1`.
- **Concepts explained:** `Number('1.5')` is a valid number but not a page index. Copying `URLSearchParams` avoids mutating the object returned by the router.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — List fetch plan

- **Did:** Student planned the catalog list fetch, types, loading/error UI, and URL-driven pagination. Implementation not started yet.
- **Options considered:** Fetch inside `CatalogPage` vs `src/api/rickAndMorty.ts`; pagination visible only after successful load; out-of-range page as API 404 vs clamping to last page. Criteria: Feature 3, testability, URL matching the visible page, race conditions. Reading: Rick and Morty API docs; Feature 3 in `docs/TASK.md`.
- **Decision & justification:** Types for `Character` and `CharactersResponse`. `fetchCharacters(page, search)` in `src/api/rickAndMorty.ts`. Effect depends on `page` and `search`, with cleanup. Catalog state: `characters`, `totalPages`, `loading`, `error`. Loading text «Loading characters...»; errors in the UI. Pagination only after successful load: Prev/Next and `Page X of Y`, updating `page` in the URL without dropping search. `page=999` shows «Page not found» and a reset to `/?page=1`. «Так код чище, компонент проще, и потом легко мокать в тестах.»
- **Concepts explained:** The list request is driven by URL params. Cleanup (`active = false` or `AbortController`) ignores stale responses. Pagination belongs in the URL, not only in component state.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — List fetch and pagination

- **Did:** Student added API types, `fetchCharacters`, `useCharacters`, `CharacterList`, and `Pagination`. Browser: page 1 loads, Next updates URL and list, last page disables Next, `/?page=999` shows «Page not found» and Back to page 1, opening a character keeps `page`.
- **Options considered:** Cleanup with `active = false` vs `AbortController`; loading as explicit state vs derived from query key. Criteria: stale responses must not overwrite newer data; pagination stays in the URL. Reading: Feature 3; Rick and Morty API.
- **Decision & justification:** Use `active = false` on cleanup — «если быстро нажать Next несколько раз, уйдут несколько параллельных запросов, и старый ответ может прийти позже нового. Флаг active = false при очистке помечает старый запрос неактуальным и не даёт ему перетереть свежие данные.»
- **Concepts explained:** A request key (`page` + `search`) lets loading be derived without treating a previous response as current. HTTP 404 from the list API is mapped to a page-not-found UI.
- **TODO:** `response.json()` is asserted as `CharactersResponse` rather than checked. Then plan the detail card fetch. Search UI, testing strategy, and E2E scope still open.

## 2026-12-19 — Lint function length

- **Did:** Raised Oxlint `max-lines-per-function` from the default 50 to 200 in `.oxlintrc.json`.
- **Options considered:** Keep the default 50 and split `CatalogPage`, or raise the limit in `.oxlintrc.json`. Criteria: whether the warning should stay strict; `pnpm lint` currently treats this as `warn`. Reading: Oxlint `max-lines-per-function`.
- **Decision & justification:** Set max to 200. Student asked to raise the limit; no separate reason beyond that request. Justification still owed.
- **Concepts explained:** The 50-line cap comes from the pedantic `max-lines-per-function` rule, not from TypeScript. The threshold is configured in `.oxlintrc.json`.
- **TODO:** Search UI, testing strategy, and E2E scope still open.

## 2026-12-19 — Character details plan

- **Did:** Student planned the detail card fetch, types, loading/error UI, and cleanup. Implementation not started yet.
- **Options considered:** Reuse list `Character` vs extend it; fetch in the page vs `fetchCharacterById`; hide Close while loading vs keep it always available. Criteria: Feature 4, URL query preserved on close, stale responses, 404 for unknown id. Reading: Feature 4 in `docs/TASK.md`; Rick and Morty character endpoint.
- **Decision & justification:** Fetch `https://rickandmortyapi.com/api/character/${id}` via `fetchCharacterById` in `src/api/rickAndMorty.ts`. Extend `Character` with `gender`, `origin.name`, `location.name`. Hook `useCharacter(id)` with `character`, `loading`, `error` and derived `loading = state.id !== id`. Show «Loading details...»; Close stays available during load and error. `/character/99999` shows «Character not found» and Close back to the list with query params. Cleanup with `active = false`. «чтобы пользователь мог закрыть панель в любой момент»; «Если пользователь быстро кликает по разным карточкам, старый ответ не должен перетереть выбранного персонажа.»
- **Concepts explained:** Detail loading is independent from the list. The selected id comes from the route param. Close must keep `page`/`search`. A stale detail response must not replace the currently selected character.
- **TODO:** Student implements the detail card. Then check open/close, loading, `/character/99999`, and fast switching between characters. Search UI, testing strategy, and E2E scope still open.

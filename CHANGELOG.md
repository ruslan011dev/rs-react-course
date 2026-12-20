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
- **TODO:** Search UI, testing strategy, and E2E scope still open.

## 2026-12-19 — Character details

- **Did:** Student added `fetchCharacterById`, `useCharacter`, extended `Character`, and rendered the detail card with loading, error, and Close. Browser: first load has no card; `/character/1?page=1` shows Rick beside the list; Close returns to `/?page=1`; `/character/99999?page=2` shows «Character not found» and Close returns to `/?page=2`. Two-column layout at 1280px: list and details do not overlap.
- **Options considered:** Keep Close available during load/error vs hide it. Criteria: Feature 4, query preserved on close, stale detail responses. Reading: Feature 4.
- **Decision & justification:** Close stays available in every state. The catalog list does not refetch when a card opens — «каталог — это родительский маршрут, а карточка рендерится как дочерний роут внутри `<Outlet />`. При клике на персонажа параметры страницы и поиска не меняются, поэтому родительский компонент не размонтируется и заново данные не запрашивает.»
- **Concepts explained:** Nested route keeps the parent mounted when only the child param changes. Detail fetch is keyed by character id, so the list effect does not rerun.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — Search plan

- **Did:** Student chose how search updates the URL and how empty results are worded. Implementation not started yet.
- **Options considered:** Update search on every keystroke, on form submit, or after a pause. Criteria: number of API requests, shareable links, test stability, resetting `page` to 1. Reading: Feature 5 in `docs/TASK.md`.
- **Decision & justification:** Update on form submit (Enter or Search button). Reset to `page=1`, set `search`, and delete `search` when the field is empty. If `search` is present, a 404 is shown as «No characters found»; without search, an out-of-range page stays «Page not found». UI lives in `src/components/SearchForm.tsx` with `src/components/SearchForm.css`. «Это не спамит API запросами на каждую букву и исключает лишние гонки запросов. Ссылку всё так же удобно копировать после поиска. Тестировать такое поведение в RTL и Playwright намного проще и стабильнее, чем дебаунс.»
- **Concepts explained:** Search is already a query param the list hook reads. A form submit is the moment the URL, and therefore the request, changes. The API 404 for an empty result and for a bad page is the same HTTP status, so the message depends on whether `search` is present.
- **TODO:** Testing strategy and E2E scope still open.

## 2026-12-19 — Search implementation

- **Did:** Student added `SearchForm`, URL search submit, empty-result messages, and closes the detail card on a new search. Browser: typing does not change the URL; Search sets `/?page=1&search=rick`; Next keeps `search`; opening Pickle Rick keeps `page` and `search`; a new search closes the card and goes to `/?page=1&search=morty`; Clear returns to `/?page=1`; direct `/?search=rick` fills the input; `rickxyz` shows «No characters found»; `/?page=999` shows «Page not found».
- **Options considered:** Keep the open card after search vs close it. Criteria: whether the selected character still belongs to the new result set. Reading: Feature 5.
- **Decision & justification:** Close the card on a new search — «при отправке нового поиска карточку закрываем (переходим на корень /?page=1&search=...), потому что результаты полностью меняются и старая карточка уже не актуальна.» Form state is reset with `key={currentSearch}`.
- **Concepts explained:** Submit is the moment search enters the URL. `key` remounts the form when the URL search changes, so the input stays in sync without an extra effect. A list 404 is worded from whether `search` is present.
- **TODO:** Decide E2E scope and structure. Testing strategy chosen; E2E scope still open.

## 2026-12-19 — Testing strategy

- **Did:** Chose how unit/RTL and E2E tests split the work. Tests not written yet.
- **Options considered:** Most logic in Vitest + RTL with E2E only for key journeys; thin RTL plus heavier E2E; almost everything in E2E. Criteria: what can be checked without a browser, how to mock the network, which flows need a real browser, avoiding duplicate coverage. Reading: `docs/README.md` → Vitest / RTL; Feature 8 in `docs/TASK.md`.
- **Decision & justification:** Main logic and states in Vitest + RTL; Playwright for key user journeys. «Порог покрытия в 80% statements по заданию измеряется Vitest, поэтому в RTL с подменой сети мы быстро и изолированно проверяем рендер маршрутов, пагинацию, карточку и состояния загрузки/ошибок. А в Playwright без лишнего дублирования гоняем ключевые сквозные сценарии в настоящем браузере: клик по пагинации, поиск, открытие/закрытие карточки и переход на 404.»
- **Concepts explained:** RTL checks component behavior with a mocked network. E2E checks user-visible journeys against the built app. Coverage thresholds are measured by Vitest.
- **TODO:** Write unit tests, then E2E. Deploy still open.

## 2026-12-20 — E2E scope and structure

- **Did:** Chose E2E journeys and file structure. Specs not written yet.
- **Options considered:** Only the four Feature 9 journeys vs extra URL/About/empty-search cases; inline locators vs page objects; one spec file vs several. Criteria: user-visible browser flows, overlap with unit tests, readability, ease of fixing locators. Reading: Playwright intro; Feature 9 in `docs/TASK.md`.
- **Decision & justification:** Four required Feature 9 journeys with URL checks; inline role locators (`getByRole`, `getByLabel`) in one file `e2e/catalog.spec.ts`. «Для небольшого приложения из 4-5 сценариев создавать классы Page Object — это лишний оверинжиниринг (KISS). Ролевые локаторы Playwright и так читаются как шаги живого пользователя («нажми кнопку Next, проверь URL и текст на экране»). Проверка URL обязательна, так как таск фокусируется именно на роутинге, а один файл держит все E2E-тесты компактно в одном месте.»
- **Concepts explained:** E2E asserts what the user sees and the URL after the action. Role locators describe the control, not the CSS class. A small app can keep specs in one file without page objects.
- **TODO:** Student writes unit tests, starting with routes that do not need the network. After coverage is green, write `e2e/catalog.spec.ts`. Deploy still open.

## 2026-12-20 — Unit test plan

- **Did:** Student listed Vitest + RTL cases and chose the network mock. Tests not written yet.
- **Options considered:** `vi.stubGlobal('fetch', ...)` vs MSW. Criteria: speed, Vitest-native setup, extra dependencies. Reading: Vitest / RTL links in `docs/README.md`.
- **Decision & justification:** Mock the network with `vi.stubGlobal('fetch', ...)`. Cases: About, 404, list on `/?page=1`, Next, `/?page=999`, open card, Close, `/character/99999`, search submit, empty search, Clear. Assert with roles. «Это быстро, нативно для Vitest и не тащит лишних зависимостей.» «Всё проверяем через роли (getByRole, findByRole), как видит пользователь.»
- **Concepts explained:** About and 404 can be tested without `fetch`. Catalog, detail, and search need a mocked `fetch` that returns list or character JSON, or a 404. `MemoryRouter` keeps history in memory, so unit tests assert visible UI rather than `window.location`.
- **TODO:** Student writes the fetch mock and catalog tests. Deploy still open.

## 2026-12-20 — About and 404 unit tests

- **Did:** Student replaced the smoke test with About and 404 cases in `src/App.test.tsx`. `pnpm test` and `pnpm format` passed. `pnpm lint` reported `require-unicode-regexp` warnings on the new regexps.
- **Options considered:** Keep the heading smoke test vs replace it with route tests. Criteria: Feature 8 routing coverage; About and 404 do not need `fetch`. Reading: RTL `getByRole`.
- **Decision & justification:** Test About heading and RS School link; test 404 heading and «Back to catalog» on `/some-unknown-route`. Assertions use `getByRole`.
- **Concepts explained:** Static routes can be rendered with `MemoryRouter` and `initialEntries` without mocking the network.
- **TODO:** Write Playwright E2E specs. Deploy still open.

## 2026-12-20 — Unit tests and coverage

- **Did:** Student added mocked catalog/detail/search tests in `src/App.test.tsx` and fixtures in `src/test/mockData.ts`. `pnpm lint`, `pnpm format`, `pnpm test`, `pnpm coverage`, and `pnpm build` passed. Coverage: statements 88.07%, branches 79.45%, functions 93.54%, lines 91.42%.
- **Options considered:** Mock `fetch` globally vs MSW. Criteria: Vitest-native setup, no extra dependency. Reading: Feature 8; Vitest coverage thresholds.
- **Decision & justification:** Keep `vi.stubGlobal('fetch', ...)` and assert UI with roles. Student reported 8 green tests and coverage above the thresholds.
- **Concepts explained:** The mock inspects the request URL and returns list JSON, character JSON, or 404. `findByRole` waits for async UI after fetch.
- **TODO:** Write the remaining E2E journeys. Deploy still open.

## 2026-12-20 — Search unit tests and first E2E

- **Did:** Student added successful search and Clear unit tests, and the first Playwright case in `e2e/catalog.spec.ts` for pagination. `pnpm lint`, `pnpm format`, `pnpm test`, and `pnpm e2e` passed.
- **Options considered:** Keep only the empty-search unit case vs also cover a successful filter and Clear. Criteria: the earlier unit-test plan; E2E pagination must check URL and list change. Reading: Feature 8 and Feature 9.
- **Decision & justification:** Cover `rick` search and Clear in Vitest; first E2E opens `/`, checks `page=1`, clicks Next, then checks `page=2` and that the list changed.
- **Concepts explained:** E2E uses the real API and the built app. `toHaveURL` and `toBeVisible` wait for navigation and data without manual sleeps.
- **TODO:** Add E2E for search and 404. Deploy still open.

## 2026-12-20 — Detail E2E

- **Did:** Student added an open/close detail journey to `e2e/catalog.spec.ts`. `pnpm lint`, `pnpm format`, `pnpm test`, and `pnpm e2e` passed.
- **Options considered:** Assert only that details appear vs also check URL and that the list stays. Criteria: Feature 4 and Feature 9; routing task requires URL checks. Reading: Feature 9.
- **Decision & justification:** Click Rick Sanchez, expect `/character/1?page=1`, details, and Close; Close returns to `/?page=1` and the list remains.
- **Concepts explained:** Opening a nested detail route changes the path and keeps the query. Close is a link back to the catalog URL with the same page.
- **TODO:** Add E2E for search and 404. Deploy still open.

## 2026-12-20 — Search and 404 E2E, mocked API

- **Did:** Student added search and 404 journeys to `e2e/catalog.spec.ts` and intercepted Rick and Morty API requests with `page.route`. `pnpm lint`, `pnpm format`, `pnpm test`, and `pnpm e2e` passed (5 Playwright tests).
- **Options considered:** Keep E2E on the live API vs mock with `page.route`. Criteria: Feature 9 journeys (paginate, open/close detail, search, 404), URL checks, stability under parallel workers, tests still against the built app. Reading: Feature 9; Playwright docs.
- **Decision & justification:** Search fills the searchbox, submits, expects `page=1&search=rick` and a filtered list. 404 opens an unknown path, shows the 404 heading, then Back to catalog returns to `/?page=1`. Switched E2E to `page.route` — «При параллельном запуске в 5 воркеров живой rickandmortyapi.com начал отдавать таймауты, поэтому перевёл E2E на page.route — теперь сеть детерминирована, тесты не зависят от внешнего сервера и проходят стабильно за пару секунд».
- **Concepts explained:** `page.route` fulfills matching requests before they leave the browser, so E2E can stay on user-visible behavior while the network is controlled. Vite preview already serves `index.html` for unknown paths; a static host usually needs an explicit SPA fallback.
- **TODO:** Choose deploy host and SPA fallback. Add the live link to the PR description. Lint-limit justification still owed.

## 2026-12-20 — Deploy host and SPA fallback

- **Did:** Student added `public/_redirects` and deployed to https://rs-react-course-n3is.netlify.app/?page=1. Direct visits and reloads of `/character/1?page=1`, `/about`, `/?page=2`, `/?page=1&search=rick`, and `/some-unknown-route` returned the SPA; nested character, About, search, page 2, and the in-app 404 rendered.
- **Options considered:** GitHub Pages, Netlify, or Vercel. Fallback: GitHub Pages `404.html` copy, Netlify `_redirects` / `netlify.toml`, or Vercel `vercel.json` rewrites. Criteria: site at domain root vs subpath (`base` / `basename`), reload of nested URLs such as `/character/1?page=1` and unknown paths, how the build is published, whether a previous task deploy stays intact. Reading: `docs/TASK.md` technical requirement 5; Netlify redirects docs; Vite static deploy and `base`.
- **Decision & justification:** Netlify with `public/_redirects` (`/* /index.html 200`) — «Сайт будет жить в корне домена, поэтому не придётся менять base в Vite и basename в роутере, а отдельный деплой из dist не перезатрёт прошлый таск из другой ветки. Плюс при перезагрузке вложенных URL вроде /character/1?page=1 и неизвестных адресов Netlify сразу отдаст index.html, и наш React Router сам покажет нужный экран или 404».
- **Concepts explained:** Vite copies `public/` into `dist/` as-is, so `public/_redirects` becomes `dist/_redirects`. A `200` rewrite keeps the original URL; React Router then reads that path. A `301`/`302` would send the browser to `/index.html` and drop `/character/1`. Student explained: without the rule Netlify would 404 because there is no `character/1` file; with `/* /index.html 200` it serves `index.html`, keeps the URL, and `BrowserRouter` opens the list and Rick's card from `/character/1?page=1`.
- **TODO:** Add the live link to the PR description. Lint-limit justification still owed.

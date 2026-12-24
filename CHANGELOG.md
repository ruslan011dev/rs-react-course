# Decision log — Mini-shop (Task 3)

## 2026-12-22 — State library

- **Did:** Recorded the state-library choice. No store code yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability model, tooling/persistence middleware, how the store is tested and reset between tests, pairing with the Task 4 query library (Redux → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` → Theory (both paths) and Questions to weigh.
- **Decision & justification:** Zustand. «Для масштаба мини-шопа хочется меньше бойлерплейта, чем в Redux Toolkit: в Zustand не нужен `<Provider>`, селективные подписки работают прямо из коробки через передачу селектора в хук, а состояние легко тестировать и сбрасывать между тестами.»
- **Concepts explained:** Both libraries are valid for this task; the Task 4 pairing was mentioned without steering. Selective subscriptions mean a component re-renders only when the slice it reads changes.
- **TODO:** Install and configure Zustand after the store shape is decided. Next: store shape / slices.

## 2026-12-22 — Store shape / slices

- **Did:** Recorded store-shape decisions. No store code yet.
- **Options considered:** Products in the Zustand store vs local page state; cart item as `{ productId, quantity }` vs a product snapshot + quantity; totals stored vs derived via selectors; one store vs separate products/cart stores. Criteria: server vs client data, what must survive reload, which selectors components need, keeping derived values in sync, partial updates. Reading: `docs/state-management.md` → Zustand Path (Introduction, Updating state, TypeScript Guide) and React “Choosing the State Structure”.
- **Decision & justification:** Products in a Zustand store — «если держать их в локальном стейте страницы каталога, при навигации между страницами список будет каждый раз запрашиваться заново. В сторе он закэшируется на время сессии.» Cart item as product fields (`id`, `title`, `price`, `image`) + `quantity` — «корзина самодостаточна: после перезагрузки страницы данные из localStorage сразу покажут товары и сумму в шапке/flyout, не дожидаясь ответа от API.» Totals derived via selectors — «хранить производные поля опасно тем, что при любом новом экшене легко забыть пересчитать итог; селекторы от items возвращают примитивы (number), поэтому Object.is в Zustand всё равно не даст лишних ререндеров.» Two stores (`useProductsStore` and `useCartStore`) — «для Zustand это идиоматично и чётко разделяет серверный кэш и клиентское состояние: в localStorage (persist) нужно сохранять только корзину, а товары пусть живут отдельно в памяти и не перерисовываются при изменениях корзины.»
- **Concepts explained:** Derived values can be computed from source state instead of stored. Primitive selector results compare with `Object.is`, so a component that only reads a number does not re-render when unrelated store fields change.
- **TODO:** Persistence approach is still a separate decision (student already mentioned persist + `localStorage` for the cart). Next: Context vs store (theme vs cart).

## 2026-12-22 — Context vs store (theme vs cart)

- **Did:** Recorded the Context-vs-store rationale (Feature 6). No theme or cart UI yet.
- **Options considered:** Theme in Context vs in the store; cart in Zustand vs in Context. Criteria: how often the value changes, how many components read it, and that Context has no selective subscription (every consumer re-renders on change). Reading: `docs/context-api.md` → Understanding Context API; `docs/TASK.md` learning objectives.
- **Decision & justification:** Theme in Context — «Тема меняется очень редко (только по клику пользователя на переключатель) и при этом влияет сразу на всё приложение — от шапки до карточек и фона. Даже если перерисуются все потребители контекста при смене темы, это ожидаемо и происходит редко, поэтому встроенного React Context тут полностью хватает. В стор тему тоже можно было бы положить технически, но для редкого глобального флага отдельный стор избыточен — Context решает это нативно без лишних зависимостей.» Cart in Zustand, not Context — «Корзина меняется часто — на каждом добавлении, удалении или смене количества товара. У React Context нет выборочных подписок (selective subscriptions): при любом обновлении value перерисовываются все компоненты, которые читают этот контекст. Если положить туда корзину, то изменение количества одного товара вызвало бы перерисовку и счётчика в шапке, и flyout-корзины, и всех карточек товаров, даже если конкретную карточку это никак не затрагивает. В Zustand каждый компонент подписывается селектором только на нужную ему часть (например, количество конкретного товара в карточке или общую сумму в шапке), и остальной UI не перерисовывается.»
- **Concepts explained:** Context broadcasts the whole value to every consumer. A store with selectors lets a component subscribe to one field. Rare, app-wide UI flags and frequently updated shared state have different re-render costs.
- **TODO:** Copy this rationale into `README.md` before submit if Feature 6 is documented there. Next: cart persistence.

## 2026-12-22 — Cart persistence

- **Did:** Recorded the cart persistence approach. No persist code yet.
- **Options considered:** Zustand `persist` middleware vs a store subscription vs a custom hook syncing to `localStorage`. Criteria: where the sync logic lives, rehydration on load, what to persist, testability (`localStorage` and store reset), handling missing/corrupt storage. Reading: `docs/state-management.md` → Zustand Testing; Zustand persist docs.
- **Decision & justification:** Zustand `persist` middleware — «Логика синхронизации живёт прямо в слое стора, а не в React-компонентах: при использовании localStorage гидратация происходит синхронно при создании стора, поэтому после перезагрузки пользователь сразу видит свою корзину без «мигания» пустого состояния (как было бы с useEffect). Через partialize буду сохранять только items, а createJSONStorage с обёрткой защитит от битого JSON. В unit-тестах состояние и хранилище легко чистить в beforeEach через localStorage.clear() и сброс useCartStore.setState(...), а в Playwright каждый тест и так стартует с изолированного чистого localStorage.»
- **Concepts explained:** Persistence is separate from in-memory navigation: a store already survives client-side route changes; `localStorage` is for reloads. Rehydration timing affects whether the first paint shows an empty cart.
- **TODO:** Next: router (light decision). Then install Zustand and start the stores.

## 2026-12-22 — Router

- **Did:** Recorded the routing choice. No router installed yet.
- **Options considered:** React Router, TanStack Router, or no router. Criteria: what “persists across navigation” (Feature 4) requires, setup cost vs Routing-task experience, fit with the rest of the stack / library paths. Reading: `docs/router.md`; `docs/TASK.md` Feature 4 and E2E journeys.
- **Decision & justification:** React Router (`react-router-dom`) — «Я уже использовал его в прошлом задании, поэтому настройка займёт минимум времени и не отвлечёт от основной темы.»
- **Concepts explained:** Client-side navigation can unmount pages while a layout (header, cart flyout) stays mounted; in-memory store state survives that without `localStorage`.
- **TODO:** Next: unit testing strategy, then E2E scope. After those, install Zustand + React Router and start implementation.

## 2026-12-22 — Unit testing strategy

- **Did:** Recorded the unit-testing plan. No new tests yet.
- **Options considered:** Store tests via `getState()`/selectors vs only through components; which UI flows belong in RTL vs E2E; how to test theme context; mock `fetch` vs MSW vs seeding the store. Criteria: store behavior vs screen behavior, isolation (`localStorage` + store reset), avoiding duplicate coverage with E2E, tests independent of FakeStore. Reading: Vitest, React Testing Library, Zustand Testing; `docs/README.md`.
- **Decision & justification:** «Стор (useCartStore и useProductsStore) — тестирую напрямую через getState() и селекторы, без рендера компонентов. Там проверю всю логику: добавление нового и уже существующего товара, изменение количества, удаление (в том числе при уменьшении до 0), подсчёт итогов и работу fetchProducts (успех и ошибку). В beforeEach буду очищать localStorage и сбрасывать состояние через setState. Компоненты — через RTL + userEvent: проверяю отображение списка товаров/ошибок/загрузки, клик «В корзину», работу кнопок + / - / «Удалить» и пересчёт суммы в flyout/корзине. А сквозные переходы по роутам и реальную перезагрузку страницы не дублирую здесь — оставлю их для E2E. Theme Context: рендерю ThemeProvider с тестовым компонентом/переключателем, кликаю по кнопке и проверяю, что меняется значение темы и обновляется data-theme на <html> (document.documentElement). API продуктов: для тестов загрузки мокаю globalThis.fetch через Vitest (vi.stubGlobal / vi.spyOn), а в UI-тестах, где сам запрос не важен, просто подставляю тестовый список товаров в стор — так тесты будут быстрыми и на 100% независимыми от сети FakeStore.»
- **Concepts explained:** Unit tests can call store actions without rendering React. RTL checks user-visible component behavior. E2E covers journeys that need a real browser: routing and reload.
- **TODO:** Next: E2E scope and structure.

## 2026-12-22 — E2E scope and structure

- **Did:** Recorded Playwright scope, structure, network handling, and isolation. No new E2E specs yet.
- **Options considered:** Which journeys to cover; page-object helpers vs inline selectors; stub FakeStore with `page.route` vs live API; how `localStorage` stays isolated. Criteria: user-visible behavior, CI reliability, what the spec proves, readability for a small suite, role-based locators. Reading: Playwright intro, Mock APIs; `docs/README.md`; `docs/TASK.md` Feature 9.
- **Decision & justification:** Journeys — add from catalog (counter, total, flyout); change quantity and remove with totals; cart survives `/` → `/cart`; cart survives `page.reload()`; theme toggle updates the button and `data-theme` on `<html>`. Structure — «inline в спеках с семантическими локаторами (getByRole, getByText) и web-first assertions — для 5 сценариев отдельный Page Object слой избыточен, тесты и так читаются сверху вниз; в отдельный хелпер вынесу только мок-данные и настройку page.route.» Network — «stub через page.route вместо живого FakeStore API — E2E должен проверять работу нашего приложения, а не доступность внешнего сервера, плюс так CI будет быстрым и детерминированным.» Isolation — «каждый тест Playwright и так запускает в свежем контексте с пустым localStorage, так что состояние между тестами не протечёт.»
- **Concepts explained:** E2E runs against the built app and asserts what the user sees. Stubbing the API makes the spec about the Mini-shop, not about FakeStore uptime. Playwright gives each test a fresh browser context.
- **TODO:** Sketch components and routes, then install `zustand` and `react-router-dom` and implement the stores. Copy the Context-vs-store rationale into `README.md` before submit if Feature 6 lives there.

## 2026-12-22 — App plan (routes, components, data)

- **Did:** Recorded the implementation plan. Student will install `zustand` and `react-router-dom` and start `useCartStore`.
- **Options considered:** Routes `/` and `/cart` vs a product-detail page; fetch on catalog mount vs at app start; where loading/error and the theme toggle live. Criteria: keep the Mini-shop small, match E2E journeys (`/` → `/cart`), selective subscriptions on product cards, cart snapshot so `/cart` works without waiting for products.
- **Decision & justification:** «Маршруты: только / (каталог) и /cart (страница корзины), плюс fallback на главную или 404 для *. Отдельная страница товара здесь не нужна. Layout: Header + CartFlyout + Outlet. На /: ProductList и ProductCard (селектор на количество своего товара). На /cart: позиции, количество, удаление, очистка, итоги или пустое состояние. Загрузку вызывает страница каталога при монтировании, в useProductsStore повторный fetch не делается, если товары уже загружены или идёт загрузка. isLoading и error — в области каталога, с кнопкой «Повторить». ThemeToggle в Header, ThemeProvider ставит document.documentElement.dataset.theme через useEffect.»
- **Concepts explained:** A layout that stays mounted keeps the flyout and header totals alive across route changes. Guarding fetch in the store avoids duplicate requests when the catalog remounts.
- **TODO:** Student implements `useCartStore`. Open: unknown URLs — redirect home or a 404 page. Then `useProductsStore`, UI, theme, tests.

## 2026-12-22 — Cart store first slice

- **Did:** Student installed `zustand` and `react-router-dom`. Added `src/types/shop.ts`, `src/utils/safeStorage.ts`, and `src/store/useCartStore.ts` (immutable cart actions, derived total selectors, `persist` with `partialize` for `items`). `pnpm lint`, `pnpm format`, and `pnpm build` pass. Review found `updateQuantity` can keep an item at quantity `0` after `Math.floor` (e.g. `0.5`); storage checks the persist envelope and that `items` is an array, but not each item’s fields.
- **Options considered:** Already decided: Zustand, cart snapshot items, derived totals, `persist` + `partialize`.
- **Decision & justification:** Implemented the cart store from the earlier logged choices (Zustand, snapshot items, derived totals, persist only `items`). Review comments on `updateQuantity` and storage validation are still open.
- **Concepts explained:** `createJSONStorage` expects `StateStorage.getItem` to return the raw string; persist rehydrates whatever shape is stored. `Math.floor` after a `quantity <= 0` check can still produce `0`.
- **TODO:** Student decides whether to tighten `updateQuantity` and item-shape checks, then cart-store tests vs `useProductsStore`. Unknown-URL fallback still open.

## 2026-12-22 — Cart store review fixes

- **Did:** Student updated `updateQuantity` and simplified `safeStorage`. Lint, format, and build pass.
- **Options considered:** Floor after the `<= 0` check vs floor first; full item-shape validation vs JSON-only guard.
- **Decision & justification:** «По updateQuantity: округляю через Math.floor (плюс проверка Number.isFinite) до проверки <= 0 — дробные количества в корзине не нужны, так что 0.5 честно удаляет товар. По safeStorage: убрал лишнюю ручную валидацию каждого поля (по принципу KISS для мини-шопа это перебор) и оставил только защиту от невалидного JSON через try/catch, чтобы приложение не падало при старте.»
- **Concepts explained:** Checking `Math.floor(quantity) <= 0` removes fractional values below 1. A JSON parse guard stops a startup crash; it does not prove that hydrated `items` match `CartItem`.
- **TODO:** Next slice: `useProductsStore`. Cart-store unit tests still pending. Unknown-URL fallback still open.

## 2026-12-22 — Products store

- **Did:** Student added `src/store/useProductsStore.ts` and `src/utils/toProduct.ts`. No persist. Lint, format, and build pass. Store is not wired into UI yet.
- **Options considered:** Guard on `isLoading` / existing products vs also blocking on `error`; mapping API objects in the store vs a helper; persist products vs keep them in memory.
- **Decision & justification:** «Проверяет только if (isLoading || products.length > 0) return. При ошибке isLoading сбрасывается в false, products остаётся пустым, а в error пишется сообщение — так как guard не блокирует по error, кнопка «Повторить» спокойно запускает fetchProducts заново (и перед запросом сбрасывает error: null). isLoading: true ставится до await fetch, чтобы в StrictMode не улетало два запроса подряд. В toProduct берутся только поля Product (лишний rating отбрасывается), без any.»
- **Concepts explained:** An async store action should flip `isLoading` before `await`, otherwise two callers can both pass the guard. Retry works only if the guard does not treat `error` as a stop condition. Mapping `unknown` keeps `any` out of the store.
- **TODO:** Next: ThemeContext, or catalog UI so `fetchProducts` actually runs. Store unit tests still pending. Unknown-URL fallback still open.

## 2026-12-23 — Theme context

- **Did:** Student added `src/context/ThemeContext.tsx` and `src/components/ThemeToggle.tsx`. Provider is not mounted in `App` yet; no theme CSS yet. Lint, format, and build pass.
- **Options considered:** Context value as `{ theme, toggleTheme }` vs splitting state and updater; default context value vs `null` + throw; persist theme vs session-only.
- **Decision & justification:** «Что в value: передаю { theme, toggleTheme } вместе (обёрнуто в useMemo и useCallback). Для пары полей отдельный контекст под функцию здесь не нужен. Вызов useTheme вне провайдера: контекст создаю с null по умолчанию, а useTheme бросает явную Error. Persistence темы: не добавляю (по YAGNI) — по заданию сохранение в localStorage нужно только для корзины, поэтому тема стартует со 'light' и живёт в памяти сессии.»
- **Concepts explained:** A new context value object each render re-renders every consumer. `useTheme` outside the provider should fail loudly. Direct DOM for theme belongs in `useEffect` on `document.documentElement`.
- **TODO:** Wire router, layout, and screens. Mount `ThemeProvider`. Add CSS that reacts to `data-theme`. Unknown-URL fallback still open. Unit tests still pending.

## 2026-12-23 — Router and layout skeleton

- **Did:** Student added `HashRouter`, routes `/` and `/cart`, `Layout` with nav and `ThemeToggle`, placeholder pages, theme CSS, and updated the App smoke test. Lint, format, unit tests, and build pass. Preview check: Catalog ↔ Cart via nav works; theme toggle sets `data-theme` and dark background; unknown hash redirects to catalog. Direct open of `/cart` (no hash) still shows the catalog.
- **Options considered:** Unknown URL redirect home vs 404; `HashRouter` vs `BrowserRouter`; where to mount `ThemeProvider`.
- **Decision & justification:** «Поставил редирект `<Navigate to="/" replace />` — для двух страниц это проще (KISS/YAGNI). Использовал HashRouter, чтобы перезагрузка работала без 404 и на vite preview, и при деплое на статический хостинг. ThemeProvider поставил в App.tsx над Routes, чтобы и Layout, и страницы читали контекст, а в тестах можно было оборачивать App в MemoryRouter.»
- **Concepts explained:** `HashRouter` reads the URL hash (`#/cart`), not the path (`/cart`). Layout stays mounted across routes. `MemoryRouter` in unit tests replaces the app router.
- **TODO:** Next: catalog UI (`fetchProducts`, loading/error/retry, product cards). Cart badge/flyout still missing from layout. Store/theme tests pending. E2E must account for hash URLs if they open `/cart` directly.

## 2026-12-23 — Catalog page

- **Did:** Student added co-located catalog UI: `CatalogPage`, `ProductList`, `ProductCard`, `src/styles/base.css`. Catalog fetches products on mount, shows loading/error/Retry, and cards can add/change quantity via the cart store. Lint, format, unit smoke test, and build pass. Preview: 20 products load; Add to cart switches that card to − / quantity / +; other cards stay on Add to cart; − at quantity 1 removes the item. `src/App.test.tsx` still has no `fetch` mock.
- **Options considered:** Co-located component folders vs flat files; card subscribes to `selectItemQuantity(id)` vs the whole cart.
- **Decision & justification:** Student implemented the catalog from the earlier plan (fetch on catalog mount, loading/error/Retry in the catalog area, card selector on that product’s quantity). Fetch mock in the smoke test was described but is not in the current `App.test.tsx`.
- **Concepts explained:** A card that selects only its quantity does not need the rest of the cart. Identical “Add to cart” button names need a parent `article` (or similar) when tests target one product.
- **TODO:** Next: cart page, header summary, and flyout. Smoke test still hits the network unless `fetch` is mocked. Store/theme/component tests pending. E2E hash URLs still apply.

## 2026-12-23 — Cart page and flyout

- **Did:** Student added `CartItemRow`, `CartFlyout`/`CartFlyoutPanel`, and `CartPage`/`CartEmpty`. Layout shows a header cart button. Smoke test now mocks `fetch`. Lint, format, unit smoke test, and build pass. Preview: add to cart updates header to `Cart: 1 ($109.95)`; flyout + updates totals; `/cart` keeps the same items; reload keeps quantity 2 / $219.90; Clear cart shows the empty state.
- **Options considered:** Always-open flyout vs open on header button; header subscribes to totals vs full `items`.
- **Decision & justification:** «Flyout открывается по кнопке в шапке (Cart: N ($X.XX)), а не висит постоянно открытым — так он не мешает карточкам каталога, но счётчик и сумма всегда на виду в шапке. Кнопка flyout в шапке читает только selectTotalItems и selectTotalPrice (два примитива), а на items подписывается только внутренняя панель CartFlyoutPanel, когда она открыта.»
- **Concepts explained:** Layout stays mounted, so header totals survive `/` ↔ `/cart`. When the flyout is open on the catalog, the same product’s − / + buttons exist both on the card and in the flyout.
- **TODO:** Next: unit tests (store, components, theme) per the earlier plan. Coverage ≥ 80%. Then E2E. README rationale for Feature 6 still optional if it stays in CHANGELOG.

## 2026-12-23 — Cart store unit tests

- **Did:** Student added `src/store/useCartStore.test.ts` (actions, quantity edge cases, selectors, persist write, `safeStorage` invalid JSON). Updated `App.test.tsx` to reset cart/`localStorage` and wait for the mocked fetch. Lint, format, and 8 unit tests pass. `pnpm coverage`: statements 63.75%, lines 65.07% — below the 80% bar until more tests exist. Cart store statements/lines 100%.
- **Options considered:** Direct store tests via `getState()` vs UI-only; reset strategy for persist.
- **Decision & justification:** Student followed the earlier unit-test plan: store logic without rendering; `beforeEach` clears `localStorage` and resets the cart store.
- **Concepts explained:** A persist test that only checks `localStorage` after `addItem` proves a write, not that a reload rehydrates the cart. Coverage thresholds fail until UI, products, and theme tests land.
- **TODO:** Next: `useProductsStore` tests and `ThemeContext` tests, then component tests. Coverage still below 80%.

## 2026-12-23 — Products store and theme tests

- **Did:** Student added `src/store/useProductsStore.test.ts` and `src/context/ThemeContext.test.tsx`. Lint, format, and 14 unit tests pass. Coverage: statements 71.14%, lines 73.01% — still below 80%. Stores are at 100% statements/lines. Uncovered UI: `ProductCard`, `CartItemRow`, `CartFlyoutPanel`, `CartPage`.
- **Options considered:** Followed the earlier unit-test plan (store via `getState()`, theme via provider + consumer).
- **Decision & justification:** Student implemented the planned products-store cases (success mapping, 500 / non-array / network error, duplicate-fetch guard, retry) and theme cases (initial light, toggle updates `data-theme`, `useTheme` outside provider throws).
- **Concepts explained:** After a products fetch error, `products` stays empty so the guard does not block Retry. Theme tests can assert `document.documentElement.dataset.theme` after the provider’s `useEffect`.
- **TODO:** UI tests for catalog/cart/flyout. Coverage still below 80%. Then E2E.

## 2026-12-24 — UI unit tests and coverage

- **Did:** Student added `ProductCard.test.tsx`, `CartFlyout.test.tsx`, `CartPage.test.tsx`, and `CatalogPage.test.tsx`. Lint, format, 21 unit tests, coverage, and build pass. Coverage: statements 98.65%, lines 98.41%, branches 90.47%.
- **Options considered:** Followed the earlier unit-test plan (RTL + userEvent; reset stores and `localStorage`; mock `fetch` on catalog).
- **Decision & justification:** Student implemented UI cases for empty/open/close flyout, quantity/remove/clear on cart page and flyout, catalog loading/list/error/Retry, and ProductCard add/quantity/remove-at-zero.
- **Concepts explained:** `within(panel)` scopes queries when the same button names exist in more than one place. Catalog tests wait for async UI with `findBy*` after a mocked fetch.
- **TODO:** E2E journeys (Feature 9). Remember HashRouter: `/cart` without hash is not the cart page. Feature 6 rationale can stay in CHANGELOG or also go to README. Deploy link still needed for the PR.

## 2026-12-24 — Playwright E2E

- **Did:** Student added `e2e/mockProducts.ts`, updated the smoke spec, and wrote five journeys in `e2e/shop.spec.ts`. Lint, format, 21 unit tests, coverage, harness check, and `pnpm e2e` (6/6) pass. Specs use `page.route`, role locators, `/#/cart` for HashRouter, and reload persistence.
- **Options considered:** Followed the earlier E2E plan (inline specs, stub FakeStore, Playwright context isolation).
- **Decision & justification:** Student implemented the five planned journeys: add to cart with header/flyout; quantity and remove with totals; cart survives navigation to `/#/cart`; cart survives `page.reload()`; theme toggle updates the button and `data-theme`.
- **Concepts explained:** HashRouter needs the hash in the URL (`/#/cart`). `page.route` must be set before `goto`. Duplicate − / + buttons are scoped with `article` or the flyout complementary landmark.
- **TODO:** Commit and push the E2E files if they are still local. Deploy the app and put the live link in the PR into `state-management`. Feature 6 rationale is already in this log.

## 2026-12-24 — Deploy check

- **Did:** Checked the live Netlify build at `https://rs-react-course-ie9l.netlify.app/#/`. Catalog loaded 20 products from FakeStore; add to cart updated the header; `/#/cart` showed the item; reload kept the cart; theme toggled and reset to light after reload. E2E commit `a241f2a` is on the branch.
- **Options considered:** Deploy was a task requirement, not a library choice.
- **Decision & justification:** Student deployed to Netlify and shared the live URL.
- **Concepts explained:** A live static host must serve JS/CSS from the site root (or the configured base) and HashRouter routes via `#/cart`.
- **TODO:** Open the PR from `state-management_ruslan011dev` into `state-management` and put the live link in the PR description.

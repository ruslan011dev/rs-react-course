# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Инструмент стейта для сохранённых локаций

- **Did:** Зафиксировали `useReducer` для коллекции сохранённых локаций и жизненного цикла каждого элемента. Город и единицы измерения остаются внутри `SearchBar`, наверх уходит только submit. Добавлен `src/types/location.ts`: `Units`, `Status`, `CachedWeather`, `SavedLocation`, `LocationsState`, `LocationAction`. Функция-редьюсер ещё не написана.
- **Options considered:** A — `useState` (следующий список собирается в обработчиках или в чистых функциях рядом с ними); B — `useReducer` (все переходы в одной `(state, action) => nextState`). Критерии: согласованность add / remove / refetch, как выражается `idle → loading → success/error` при нескольких связанных полях, как юнит-тестировать обновление без рендера. Чтение: `docs/hooks.md` → Basic Hooks (`useState`) и Advanced Hooks (`useReducer`).
- **Decision & justification:** B, `useReducer`. «Когда у каждой локации сразу несколько связанных полей (status, weather, error) и несколько сценариев вроде добавления, удаления и refetch, мне спокойнее держать все переходы в одной функции-редьюсере, а не размазывать по разным обработчикам так сложнее что-то забыть сбросить, и для тестов удобно просто гонять (state, action) => nextState без рендера.» Граница `SearchBar`: инпут города и выбор `metric` / `imperial` живут внутри компонента, `App` получает только submit.
- **Concepts explained:** `useState` хранит значение, следующий шаг собирается в месте вызова сеттера. `useReducer` хранит то же значение, но каждый шаг проходит через одну чистую функцию; компонент только шлёт действие.
- **TODO:** функция-редьюсер и её тесты; `SearchBar`; стейт текущего поиска (отдельно от списка).

## 2026-12-14 — Переходы редюсера сохранённых локаций

- **Did:** Добавлен чистый `locationsReducer` в `src/state/locationsReducer.ts`. Новая локация дописывается в конец; повторный `id` не дублируется. `remove` выкидывает элемент по `id`. `refetchStart` ставит `loading` и очищает `error`, `weather` не трогает. `refetchSuccess` пишет новый `weather`, статус `success` и пустой `error`. `refetchError` пишет текст ошибки и статус `error`, прошлый `weather` остаётся. Если `id` не найден, возвращается тот же массив.
- **Options considered:** Тела переходов студент задал сам после выбора `useReducer`. Отдельного развилка «какой стейт-менеджер» здесь не было.
- **Decision & justification:** «add — добавляет новую локацию в список (и если такой id уже есть, не дублирует её). remove — убирает из массива элемент с нужным id. refetchStart — для нужной локации ставит status: 'loading' и сбрасывает error в undefined, а вот weather оставляет как был, чтобы старая кэшированная погода не пропадала, пока грузится новая. refetchSuccess — ставит status: 'success', записывает новый weather и гарантирует, что error пустой (undefined). refetchError — ставит status: 'error', записывает текст в error, а прошлый weather (если он был) тоже не затирает.»
- **Concepts explained:** Редюсер не мутирует старый массив: либо возвращает его как есть, либо собирает новый. Соседние локации остаются теми же объектами; меняется только найденный элемент.
- **TODO:** тесты редюсера (после решения по стратегии тестов); `SearchBar`; стейт текущего поиска.

## 2026-12-14 — Разбор refetchStart

- **Did:** Код редюсера не менялся. Студент проговорил переход на примере локации `id: '1'`.
- **Options considered:** Не было — проверка понимания уже записанных переходов.
- **Decision & justification:** «У локации с id: '1' после refetchStart будет: status: 'loading', error: undefined (старая ошибка 'сеть' сотрётся), а weather с tempC: 5 останется на месте. Массив вернётся новый (копия через slice()), объект id: '1' тоже пересоберётся, а все остальные элементы массива вообще не изменятся и останутся теми же объектами.»
- **Concepts explained:** Неизменность: новый массив и новый объект только у затронутой локации, остальные элементы — те же ссылки.
- **TODO:** `SearchBar` (контрол единиц, единицы по умолчанию, пустой запрос, очистка поля после submit).

## 2026-12-14 — SearchBar

- **Did:** Добавлен `SearchBar`: контролируемые `useState` для города и единиц, `<select>` для `metric` / `imperial`, по умолчанию `metric`. Пустая строка после `trim()` не вызывает `onSubmit`. После настоящего submit в инпуте остаётся обрезанное имя города. `App` хранит последний `CityQuery` и показывает его в блоке результатов. Запроса погоды ещё нет.
- **Options considered:** Контрол единиц — `<select>` или radio. Единицы по умолчанию — `metric` или `imperial`. Пустой ввод — отсечь в `SearchBar` или отдать в `App`. После submit — очистить поле или оставить город. Критерии: подпись и клавиатура, роль в тестах (`combobox`), что уйдёт в поиск и в сохранённую локацию, кто решает, что запрос пустой, можно ли сразу сменить единицы и искать снова.
- **Decision & justification:** «Для выбора единиц берём `<select>`: он компактно встанет рядом с кнопкой Search, с `<label>` нормально работает с клавиатуры и легко ищется в тестах через combobox. По умолчанию пусть будет metric — Цельсий для старта привычнее большинству пользователей. Пустой ввод или одни пробелы пусть сам SearchBar отсекает через trim() и не вызывает onSubmit, чтобы лишний раз не дёргать App. А после отправки название города пусть остаётся в инпуте — так удобно, например, сразу переключить единицы и нажать Search ещё раз, не печатая город заново.»
- **Concepts explained:** Контролируемый инпут: значение живёт в стейте, поле только показывает его. `onSubmit` получает уже обрезанное имя и текущие единицы. `App` пока помнит только этот запрос, без погоды.
- **TODO:** тесты редюсера и формы (после стратегии тестов); загрузка погоды через `useEffect`; карточка результата.

## 2026-12-14 — Разбор submit в SearchBar

- **Did:** Код формы не менялся. Студент проговорил путь запроса `  Paris  ` при единицах по умолчанию.
- **Options considered:** Не было — проверка понимания уже собранного `SearchBar`.
- **Decision & justification:** «handleSubmit отменяет перезагрузку страницы и обрезает пробелы (trim()) — получается Paris. В инпут через setCity('Paris') записывается уже чистое Paris без пробелов. В onSubmit наверх уходит { name: 'Paris', units: 'metric' }. App сохраняет этот запрос у себя и выводит Current search: Paris (metric).»
- **Concepts explained:** Подтвердили контролируемый submit: наружу уходит обрезанное имя и текущие единицы, страница не перезагружается.
- **TODO:** способ очистки `useEffect` при загрузке погоды (abort или игнор устаревшего ответа), затем сам запрос.

## 2026-12-14 — Загрузка погоды и очистка useEffect

- **Did:** Поиск погоды идёт через `useEffect` в `App`, когда меняется принятый `CityQuery`. Сам переход в `loading` делает обработчик submit, не эффект. Open-Meteo: геокодинг города, затем текущая погода в выбранных единицах. Пока запрос идёт, предыдущий результат скрыт и виден текст загрузки. Успех показывает город, температуру и описание кода. Ошибка — понятный текст, в консоль ничего не пишется. Очистка эффекта ставит `active = false`: ответ устаревшего запроса и ответ после размонтирования в стейт не попадают. `CityQuery` переехал в `src/types/search.ts`.
- **Options considered:** A — оборвать `fetch` через `AbortController`; B — дождаться ответа, но не писать его в стейт, если запуск эффекта уже устарел. Критерии: что происходит с ответом Paris, если уже ушёл запрос London; можно ли писать в стейт после закрытия экрана; один и тот же приём для поиска и для refetch. Чтение: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** B. «Ответ от Paris надо откинуть, если уже пошел запрос на London, а когда экран закрыли, в стейт писать уже нельзя. Выбираю вариант B с проверкой актуальности, потому что там код проще, не надо ловить AbortError в catch, и этот же прием легко повторить и для поиска, и для refetch.»
- **Concepts explained:** Функция очистки эффекта вызывается перед следующим запуском и при размонтировании. Флаг `active` замыкается на конкретный запуск: новый поиск или размонтирование помечает предыдущий запуск устаревшим. В разработке StrictMode прогоняет эффект дважды, первый ответ отбрасывается тем же флагом.
- **TODO:** тот же флаг для refetch сохранённой локации; кнопка сохранения; тесты после стратегии тестов.

## 2026-12-14 — Разбор гонки Paris / London

- **Did:** Код эффекта не менялся. Студент проговорил, что происходит, если London ушёл, пока Paris ещё грузится.
- **Options considered:** Не было — проверка понимания уже выбранной очистки через флаг `active`.
- **Decision & justification:** «Сначала срабатывает handleSearch, и экран остаётся в состоянии loading, а старый результат чистится. Потом перед запуском нового эффекта для London React вызывает очистку от эффекта Paris и ставит там active в false. Сам промис Paris при этом не отменяется и продолжает идти в сети, но когда он придёт, то увидит active false и просто ничего не запишет в стейт. А на экране всё это время так и крутится загрузка, пока не вернётся ответ по London.»
- **Concepts explained:** Подтвердили: очистка помечает старый запуск, сеть его не обрывает, в стейт пишет только актуальный эффект.
- **TODO:** кнопка Save и refetch карточки тем же флагом.

## 2026-12-14 — Сохранение локации и refetch карточки

- **Did:** Кнопка Save на успешном поиске добавляет `SavedLocation` со статусом `success` и уже известной погодой. Id — новый `crypto.randomUUID()`, поэтому тот же город можно сохранить ещё раз. Список рисует `SavedLocations` / `LocationCard`. Refresh шлёт `refetchStart` (старая погода на карточке остаётся, кнопка на время загрузки выключена). Эффект карточки при `status === 'loading'` запрашивает погоду по сохранённым координатам и по ответу шлёт `refetchSuccess` или `refetchError`. Очистка ставит `active = false`, в том числе если карточку сняли через Remove. Поиск переехал в `SearchPanel`, чтобы `App` держал только список.
- **Options considered:** Отдельного развилка не было: очистка refetch — тот же вариант B, что уже записан для `useEffect`. Кнопка Refresh выключена, пока статус `loading`, чтобы второй клик не выглядел как новый запрос: зависимости эффекта при повторном `loading` не меняются.
- **Decision & justification:** Повтор уже выбранного приёма. «Этот же прием легко повторить и для поиска, и для refetch.»
- **Concepts explained:** Эффект на карточке повторяет флаг поиска. Remove размонтирует карточку, очистка не даёт опоздавшему ответу записать стейт. `refetchStart` не трогает `weather`, поэтому на время Updating старые градусы остаются.
- **TODO:** тесты после стратегии тестов; сохранение списка в `localStorage` после решения про свой хук.

## 2026-12-14 — Разбор Remove во время refetch

- **Did:** Код карточки не менялся. Студент проговорил, что происходит с ответом, если Remove нажат, пока Refresh ещё не вернулся.
- **Options considered:** Не было — проверка понимания флага `active` на `LocationCard`.
- **Decision & justification:** «Когда нажал Refresh, карточка перешла в loading и запустила эффект со своим active = true. Если до ответа нажать Remove, локация удаляется из списка в App, сама LocationCard убирается с экрана (размонтируется), и React сразу вызывает очистку её эффекта — ставит active = false. Когда запрос от сервера всё-таки дойдёт до конца, коллбэк проверит if (!active) return и просто ничего не отправит в dispatch. В итоге в списке останутся только остальные карточки, а удалённая обратно не появится и никаких ошибок не будет.»
- **Concepts explained:** Подтвердили: размонтирование вызывает очистку, опоздавший ответ не делает dispatch.
- **TODO:** граница `useLocalStorage` и что именно переживает перезагрузку.

## 2026-12-14 — useLocalStorage для сохранённых локаций

- **Did:** Добавлен общий `useLocalStorage<T>(key, initialValue, parse)`. Битый JSON, пустое хранилище и сбой записи не роняют приложение: остаётся начальное значение, список в памяти живёт. `App` держит список через этот хук и по-прежнему меняет его чистым `locationsReducer`. При чтении `loading` и `error` превращаются в `success`, если есть кэш погоды, иначе в `idle`; текст ошибки после перезагрузки не восстанавливается. Стили не трогали.
- **Options considered:** A — общий хук в форме `useState`, редюсер вызывается внутри сеттера; B — `useReducer` остаётся источником правды, хук только читает и пишет; C — один узкий `useSavedLocations`, который прячет и редюсер, и хранилище. Критерии: хук тестируется отдельно от дашборда (чтение, запись, битый JSON); редюсер остаётся чистой функцией; что вернуть после перезагрузки в `loading` или `error`. Чтение: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** A. «Хук точно стоит проверять отдельно от всего дашборда: закинул в тест любой ключ и значение, проверил чтение, запись и что сломанный JSON не валит приложение. Редюсер пусть остаётся отдельной чистой функцией, как сейчас, чтобы его можно было отдельно гонять в тестах. Если страница перезагрузилась во время loading или error, лучше возвращать последнюю удачную погоду (статус success, если кэш есть, или idle, если его нет), чтобы при открытии страницы не зависал лоадер от мёртвого запроса. Выбираю вариант A — общий useLocalStorage<T>(key, initialValue) по формату как useState. Так он реально переиспользуемый, как просят в задании, и его легко отдельно протестировать, а locationsReducer всё равно остаётся чистой функцией.»
- **Concepts explained:** Свой хук прячет повторное чтение и запись хранилища. Сеттер такой же, как у `useState`, в том числе функциональная форма. Доменное «как восстановить локацию» живёт в `parseSavedLocations`, не внутри общего хука. Стили отложены, пока на экране не будет Error Boundary.
- **TODO:** тесты хука и редюсера после стратегии тестов; Error Boundary; стили после него.

## 2026-12-14 — Разбор восстановления локации из хранилища

- **Did:** Код хука не менялся. Студент проговорил, что `parseSavedLocations` сделает с Paris, если в хранилище он был `loading`, со старой погодой и `error: 'network'`.
- **Options considered:** Не было — проверка уже выбранного восстановления.
- **Decision & justification:** «weather со старой погодой останется на месте, status поменяется с loading на success (раз кэш погоды уже есть, эффект не полезет сам в сеть и не будет вечного Updating), а error: 'network' сотрётся и станет undefined.»
- **Concepts explained:** Подтвердили: после перезагрузки карточка с кэшем не остаётся в `loading`, поэтому её эффект сам не стартует запрос.
- **TODO:** где стоит Error Boundary, что показывает fallback и как его демонстрирует тестовая кнопка.

## 2026-12-14 — Error Boundary

- **Did:** Классовый `ErrorBoundary` оборачивает поиск и список. Заголовок снаружи. При ошибке рендера fallback показывает «Something went wrong», текст ошибки без стека и кнопку Try again, которая сбрасывает состояние границы и заново монтирует детей. `componentDidCatch` пишет ошибку и component stack в консоль. Кнопка Trigger test error внутри границы на следующем рендере бросает тестовую ошибку. Стили не менялись.
- **Options considered:** Где граница: вокруг поиска и списка; только список; только текущий результат; две отдельные. Fallback: сброс детей, перезагрузка страницы или только текст. На экране: спокойная фраза или фраза плюс текст ошибки, без стека. Критерии: остаётся ли поиск, если падает список, и наоборот; можно ли вернуться без полной перезагрузки; кнопка видна и бросает ошибку именно на рендере. Чтение: `docs/README.md` → Error Boundary.
- **Decision & justification:** «Ставим одну границу вокруг поиска и списка, а заголовок пусть остаётся снаружи — для такого небольшого дашборда это проще всего и шапка всегда видна. В fallback показываем короткое понятное сообщение (можно и с самим текстом ошибки, но без страшного стек-трейса) и кнопку сброса, чтобы перерисовать детей без перезагрузки всей страницы. А саму ошибку, как и положено, логируем в консоль через componentDidCatch. Тестовую кнопку положим внутрь границы, чтобы она была сразу видна и понятно называлась.»
- **Concepts explained:** Граница ловит только ошибку рендера детей. Клик сам по себе не ловится: кнопка ставит флаг, а бросок происходит на следующем рендере. Сброс убирает fallback, дети монтируются заново, поэтому тестовый флаг не остаётся.
- **TODO:** тесты после стратегии тестов; стили, когда граница уже на экране.

## 2026-12-14 — Разбор сброса Error Boundary

- **Did:** Код границы не менялся. Студент проговорил, почему после Try again тестовая ошибка не повторяется.
- **Options considered:** Не было — проверка уже собранного сброса.
- **Decision & justification:** «Старый ErrorTrigger, где флаг стал true, размонтировался. Try again заново монтирует детей с нуля, появляется новый ErrorTrigger со стартовым shouldThrow = false, поэтому ошибка не вылетает по кругу и форма со списком возвращаются.»
- **Concepts explained:** Подтвердили: fallback заменяет детей, сброс монтирует их заново, старый флаг не переживает размонтирование.
- **TODO:** стили дашборда.

## 2026-12-14 — Стили дашборда

- **Did:** Собрали общий вид: фон страницы, карточки поиска, текущей погоды и сохранённых локаций, кнопки Search/Save/Try again выделены, Remove и тестовая кнопка тише, ошибки цветом текста без стека. Поведение не менялось.
- **Options considered:** Отдельного развилка не было — студент попросил навести стили после того, как все блоки уже на экране.
- **Decision & justification:** «Всё сходится, погнали наводить стили.»
- **Concepts explained:** Классы только отличают роли кнопок и сообщений. Раскладка по-прежнему на flex и переносится на узком окне.
- **TODO:** тесты после стратегии тестов.

## 2026-12-14 — Стратегия тестов

- **Did:** Зафиксировали, что проверять и чем подменять сеть. Первым куском добавлены тесты `locationsReducer`: add без дубля id, remove, refetchStart (loading, error сброшен, weather на месте, чужая карточка та же ссылка), refetchSuccess и refetchError. Неизвестный id возвращает тот же массив.
- **Options considered:** Мок сети: A — `vi.mock` на `src/api/openMeteo.ts`; B — MSW перехватывает `fetch`. Критерии: как задать успех, «город не найден» и обрыв связи; не проверяет ли тест URL и JSON вместо текста на экране. Что считать поведением (тексты, кнопки, роли) и что деталью (классы, внутренний стейт). Редюсер и хук — отдельно, без рендера дашборда. Чтение: `docs/README.md` → Testing strategy (Vitest, React Testing Library).
- **Decision & justification:** A. «Берём вариант A (vi.mock на src/api/openMeteo.ts) так проще и быстрее всего задавать нужные ответы (успех, «город не найден» или ошибку сети), не тащить лишнюю библиотеку MSW и не привязывать UI-тесты к деталям JSON от Open-Meteo.» «Компоненты тестируем только по тому, что видит и делает пользователь на экране (тексты, кнопки, роли), а не по CSS-классам или внутреннему стейту. А locationsReducer и хук useLocalStorage проверяем отдельно, без рендера всего дашборда.»
- **Concepts explained:** Редюсер тестируется как чистая функция: на вход список и действие, на выход следующий список. `toBe` проверяет, что массив не пересобирался, когда менять было нечего.
- **TODO:** тесты `useLocalStorage` и `parseSavedLocations`; затем UI: поиск, ошибка, сохранение, граница.

## 2026-12-14 — Ссылки в тесте редюсера

- **Did:** Код редюсера не менялся. Студент объяснил, зачем в тесте сравнивать ссылки.
- **Options considered:** Не было — проверка уже записанных тестов `locationsReducer`.
- **Decision & justification:** «React сравнивает стейт именно по ссылкам: если ничего реально не поменялось (как при лишнем add или неизвестном id), та же ссылка на массив не даёт React зря перерисовываться, а неизменная ссылка на London доказывает, что при обновлении одной карточки редюсер не мутирует и не пересоздаёт зря соседние элементы.»
- **Concepts explained:** Подтвердили: `toBe` ловит ту же ссылку. Новый массив нужен только когда состав или элемент реально меняется.
- **TODO:** тесты хука и разбора хранилища.

## 2026-12-14 — Тесты useLocalStorage

- **Did:** `useLocalStorage` проверяется через `renderHook`, без дашборда: пустой ключ даёт начальное значение и записывает его, готовый JSON читается, сеттер пишет следующее значение, битый JSON и отказ `parse` возвращают начальное значение, сбой `setItem` оставляет значение в памяти. `parseSavedLocations` проверяется отдельно: `loading`/`error` с кэшем становятся `success` без текста ошибки, без кэша — `idle`, битый элемент выкидывается, не-массив бросает `TypeError`.
- **Options considered:** Отдельного развилка не было. Граница уже выбрана: хук общий и тестируется на простом значении, правила списка живут в `parse`.
- **Decision & justification:** «Погнали к тестам useLocalStorage.» Ранее: хук проверять отдельно (чтение, запись, битый JSON), редюсер остаётся чистой функцией, после перезагрузки в `loading`/`error` вернуть последнюю погоду или `idle`.
- **Concepts explained:** Хук не знает про погоду. Он зовёт переданный `parse` и глотает любую ошибку чтения. Что сделать с `loading` и старым `error`, решает `parseSavedLocations`.
- **TODO:** UI-тесты: поиск, ошибка, сохранение, Error Boundary. Мок `src/api/openMeteo.ts`.

## 2026-12-14 — Граница хука и parse

- **Did:** Код не менялся. Студент объяснил, почему битый JSON проверяет хук, а `loading` → `success` проверяет `parseSavedLocations`.
- **Options considered:** Не было — проверка уже записанного разделения.
- **Decision & justification:** «Потому что у них разная зона ответственности: useLocalStorage — это общий хук, который должен безопасно прочитать localStorage, поймать битый JSON и не знать ничего про погоду, а превращение loading в success и прочие правила локаций это уже бизнес-логика самой доменной модели, поэтому за неё отвечает parseSavedLocations.»
- **Concepts explained:** Подтвердили: хук глотает ошибку чтения, домен решает, какой статус вернуть.
- **TODO:** UI-тесты.

## 2026-12-14 — UI-тесты

- **Did:** Экран проверяется через роли и тексты, `fetchCurrentWeather` и `fetchCachedWeather` подменены `vi.mock`. Пустой город не ищет. Успех показывает загрузку, затем градусы. Ошибка сети и «город не найден» — текст в alert. Империя даёт °F. Опоздавший Paris не затирает London. Save появляется в списке и переживает размонтирование. Refresh оставляет старую температуру, потом пишет новую; ошибка refresh не стирает кэш. Remove во время запроса не возвращает карточку. Trigger test error прячет форму, заголовок остаётся, ошибка пишется в консоль, Try again возвращает поле. Отдельно `openMeteo.ts` гоняется с подменённым `fetch`, без сети: так модуль, который UI-мок подменяет целиком, тоже покрыт. Покрытие выше порога задания.
- **Options considered:** Мок уже выбран: A, `vi.mock` на `src/api/openMeteo.ts`. Компоненты — по экрану, редюсер и хук — отдельно.
- **Decision & justification:** «Всё понятно, погнали к UI-тестам.»
- **Concepts explained:** UI-тест говорит API «верни Paris» или «брось TypeError» и смотрит текст на экране. Форма JSON Open-Meteo проверяется только в тесте самого модуля, где `fetch` тоже подменён.
- **TODO:** выкладка и ссылка в пул-реквесте, когда тесты уже зелёные.

## 2026-12-14 — Разбор опоздавшего ответа Paris

- **Did:** Код и тесты не менялись. Студент проговорил, почему после `paris.resolve` на экране остаётся «Loading weather…».
- **Options considered:** Не было — проверка уже записанного флага `active` и UI-теста гонки.
- **Decision & justification:** «Потому что когда запустили второй поиск по London, эффект от Paris уже сработал свою очистку и поставил active = false. Из-за этого, когда paris.resolve наконец дошёл, коллбэк проверил if (!active) return и проигнорировал этот ответ а запрос по London в этот момент ещё не успел зарезолвиться, поэтому на экране так и продолжает висеть Loading weather.»
- **Concepts explained:** Подтвердили: очистка не обрывает сеть, она только запрещает старому ответу писать стейт. Пока London не вернулся, экран остаётся в загрузке.
- **TODO:** выкладка и ссылка в пул-реквесте.

## 2026-12-14 — Площадка для выкладки

- **Did:** Код не менялся. Стили перед выкладкой отложили. Ветка `functional-components_ruslan011dev` уже на GitHub.
- **Options considered:** Vercel или Netlify. Критерий: статический `dist` после `pnpm build`, живая ссылка в описании PR в `functional-components`.
- **Decision & justification:** «Давай передумал сделаю на netlify.»
- **Concepts explained:** Сборка та же: `pnpm build` кладёт сайт в `dist`. На Netlify публикуется эта папка, Node 24 из-за `engines` в `package.json`.
- **TODO:** адрес Netlify в описании пул-реквеста.

## 2026-12-14 — Английская версия журнала

- **Did:** Ниже добавлен полный английский перевод этого журнала. Решения и код не менялись.
- **Options considered:** Отдельного развилка не было — студент попросил английскую версию рядом с русской.
- **Decision & justification:** «Ты можешь ли changelog английскую версию добавить.»
- **Concepts explained:** Цитаты в английском блоке — перевод тех же формулировок, не новые решения.
- **TODO:** адрес Netlify в описании пул-реквеста.

# Decision log — Weather Dashboard (Task 1) — English

English translation of the log above. The quoted lines are the same decisions, translated.

## 2026-12-14 — State tool for saved locations

- **Did:** Chose `useReducer` for the saved-locations collection and each item's fetch lifecycle. The city and the units stay inside `SearchBar`; only submit goes up. Added `src/types/location.ts`: `Units`, `Status`, `CachedWeather`, `SavedLocation`, `LocationsState`, `LocationAction`. The reducer function was not written yet.
- **Options considered:** A — `useState` (the next list is built in the handlers, or in pure functions next to them); B — `useReducer` (every transition lives in one `(state, action) => nextState`). Criteria: keeping add / remove / refetch consistent, how `idle → loading → success/error` is expressed across related fields, how to unit-test the update without a render. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** B, `useReducer`. "When each location has several related fields at once (status, weather, error) and several scenarios such as add, remove, and refetch, I would rather keep every transition in one reducer function instead of spreading them across handlers — that way it is harder to forget to reset something, and tests can just run (state, action) => nextState without a render." `SearchBar` boundary: the city input and the `metric` / `imperial` choice live inside the component; `App` only receives submit.
- **Concepts explained:** `useState` stores a value, and the next step is built where the setter is called. `useReducer` stores the same value, but every step goes through one pure function; the component only sends an action.
- **TODO:** the reducer function and its tests; `SearchBar`; current-search state (separate from the list).

## 2026-12-14 — Saved-location reducer transitions

- **Did:** Added a pure `locationsReducer` in `src/state/locationsReducer.ts`. A new location is appended; a repeated `id` is not duplicated. `remove` drops the item by `id`. `refetchStart` sets `loading` and clears `error`, and does not touch `weather`. `refetchSuccess` writes the new `weather`, status `success`, and an empty `error`. `refetchError` writes the error text and status `error`; the previous `weather` stays. If the `id` is missing, the same array is returned.
- **Options considered:** The student specified the transition bodies after choosing `useReducer`. There was no separate "which state manager" fork here.
- **Decision & justification:** "add — adds a new location to the list (and if that id is already there, does not duplicate it). remove — removes the array item with the matching id. refetchStart — for that location sets status: 'loading' and resets error to undefined, but leaves weather as it was, so the old cached weather does not disappear while the new one is loading. refetchSuccess — sets status: 'success', writes the new weather, and makes sure error is empty (undefined). refetchError — sets status: 'error', writes the text into error, and does not wipe the previous weather if it was there."
- **Concepts explained:** The reducer does not mutate the old array: it either returns it as-is or builds a new one. Neighbouring locations stay the same objects; only the found item changes.
- **TODO:** reducer tests (after the testing-strategy decision); `SearchBar`; current-search state.

## 2026-12-14 — Walkthrough of refetchStart

- **Did:** Reducer code did not change. The student walked through the transition for a location with `id: '1'`.
- **Options considered:** None — a check of the transitions already logged.
- **Decision & justification:** "After refetchStart the location with id: '1' will have status: 'loading', error: undefined (the old 'network' error is wiped), and weather with tempC: 5 stays in place. The array comes back new (a copy via slice()), the id: '1' object is rebuilt too, and every other array element is not changed at all and stays the same object."
- **Concepts explained:** Immutability: a new array and a new object only for the affected location; the other elements are the same references.
- **TODO:** `SearchBar` (units control, default units, empty query, whether the field is cleared after submit).

## 2026-12-14 — SearchBar

- **Did:** Added `SearchBar`: controlled `useState` for the city and the units, a `<select>` for `metric` / `imperial`, default `metric`. An empty string after `trim()` does not call `onSubmit`. After a real submit the trimmed city name stays in the input. `App` stores the latest `CityQuery` and shows it in the results block. No weather request yet.
- **Options considered:** Units control — `<select>` or radio. Default units — `metric` or `imperial`. Empty input — reject it in `SearchBar` or pass it to `App`. After submit — clear the field or keep the city. Criteria: label and keyboard, the role in tests (`combobox`), what goes into the search and the saved location, who decides the query is empty, whether the units can be switched and searched again immediately.
- **Decision & justification:** "For the units we take `<select>`: it sits compactly next to the Search button, works with the keyboard via `<label>`, and is easy to find in tests through the combobox role. Default to metric — Celsius is more familiar to most people at the start. An empty input or whitespace only should be rejected by SearchBar itself via trim(), and it should not call onSubmit, so App is not poked for nothing. After submit the city name stays in the input — that way you can switch units and press Search again without typing the city once more."
- **Concepts explained:** A controlled input: the value lives in state, the field only displays it. `onSubmit` receives the already trimmed name and the current units. `App` so far remembers only that query, without weather.
- **TODO:** reducer and form tests (after the testing strategy); weather loading through `useEffect`; the result card.

## 2026-12-14 — Walkthrough of SearchBar submit

- **Did:** Form code did not change. The student walked through the query `  Paris  ` with the default units.
- **Options considered:** None — a check of the `SearchBar` already built.
- **Decision & justification:** "handleSubmit cancels the page reload and trims the spaces — the result is Paris. setCity('Paris') writes the clean Paris, without spaces, into the input. onSubmit sends { name: 'Paris', units: 'metric' } upward. App stores that query and renders Current search: Paris (metric)."
- **Concepts explained:** Confirmed the controlled submit: the trimmed name and the current units go out, and the page does not reload.
- **TODO:** how the `useEffect` cleans up a weather fetch (abort or ignore a stale response), then the request itself.

## 2026-12-14 — Weather fetch and useEffect cleanup

- **Did:** Weather search runs through `useEffect` in `App` when the accepted `CityQuery` changes. The move to `loading` is done by the submit handler, not by the effect. Open-Meteo: geocode the city, then current weather in the selected units. While the request is in flight the previous result is hidden and a loading message is shown. Success shows the city, the temperature, and the code description. Failure shows a readable message and writes nothing to the console. Effect cleanup sets `active = false`: a stale response and a response after unmount do not land in state. `CityQuery` moved to `src/types/search.ts`.
- **Options considered:** A — abort `fetch` with `AbortController`; B — wait for the response, but do not write it to state if that effect run is already stale. Criteria: what happens to the Paris response if a London request has already started; whether state may be written after the screen is closed; the same approach for search and for refetch. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** B. "The Paris response has to be dropped if a London request has already started, and once the screen is closed we must not write to state. I choose variant B with an up-to-date check, because the code is simpler, there is no AbortError to catch, and the same approach is easy to repeat for both search and refetch."
- **Concepts explained:** The effect cleanup runs before the next run and on unmount. The `active` flag is closed over one specific run: a new search or an unmount marks the previous run stale. In development StrictMode runs the effect twice, and the first response is dropped by the same flag.
- **TODO:** the same flag for a saved-location refetch; the save button; tests after the testing strategy.

## 2026-12-14 — Walkthrough of the Paris / London race

- **Did:** Effect code did not change. The student described what happens if London is submitted while Paris is still loading.
- **Options considered:** None — a check of the `active` flag cleanup already chosen.
- **Decision & justification:** "handleSearch runs first, the screen stays loading, and the old result is cleared. Then, before the new London effect starts, React runs the Paris effect cleanup and sets active to false there. The Paris promise itself is not cancelled and keeps going on the network, but when it arrives it sees active false and writes nothing to state. The screen keeps showing the loader the whole time, until the London response comes back."
- **Concepts explained:** Confirmed: cleanup marks the old run, it does not abort the network, and only the current effect writes state.
- **TODO:** the Save button and the card refetch with the same flag.

## 2026-12-14 — Saving a location and refetching a card

- **Did:** The Save button on a successful search adds a `SavedLocation` with status `success` and the weather already known. The id is a new `crypto.randomUUID()`, so the same city can be saved again. The list is rendered by `SavedLocations` / `LocationCard`. Refresh sends `refetchStart` (the old weather stays on the card, the button is disabled while loading). When `status === 'loading'`, the card effect requests weather by the stored coordinates and then sends `refetchSuccess` or `refetchError`. Cleanup sets `active = false`, including when the card is removed. Search moved into `SearchPanel` so `App` only holds the list.
- **Options considered:** No separate fork: refetch cleanup is the same variant B already logged for `useEffect`. Refresh is disabled while the status is `loading`, so a second click does not look like a new request: the effect dependencies do not change on a repeated `loading`.
- **Decision & justification:** Repeating the approach already chosen. "The same approach is easy to repeat for both search and refetch."
- **Concepts explained:** The card effect repeats the search flag. Remove unmounts the card, and cleanup stops a late response from writing state. `refetchStart` does not touch `weather`, so the old degrees stay during Updating.
- **TODO:** tests after the testing strategy; persisting the list in `localStorage` after the custom-hook decision.

## 2026-12-14 — Walkthrough of Remove during refetch

- **Did:** Card code did not change. The student described what happens to the response if Remove is pressed before Refresh returns.
- **Options considered:** None — a check of the `active` flag on `LocationCard`.
- **Decision & justification:** "When I press Refresh, the card goes to loading and starts an effect with its own active = true. If I press Remove before the response, the location is deleted from the list in App, the LocationCard leaves the screen (unmounts), and React immediately runs that effect's cleanup — sets active = false. When the server request finally finishes, the callback checks if (!active) return and simply does not dispatch. The list keeps only the other cards, the deleted one does not come back, and there are no errors."
- **Concepts explained:** Confirmed: unmount runs cleanup, and a late response does not dispatch.
- **TODO:** the `useLocalStorage` boundary and what survives a reload.

## 2026-12-14 — useLocalStorage for saved locations

- **Did:** Added a generic `useLocalStorage<T>(key, initialValue, parse)`. Broken JSON, empty storage, and a failed write do not crash the app: the initial value remains, and the in-memory list stays alive. `App` holds the list through this hook and still updates it with the pure `locationsReducer`. On read, `loading` and `error` become `success` if cached weather exists, otherwise `idle`; the error text is not restored after reload. Styles were not touched.
- **Options considered:** A — a generic hook with a `useState` shape, the reducer called inside the setter; B — `useReducer` stays the source of truth, the hook only reads and writes; C — one narrow `useSavedLocations` that hides both the reducer and the storage. Criteria: the hook is tested apart from the dashboard (read, write, broken JSON); the reducer stays a pure function; what to return after a reload in `loading` or `error`. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** A. "The hook should definitely be checked apart from the whole dashboard: pass any key and value in a test, check read, write, and that broken JSON does not crash the app. The reducer stays a separate pure function, as it is now, so it can be run on its own in tests. If the page reloaded during loading or error, it is better to return the last successful weather (status success if the cache exists, or idle if it does not), so a loader from a dead request does not hang when the page opens. I choose variant A — a generic useLocalStorage<T>(key, initialValue) shaped like useState. Then it is actually reusable, as the task asks, and easy to test on its own, while locationsReducer remains a pure function."
- **Concepts explained:** A custom hook hides the repeated storage read and write. The setter matches `useState`, including the functional form. The domain rule for restoring a location lives in `parseSavedLocations`, not inside the generic hook. Styles wait until the Error Boundary is on screen.
- **TODO:** hook and reducer tests after the testing strategy; Error Boundary; styles after that.

## 2026-12-14 — Walkthrough of restoring a location from storage

- **Did:** Hook code did not change. The student described what `parseSavedLocations` does to Paris if storage held it as `loading`, with old weather and `error: 'network'`.
- **Options considered:** None — a check of the restore rule already chosen.
- **Decision & justification:** "weather with the old weather stays in place, status changes from loading to success (because the weather cache is already there, the effect will not go to the network by itself and there will be no eternal Updating), and error: 'network' is wiped and becomes undefined."
- **Concepts explained:** Confirmed: after reload a card with a cache does not stay in `loading`, so its effect does not start a request on its own.
- **TODO:** where the Error Boundary sits, what the fallback shows, and how the test button demonstrates it.

## 2026-12-14 — Error Boundary

- **Did:** A class `ErrorBoundary` wraps search and the list. The heading stays outside. On a render error the fallback shows "Something went wrong", the error text without a stack, and a Try again button that resets the boundary state and remounts the children. `componentDidCatch` writes the error and the component stack to the console. The Trigger test error button inside the boundary throws a test error on the next render. Styles did not change.
- **Options considered:** Where the boundary sits: around search and the list; the list only; the current result only; two separate ones. Fallback: reset the children, reload the page, or text only. On screen: a calm sentence, or a sentence plus the error text, without a stack. Criteria: whether search remains if the list crashes, and the reverse; whether the user can recover without a full reload; the button is visible and throws during render. Reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** "We put one boundary around search and the list, and the heading stays outside — for a small dashboard that is the simplest, and the header is always visible. The fallback shows a short clear message (the error text itself is fine, but without a scary stack trace) and a reset button, so the children are redrawn without reloading the whole page. The error itself is logged to the console through componentDidCatch, as it should be. The test button goes inside the boundary so it is visible at once and clearly named."
- **Concepts explained:** The boundary catches only a render error in its children. A click by itself is not caught: the button sets a flag, and the throw happens on the next render. Reset removes the fallback and the children mount again, so the test flag does not remain.
- **TODO:** tests after the testing strategy; styles, once the boundary is on screen.

## 2026-12-14 — Walkthrough of resetting the Error Boundary

- **Did:** Boundary code did not change. The student explained why the test error does not repeat after Try again.
- **Options considered:** None — a check of the reset already built.
- **Decision & justification:** "The old ErrorTrigger, whose flag became true, unmounted. Try again mounts the children from scratch, a new ErrorTrigger appears with the starting shouldThrow = false, so the error does not loop and the form and the list come back."
- **Concepts explained:** Confirmed: the fallback replaces the children, reset mounts them again, and the old flag does not survive unmount.
- **TODO:** dashboard styles.

## 2026-12-14 — Dashboard styles

- **Did:** Assembled the overall look: page background, cards for search, current weather, and saved locations, Search/Save/Try again buttons stand out, Remove and the test button are quieter, errors are colored text without a stack. Behavior did not change.
- **Options considered:** No separate fork — the student asked to style the screen once every block was already visible.
- **Decision & justification:** "It all lines up, let's style it."
- **Concepts explained:** Classes only distinguish button and message roles. The layout is still flex and wraps in a narrow window.
- **TODO:** tests after the testing strategy.

## 2026-12-14 — Testing strategy

- **Did:** Settled what to assert and how to replace the network. The first slice is `locationsReducer` tests: add without a duplicate id, remove, refetchStart (loading, error cleared, weather kept, the other card is the same reference), refetchSuccess and refetchError. An unknown id returns the same array.
- **Options considered:** Network mock: A — `vi.mock` on `src/api/openMeteo.ts`; B — MSW intercepts `fetch`. Criteria: how to set up success, "city not found", and a connection failure; whether the test checks a URL and JSON instead of the text on screen. What counts as behavior (texts, buttons, roles) and what counts as a detail (classes, internal state). The reducer and the hook are tested separately, without rendering the dashboard. Reading: `docs/README.md` → Testing strategy (Vitest, React Testing Library).
- **Decision & justification:** A. "We take variant A (vi.mock on src/api/openMeteo.ts): it is the simplest and fastest way to set the responses we need (success, 'city not found', or a network error), without pulling in the extra MSW library and without tying UI tests to Open-Meteo JSON details." "Components are tested only by what the user sees and does on screen (texts, buttons, roles), not by CSS classes or internal state. locationsReducer and the useLocalStorage hook are checked separately, without rendering the whole dashboard."
- **Concepts explained:** The reducer is tested as a pure function: a list and an action in, the next list out. `toBe` checks that the array was not rebuilt when nothing had to change.
- **TODO:** `useLocalStorage` and `parseSavedLocations` tests; then UI: search, error, save, the boundary.

## 2026-12-14 — References in the reducer test

- **Did:** Reducer code did not change. The student explained why the test compares references.
- **Options considered:** None — a check of the `locationsReducer` tests already written.
- **Decision & justification:** "React compares state by references: if nothing actually changed (an extra add, or an unknown id), the same array reference keeps React from re-rendering for nothing, and an unchanged London reference proves that updating one card does not mutate or needlessly recreate the neighbouring items."
- **Concepts explained:** Confirmed: `toBe` catches the same reference. A new array is needed only when the list or an item actually changes.
- **TODO:** hook tests and the storage parser.

## 2026-12-14 — useLocalStorage tests

- **Did:** `useLocalStorage` is checked with `renderHook`, without the dashboard: a missing key returns the initial value and writes it, existing JSON is read, the setter writes the next value, broken JSON and a rejected `parse` return the initial value, a failing `setItem` keeps the value in memory. `parseSavedLocations` is checked separately: `loading`/`error` with a cache become `success` without the error text, without a cache they become `idle`, a broken item is dropped, a non-array throws `TypeError`.
- **Options considered:** No separate fork. The boundary was already chosen: the hook is generic and tested on a plain value, the list rules live in `parse`.
- **Decision & justification:** "Let's go to the useLocalStorage tests." Earlier: test the hook on its own (read, write, broken JSON), keep the reducer pure, and after a reload in `loading`/`error` return the last weather or `idle`.
- **Concepts explained:** The hook does not know about weather. It calls the given `parse` and swallows any read error. What to do with `loading` and an old `error` is decided by `parseSavedLocations`.
- **TODO:** UI tests: search, error, save, Error Boundary. Mock `src/api/openMeteo.ts`.

## 2026-12-14 — Hook versus parse

- **Did:** Code did not change. The student explained why broken JSON is the hook's test and `loading` → `success` is `parseSavedLocations`.
- **Options considered:** None — a check of the split already logged.
- **Decision & justification:** "Because they have different responsibilities: useLocalStorage is a generic hook that must safely read localStorage, catch broken JSON, and know nothing about weather, while turning loading into success and the other location rules are business logic of the domain model, so parseSavedLocations owns that."
- **Concepts explained:** Confirmed: the hook swallows a read error, and the domain decides which status to return.
- **TODO:** UI tests.

## 2026-12-14 — UI tests

- **Did:** The screen is checked through roles and text. `fetchCurrentWeather` and `fetchCachedWeather` are replaced with `vi.mock`. An empty city does not search. Success shows loading, then the degrees. A network error and "city not found" are alert text. Imperial shows °F. A late Paris does not overwrite London. Save appears in the list and survives unmount. Refresh keeps the old temperature, then writes the new one; a refresh error does not wipe the cache. Remove during a request does not bring the card back. Trigger test error hides the form, the heading stays, the error is written to the console, Try again brings the field back. `openMeteo.ts` is also run with `fetch` replaced and no network, so the module the UI mock replaces entirely is covered too. Coverage is above the task threshold.
- **Options considered:** The mock was already chosen: A, `vi.mock` on `src/api/openMeteo.ts`. Components by the screen, the reducer and the hook separately.
- **Decision & justification:** "All clear, let's go to the UI tests."
- **Concepts explained:** A UI test tells the API "return Paris" or "throw TypeError" and looks at the text on screen. The Open-Meteo JSON shape is checked only in the module's own test, where `fetch` is mocked too.
- **TODO:** deploy and the link in the pull request, once the tests are green.

## 2026-12-14 — Walkthrough of the late Paris response

- **Did:** Code and tests did not change. The student explained why the screen still shows "Loading weather…" after `paris.resolve`.
- **Options considered:** None — a check of the `active` flag and the race UI test already logged.
- **Decision & justification:** "Because when the second search for London started, the Paris effect had already run its cleanup and set active = false. So when paris.resolve finally arrived, the callback checked if (!active) return and ignored that response, and the London request had not resolved yet, so the screen keeps showing Loading weather."
- **Concepts explained:** Confirmed: cleanup does not abort the network, it only stops the old response from writing state. Until London returns, the screen stays on loading.
- **TODO:** deploy and the link in the pull request.

## 2026-12-14 — Deploy host

- **Did:** Code did not change. Style tweaks before deploy were postponed. Branch `functional-components_ruslan011dev` is already on GitHub.
- **Options considered:** Vercel or Netlify. Criterion: a static `dist` after `pnpm build`, and a live link in the PR description into `functional-components`.
- **Decision & justification:** "I changed my mind, I'll deploy on Netlify."
- **Concepts explained:** The build is the same: `pnpm build` puts the site in `dist`. Netlify publishes that folder, on Node 24 because of `engines` in `package.json`.
- **TODO:** the Netlify URL in the pull request description.

## 2026-12-14 — English version of the log

- **Did:** This English translation of the log was added. Decisions and code did not change.
- **Options considered:** No separate fork — the student asked for an English version next to the Russian one.
- **Decision & justification:** "Can you add an English version of the changelog."
- **Concepts explained:** Quotes in this English block are translations of the same wording, not new decisions.
- **TODO:** the Netlify URL in the pull request description.

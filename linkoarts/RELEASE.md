**English** · [Русский ниже](#русский)

> **0.32: button prompts that follow what you play with.** Same base as 0.31 (larp v1.2.3). A test build: **not
> started by us before the release.** If it runs worse for you, LinkoArts Launcher's Changes tab goes back to 0.31.

### New in 0.32

- **Live button prompts** (F10 → Controls → Button prompts → **Live**, or `LARP_PROMPTS=live`; LinkoArts Launcher 0.4.9
  turns it on with its "Buttons follow what you play with" switch): pick up the gamepad and the game shows its
  buttons, touch the keyboard or the mouse and it shows keys — PlayStation symbols for a DualSense or DualShock 4,
  Xbox letters for another pad. A screen already on display changes its buttons the next time it opens.
- A drifting stick does not count as using the pad; a mouse bump of one or two counts does not count as the mouse.
- **Not checked yet:** in a real game. GitHub built it and ran the tests.

### Earlier, in 0.31

> **0.31 updates the base to larp v1.2.3** (CNF build, Community Enhanced Fork, now github.com/larpcity/larp,
> main after v1.2.3), with LinkoArts' own changes on top as in 0.30. A test build: **not started by us before the
> release, speed not measured.** If it runs worse for you, LinkoArts Launcher's Changes tab goes back to 0.30 or 0.22.1.

### New in 0.31 (from larp v1.2.0 – v1.2.3, 158 changes)

- **Square shadows and dark patches after a restart on NVIDIA fixed** (larp fixes the order of the game's static
  samplers). Square reflections on NVIDIA fixed too.
- **One-time partial rebuild:** the first start after 0.30 rebuilds the pipelines that use static samplers once
  (larp measured ~31 min on an RTX 3070 Ti, ~10 min on an RTX 5090 Laptop; later starts as quick as before).
- **Shader translation about 40% faster**, fewer multi-second freezes (`quad_mask`), DirectStorage stall fixed,
  many GPU-side speedups, crash fixes (async calls, descriptor slots, heap caches), safer audio decoding.
- **larp's own Russian translation** (by the larp community) for the F10 menu, the F9 overlay, the pipeline banner
  and the advisor replaces ours; the F10 title still says LinkoArts.
- Map zoom with the mouse wheel (`LARP_MAP_MOUSE=wheel`), Alt+Enter remembered, the cursor hidden in gamepad-only
  mode, DualShock 4 light bar, live DualSense light bar and haptics in F10, F9's 1% lows agree.
- Everything LinkoArts added in 0.30 stays: the window's name and number, LinkoArts Launcher's switches and Mode tab,
  F10 Restart through the launcher, MFG Unlocker for RTX 20/30 from the launcher.
- **Not checked yet:** all of it in a real game on our PC, speed, AMD and Intel (no FSR library in the package yet),
  Windows 10.

---

## Русский

> **0.32: подсказки кнопок по тому, чем вы играете.** Основа та же, что в 0.31 (larp v1.2.3). Тестовая сборка: **до
> выпуска мы её не запускали.** Если у вас хуже, на вкладке «Изменения» LinkoArts Launcher можно вернуться на 0.31.

### Что нового в 0.32

- **Подсказки кнопок «На ходу»** (F10 → «Управление» → «Иконки кнопок» → **«На ходу»** или `LARP_PROMPTS=live`;
  LinkoArts Launcher 0.4.9 включает это переключателем «Подсказки на ходу»): взяли геймпад — игра показывает его
  кнопки, тронули клавиатуру или мышь — клавиши. Символы PlayStation для DualSense и DualShock 4, буквы Xbox для
  других геймпадов. Экран, который уже показан, меняет подсказки при следующем открытии.
- Дрейф стика не считается игрой на геймпаде, а сдвиг мыши на пару точек не считается игрой мышью.
- **Ещё не проверено:** в настоящей игре. GitHub собрал билд и прогнал тесты.

### Раньше, в 0.31

> **0.31 — основа обновлена до larp v1.2.3** (CNF build, Community Enhanced Fork, теперь github.com/larpcity/larp,
> main после v1.2.3), правки LinkoArts сверху те же, что в 0.30. Тестовая сборка: **до выпуска мы её не запускали,
> скорость не замерена.** Если у вас хуже, на вкладке «Изменения» LinkoArts Launcher можно вернуться на 0.30 или 0.22.1.

### Что нового в 0.31 (из larp v1.2.0 – v1.2.3, 158 правок)

- **Исправлены квадратные тени и тёмные пятна после перезапуска на NVIDIA** (larp задаёт порядок статических
  сэмплеров игры). Исправлены и квадраты в отражениях на NVIDIA.
- **Один раз частичная пересборка:** первый запуск после 0.30 один раз заново собирает конвейеры со статическими
  сэмплерами (у авторов larp около 31 минуты на RTX 3070 Ti и около 10 минут на RTX 5090 Laptop; дальше запуски
  такие же быстрые, как раньше). Не закрывайте игру, пока идёт полоса вверху.
- **Перевод шейдеров примерно на 40% быстрее**, меньше многосекундных зависаний, исправлен застой DirectStorage,
  много ускорений на стороне видеокарты, исправления вылетов (асинхронные вызовы, слоты дескрипторов, кэши куч),
  безопаснее декодирование звука.
- **Русский перевод самого larp** (от сообщества larp) для меню F10, панели F9, полосы сборки конвейеров и советчика
  заменил наш; в заголовке F10 по-прежнему LinkoArts.
- Зум карты колесом мыши (`LARP_MAP_MOUSE=wheel`), Alt+Enter запоминается, курсор скрыт в режиме только геймпада,
  подсветка DualShock 4, подсветка и вибрация DualSense в F10, «1% low» в панелях F9 совпадают.
- Всё, что LinkoArts добавил в 0.30, осталось: имя и номер в заголовке окна, переключатели и вкладка «Режим»
  LinkoArts Launcher, перезапуск из F10 через лаунчер, MFG Unlocker для RTX 20/30 из лаунчера.
- **Ещё не проверено:** всё это в настоящей игре на нашем ПК, скорость, AMD и Intel (библиотеки FSR в архиве
  пока нет), Windows 10.

Архив без файлов игры и NVIDIA. Раннер собран GitHub Actions из исходников этого репозитория по тегу.

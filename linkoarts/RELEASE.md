**English** · [Русский ниже](#русский)

> **0.30 moves LinkoArts build onto larp** (CNF build, Community Enhanced Fork, github.com/gamingwithhomie/larp),
> with LinkoArts' own changes on top. A test build: **not started by us before the release, speed not measured.**
> If it runs worse for you, LinkoArts Launcher's Changes tab goes back to 0.22.1.

### New in 0.30

- **larp as the base:** its F10 menu with about 70 of the game's own graphics settings changed while playing
  (object, grass and texture distances, shadows, reflections, water, particles, trees, cars), texture detail
  for cards whose memory fills, DLSS / FSR / larp's own frame generation (MVFG), the built-in MFG unlocker for
  RTX 40 and 50 (F10 → MFG Unlocker), keyboard and mouse with key prompts, keyboard driving, DualSense, first-person
  view (F7), `nv-profile`, `zip-logs`, and larp's fixes (a host RAM leak, 5-second stutters, audio).
- **larp's replacement shaders** are in the package (`runner\shader-replace`) as larp publishes them.
- **LinkoArts on top:** the window says LinkoArts and the build's number; **Russian** for the F10 menu, the panels and
  the advisor (by Windows' language, or F10 → Language); LinkoArts Launcher starts it as before (its switch names are
  read by larp), its Mode tab shows and changes the F10 settings in the same `settings.ini`, F10's Restart game goes
  through the launcher, and the launcher's NVIDIA shader heap button works.
- **RTX 20 and 30:** LinkoArts Launcher 0.4.5 can load an external MFG Unlocker DLL you choose in Settings (never
  downloaded by the launcher or shipped here).
- **The first start compiles the shaders anew** and holds the menu until it is done (a bar at the top); later
  starts are quicker. Saves are the same folder as before.
- **Not checked yet:** everything above in a real game on our PC, speed, AMD and Intel (no FSR library in the
  package yet), Windows 10.

---

## Русский

> **0.30 — LinkoArts build на основе larp** (CNF build, Community Enhanced Fork, github.com/gamingwithhomie/larp)
> с правками LinkoArts сверху. Тестовая сборка: **до выпуска мы её не запускали, скорость не замерена.**
> Если у вас хуже, на вкладке «Изменения» LinkoArts Launcher можно вернуться на 0.22.1.

### Что нового в 0.30

- **Основа — larp:** меню F10 примерно с 70 настройками графики самой игры, которые меняются прямо во время игры
  (дальность объектов, травы и текстур, тени, отражения, вода, частицы, деревья, машины), детализация текстур для
  карт, у которых кончается видеопамять, DLSS / FSR / собственная генерация кадров larp (MVFG), встроенный MFG
  unlocker для RTX 40 и 50 (F10 → MFG Unlocker), клавиатура и мышь с подсказками клавиш, вождение с клавиатуры,
  DualSense, вид от первого лица (F7), `nv-profile`, `zip-logs` и исправления larp (утечка оперативной памяти,
  рывки раз в 5 секунд, звук).
- **Заменённые шейдеры larp** лежат в архиве (`runner\shader-replace`) в том виде, в каком их публикует larp.
- **Сверху LinkoArts:** в заголовке окна LinkoArts и номер билда; **русский язык** меню F10, панелей и советчика
  (по языку Windows или F10 → Язык); LinkoArts Launcher запускает билд как раньше (larp понимает его переключатели),
  вкладка «Режим» показывает и меняет настройки F10 в том же `settings.ini`, кнопка F10 «Перезапустить игру»
  работает через лаунчер, кнопка кучи шейдеров NVIDIA в лаунчере работает.
- **RTX 20 и 30:** LinkoArts Launcher 0.4.5 подключает внешнюю DLL MFG Unlocker, которую вы выбираете в настройках
  (лаунчер её не скачивает, в архиве её нет).
- **Первый запуск заново собирает шейдеры** и держит меню, пока сборка не закончится (полоса вверху экрана);
  следующие запуски быстрее. Сохранения — в той же папке, что и раньше.
- **Ещё не проверено:** всё перечисленное в настоящей игре на нашем ПК, скорость, AMD и Intel (библиотеки FSR в
  архиве пока нет), Windows 10.

Архив без файлов игры и NVIDIA. Раннер собран GitHub Actions из исходников этого репозитория по тегу.

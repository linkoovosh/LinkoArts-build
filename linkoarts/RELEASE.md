**English** · [Русский ниже](#русский)

A test build for NVIDIA cards with 8 GB.

> **0.15 is build 0.14 with a new default keyboard layout: the one PC players know from GTA V.**
> Nothing else in the runner changed, so the numbers of 0.14 stand (one PC: RTX 4060 8 GB,
> Ryzen 5 7500F, 32 GB; 1 Dec 2026, Series S profile, DLSS Balanced): 24.2-24.8 frames a second at
> the dock with the speed settings, up to 28-30 in the lightest views. Before its release this build was started once on that PC: it reached the world at 22 frames a second, and the start screens went by on Enter as before. The new keys themselves were checked by the runner's own tests on GitHub, not yet by play.
> The shader cache of 0.14 fits: after 0.14 there is nothing to prepare again. If it runs worse
> for you, builds 0.14 and 0.12 are on this page too.

### New in 0.15

- **GTA V's keyboard layout by default**: `Shift` sprint, `Space` jump, `R` reload and melee, `F`
  get in a vehicle, `Tab` weapon wheel, `Q` cover, `Ctrl` stealth, `C` or the middle mouse button
  look behind, `V` camera, `E` context action, `Esc` or `P` the menu; `Enter` and `Backspace`
  still select and go back in menus. Driving: `W` / `S` throttle and brake, `Space` handbrake,
  `E` horn, `F` get out. Before: Space or Enter was A, Q / E the bumpers, F and Shift the left
  stick's click, and jumping and getting in a vehicle were on the X and Y keys.
- The game reads gamepad buttons, and the keys are put on buttons. What each button does is
  taken from the base's notes where they say it (Y gets in a vehicle, the left bumper is the
  wheel, the right bumper the handbrake, the left stick's click the horn) and from GTA V's
  gamepad layout elsewhere: tell us if a key does something else in the game.
- Not there: GTA V's character switch on Alt and special ability on Caps Lock.
- The closing line of the shader preparation names today's numbers (25,789 shaders, 196 that do
  not translate). It said 25,756 and 229, and a tester took the difference for a fault.
### New in 0.14

- **New base: VIctory-NVIDIA v2026.11.30.03** (commit `e1251c31`), its authors' three releases of
  30 Nov with 194 pull requests. By their notes: rooms that fell to 4-8 frames a second because of
  particle lights run properly; no grid of white dots in the shade; trees and objects no longer
  vanish while their shader is being made (a short hitch instead); one-frame flashes are gone; a
  crash shortly after the start on some PCs is fixed; on the keyboard F enters vehicles again.
- **Video memory.** When the card is full, a new texture is made from its small levels and shown
  at once instead of staying black, and gets its large levels when room comes (the base's own
  work). In ten minutes of play on the same PC, build 0.12 went 13 % over the card's memory
  budget and fell to 7 frames a second; the new base, 6 % over its budget, stayed at 17-21. One
  play each, in different places: an observation, not a measurement.
- **Fifteen launch settings of the base's authors**, each group measured here before it went in
  (the dock, one session): eight for speed, 24.2-24.8 frames a second in three runs against
  22.7-24.0 in four without them; seven for memory, the same frame rate with about 1 GB less
  memory committed and 0.9 GB less shared GPU memory.
- **From foxhound v0.8.2** (readmet3xt-lab, the base's own base): on NVIDIA cards the shaders' max,
  min, med3 and legacy multiply are written as the card's own instructions (`VICTORY_HOST_FLOAT`,
  on; its authors' gain was in a night city frame, at the dock here it measured no difference),
  and a fourth kind of GPU particle emitter is translated instead of dropped. Two water switches
  came with it, off.
- **The window is named after the build**: `LinkoArts | v0.14 | 24 fps ...` (after the first
  seconds, in which it keeps the caption the game gives it).
- **Shaders have to be prepared again** (`Подготовка шейдеров (один раз).cmd`, or the launcher's
  button): the base translates them differently, and the build keeps its cache in a folder of its
  own, `cache-victory-nvidia-b4`. The cache of 0.12 is not touched.
- **Tried for this build and left out**, with the reason: texture levels on demand (textures stay
  unloaded: pale characters, dark walls); telling the game its own memory use instead of the
  whole program's (it asks once, at the start, when both answers are the same); the low-memory
  set of VIctory-Turing (2 frames a second slower on a PC with 32 GB). VIctory-Turing's code
  changes are on the `next` branch and not in this build: the runner with them ended at the
  start twice in 17 starts, the one without them never in 13.
- There was no build 0.13.

### How to run it

The easy way is **LinkoArts Launcher** (the release named so on this page): it downloads this
build, checks it and starts it, and its Changes tab can go back to the previous build.

By hand:

1. Unpack all of `LinkoArts-build.zip` into the game's folder, next to `Game`.
2. Once: `Подготовка шейдеров (один раз).cmd` (Prepare shaders). **Needed again after 0.12 and older, not after 0.14.**
3. Optional, once: `Скачать DLSS (один раз).cmd` (Download DLSS).
4. `Играть.cmd` (Play).

The English how-to is [linkoarts/HOW-TO-RUN.en.md](https://github.com/linkoovosh/LinkoArts-build/blob/main/linkoarts/HOW-TO-RUN.en.md); the manual inside the archive is in Russian.

The archive contains no game files and no NVIDIA files. The runner `runner\LinkoArts-VI.exe` is built from this repository's source at this tag (base commit `e1251c31` plus the local changes); the file is not signed.

---

## Русский

Тестовый билд для видеокарт NVIDIA с 8 ГБ.

> **0.15 — это билд 0.14 с новой раскладкой клавиатуры по умолчанию: как в GTA V на ПК.**
> Больше в раннере ничего не менялось, поэтому цифры 0.14 в силе (один ПК: RTX 4060 8 ГБ,
> Ryzen 5 7500F, 32 ГБ; 01.12.2026, профиль Series S, DLSS Balanced): 24,2–24,8 кадра в секунду у
> причала с настройками на скорость, в самых лёгких видах до 28–30. Перед выпуском этот билд один раз запущен на том же ПК: он вошёл в мир на 22 кадрах в секунду, стартовые экраны прошли по Enter, как раньше. Сами новые клавиши проверены тестами раннера на GitHub, игрой — ещё нет.
> Кэш шейдеров от 0.14 подходит: после 0.14 готовить заново ничего не нужно. Если у вас он хуже,
> билды 0.14 и 0.12 лежат на этой же странице.

### Что нового в 0.15

- **Раскладка клавиатуры как в GTA V — по умолчанию**: `Shift` — бег, пробел — прыжок, `R` —
  перезарядка и удар, `F` — сесть в машину, `Tab` — круг выбора оружия, `Q` — укрытие, `Ctrl` —
  скрытность, `C` или средняя кнопка мыши — взгляд назад, `V` — вид камеры, `E` — действие, `Esc`
  или `P` — меню; `Enter` и `Backspace` по-прежнему выбирают и возвращают в меню. За рулём: `W` /
  `S` — газ и тормоз, пробел — ручной тормоз, `E` — гудок, `F` — выйти. Раньше: пробел или Enter
  были кнопкой A, Q / E — бамперами, F и Shift — нажатием левого стика, а прыжок и посадка в
  машину стояли на клавишах X и Y.
- Игра читает кнопки геймпада, клавиши назначены на кнопки. Что делает каждая кнопка, взято из
  заметок авторов основы там, где они это говорят (Y — сесть в машину, левый бампер — круг,
  правый бампер — ручной тормоз, нажатие левого стика — гудок), а в остальном — из раскладки
  геймпада GTA V: если какая-то клавиша в игре делает другое, напишите.
- Чего нет: смены персонажа на Alt и особой способности на Caps Lock, как в GTA V.
- Последняя строка подготовки шейдеров называет нынешние числа (25 789 шейдеров, 196 не
  переводятся). Было написано 25 756 и 229, и тестер принял разницу за ошибку.
### Что нового в 0.14

- **Новая основа: VIctory-NVIDIA v2026.11.30.03** (коммит `e1251c31`), три выпуска её авторов за
  30.11 со 194 принятыми правками. По их описанию: комнаты, где частота падала до 4–8 кадров из-за
  света от частиц, идут нормально; в тени нет сетки белых точек; деревья и предметы больше не
  пропадают, пока готовится их шейдер (вместо этого короткая заминка); вспышек на один кадр нет;
  исправлен вылет вскоре после старта на части ПК; на клавиатуре F снова сажает в машину.
- **Память видеокарты.** Когда карта заполнена, новая текстура делается из мелких уровней и
  показывается сразу, а не остаётся чёрной, и получает крупные уровни, когда место появится
  (работа авторов основы). За десять минут игры на том же ПК билд 0.12 ушёл на 13 % выше бюджета
  памяти карты и упал до 7 кадров в секунду; новая основа, на 6 % выше бюджета, держала 17–21.
  По одной игре, в разных местах: это наблюдение, не замер.
- **Пятнадцать настроек запуска от авторов основы**, каждая группа замерена здесь до включения
  (причал, одна сессия): восемь на скорость — 24,2–24,8 кадра в секунду в трёх прогонах против
  22,7–24,0 в четырёх без них; семь на память — частота та же, выделенной памяти меньше примерно
  на 1 ГБ, общей памяти видеокарты — на 0,9 ГБ.
- **Из foxhound v0.8.2** (readmet3xt-lab, основа нашей основы): на картах NVIDIA max, min, med3 и
  старое умножение в шейдерах записаны родными командами карты (`VICTORY_HOST_FLOAT`, включено; у
  авторов выигрыш был в ночном городском кадре, у причала здесь разницы не намерено), и четвёртый
  вид излучателя частиц на карте переводится, а не отбрасывается. Два переключателя воды пришли
  вместе с этим, выключены.
- **Окно названо по билду**: `LinkoArts | v0.14 | 24 fps ...` (после первых секунд, пока оно
  носит название, которое даёт игра).
- **Шейдеры нужно подготовить заново** («Подготовка шейдеров (один раз).cmd» или кнопка в
  запускателе): основа переводит их иначе, и кэш этого билда лежит в своей папке,
  `cache-victory-nvidia-b4`. Кэш билда 0.12 не трогается.
- **Пробовали для этого билда и не взяли**, с причиной: уровни текстур по требованию (текстуры
  остаются непрогруженными: бледные персонажи, тёмные стены); сообщать игре её собственный расход
  памяти вместо расхода всей программы (она спрашивает один раз, на старте, когда оба ответа
  одинаковы); набор экономии памяти из VIctory-Turing (на ПК с 32 ГБ на 2 кадра в секунду
  медленнее). Правки кода VIctory-Turing лежат в ветке `next` и в этот билд не вошли: раннер с
  ними дважды из 17 запусков завершился на старте, без них — ни разу из 13.
- Билда 0.13 не было.

### Как запустить

Проще всего через **LinkoArts Launcher** (релиз с таким названием на этой странице): он сам
скачает этот билд, проверит и запустит, а на вкладке «Изменения» можно вернуться к прежнему билду.

Вручную:

1. Распакуйте `LinkoArts-build.zip` целиком в папку игры, рядом с папкой `Game`.
2. Один раз: «Подготовка шейдеров (один раз).cmd». **После 0.12 и более старых нужно заново, после 0.14 — нет.**
3. По желанию один раз: «Скачать DLSS (один раз).cmd».
4. «Играть.cmd».

Подробности — в `README.md` и `КАК ЗАПУСТИТЬ.txt` внутри архива.

В архиве нет файлов игры и файлов NVIDIA. Раннер `runner\LinkoArts-VI.exe` собран из исходников этого репозитория по этому тегу (коммит основы `e1251c31` + местные правки); файл не подписан.

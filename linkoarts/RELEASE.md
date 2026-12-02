**English** · [Русский ниже](#русский)

A test build for NVIDIA cards with 8 GB.

> **0.16 is build 0.15 with six changes taken from VIctory-Turing, a fork for small cards.** At
> the dock it runs like 0.15: measured on one PC (RTX 4060 8 GB, Ryzen 5 7500F, 32 GB) on 2 Dec
> 2026, Series S profile, DLSS Balanced, 24.2-24.4 frames a second in the usual view against
> 24.1-24.6 on 0.15 in the same session; single five-second stretches reach 25-27 on both. The
> changes are for where the card or the PC's memory is the limit, and that was not measured here.
> **Shaders have to be prepared again**: the translator changed. If it runs worse for you,
> builds 0.15, 0.14 and 0.12 are on this page too, and their shader caches are left untouched.

### New in 0.16

- **Shaders read the game's data four words at a time** (from VIctory-Turing, where the game's
  work on an RTX 2060 went from 74.8 to 71.0 ms a frame). At the dock on an RTX 4060 the frame
  rate is the same with it and without it (24.2 against 23.9-24.8): there the layer's own thread
  is the limit, not the card. It is on for the scenes where the card is.
- **Memory given back to Windows while the PC is short of it** (from Leila, with VIctory-Turing's
  fix): while less than 4 GB of the PC's memory is free, pages the game touched once while
  loading are taken out of the runner's working set. One run here: once, 1.3 GB, the frame rate
  unchanged. `VICTORY_TRIM_BELOW_MB=0` in `-More` turns it off.
- The game's buffers are found by tiers of size instead of a scan over all of them (from
  VIctory-Turing; not measured apart).
- A switch, off: a texture's slot is held until its first upload has run
  (`VICTORY_SHOW_UPLOADED=1`).
- **The V key is the View button, which in the game is the map**, not the camera as the notes of
  0.15 said: the key was right, its name in the manuals was wrong.
- Shader cache folder: `cache-victory-nvidia-b5`.
- Not in this build: VIctory-Turing's cheaper legacy multiply and its packing of shader groups
  (they do not apply to this tree as they are), and its earlier changes, with which the runner
  ended at the start twice in 17 starts.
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
2. Once: `Подготовка шейдеров (один раз).cmd` (Prepare shaders). **Needed again after every earlier build, 0.15 too.**
3. Optional, once: `Скачать DLSS (один раз).cmd` (Download DLSS).
4. `Играть.cmd` (Play).

The English how-to is [linkoarts/HOW-TO-RUN.en.md](https://github.com/linkoovosh/LinkoArts-build/blob/main/linkoarts/HOW-TO-RUN.en.md); the manual inside the archive is in Russian.

The archive contains no game files and no NVIDIA files. The runner `runner\LinkoArts-VI.exe` is built from this repository's source at this tag (base commit `e1251c31` plus the local changes); the file is not signed.

---

## Русский

Тестовый билд для видеокарт NVIDIA с 8 ГБ.

> **0.16 — это билд 0.15 с шестью правками из VIctory-Turing, форка для слабых карт.** У причала
> он идёт как 0.15: замерено на одном ПК (RTX 4060 8 ГБ, Ryzen 5 7500F, 32 ГБ) 02.12.2026, профиль
> Series S, DLSS Balanced — 24,2–24,4 кадра в секунду в обычном виде против 24,1–24,6 у 0.15 в той
> же сессии; отдельные пятисекундные отрезки у обоих доходят до 25–27. Правки рассчитаны на места,
> где упор в видеокарту или в память ПК, а это здесь не замерялось.
> **Шейдеры нужно подготовить заново**: переводчик изменился. Если у вас он хуже, билды 0.15, 0.14
> и 0.12 лежат на этой же странице, их кэши шейдеров этот билд не трогает.

### Что нового в 0.16

- **Шейдеры читают данные игры по четыре слова за раз** (из VIctory-Turing, где работа игры на
  RTX 2060 сократилась с 74,8 до 71,0 мс на кадр). У причала на RTX 4060 частота с этим и без этого
  одна и та же (24,2 против 23,9–24,8): там упор в поток самого слоя, а не в карту. Включено ради
  сцен, где упор в карту.
- **Память возвращается Windows, пока её у ПК мало** (из Leila, с исправлением VIctory-Turing):
  пока свободно меньше 4 ГБ, страницы, которые игра тронула один раз при загрузке, убираются из
  рабочего набора раннера. Один прогон здесь: сработало один раз, 1,3 ГБ, частота та же.
  `VICTORY_TRIM_BELOW_MB=0` через `-More` выключает.
- Буферы игры ищутся по ступеням размера, а не перебором всех (из VIctory-Turing; отдельно не
  замерено).
- Переключатель, выключен: ячейка текстуры придерживается, пока не прошла её первая загрузка
  (`VICTORY_SHOW_UPLOADED=1`).
- **Клавиша V — это кнопка View, которая в игре открывает карту**, а не меняет камеру, как было
  написано в описании 0.15: клавиша была верной, неверной была подпись в инструкциях.
- Папка кэша шейдеров: `cache-victory-nvidia-b5`.
- Не вошло: более дешёвое умножение и упаковка групп шейдеров из VIctory-Turing (к этому коду они
  в готовом виде не подходят) и его более ранние правки, с которыми раннер дважды из 17 запусков
  завершился на старте.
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
2. Один раз: «Подготовка шейдеров (один раз).cmd». **Нужно заново после любого прежнего билда, и после 0.15 тоже.**
3. По желанию один раз: «Скачать DLSS (один раз).cmd».
4. «Играть.cmd».

Подробности — в `README.md` и `КАК ЗАПУСТИТЬ.txt` внутри архива.

В архиве нет файлов игры и файлов NVIDIA. Раннер `runner\LinkoArts-VI.exe` собран из исходников этого репозитория по этому тегу (коммит основы `e1251c31` + местные правки); файл не подписан.

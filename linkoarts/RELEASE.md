**English** · [Русский ниже](#русский)

A test build for NVIDIA cards with 8 GB.

> **0.14 is on a newer base and holds the card's memory better than 0.12.** Measured on one PC
> (RTX 4060 8 GB, Ryzen 5 7500F, 32 GB) on 1 Dec 2026, Series S profile, DLSS Balanced:
> **24.2-24.8 frames a second at the dock with the new speed settings** (0.12 in the same Windows session: 23.4), up to 28-30 in
> the lightest views. The whole table of this build (both groups of settings together) was not measured in a scripted run: its test windows were played in. In twelve minutes of that play there was no crash, with 22-24 frames a second in the lighter scenes and the card over its memory budget most of the time.
> Not checked: frame generation on this base, driving, cards other than that one. If it runs
> worse for you, build 0.12 is on this page too: its shader cache is left untouched.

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
2. Once: `Подготовка шейдеров (один раз).cmd` (Prepare shaders). **Needed again after any earlier build.**
3. Optional, once: `Скачать DLSS (один раз).cmd` (Download DLSS).
4. `Играть.cmd` (Play).

The English how-to is [linkoarts/HOW-TO-RUN.en.md](https://github.com/linkoovosh/LinkoArts-build/blob/main/linkoarts/HOW-TO-RUN.en.md); the manual inside the archive is in Russian.

The archive contains no game files and no NVIDIA files. The runner `runner\LinkoArts-VI.exe` is built from this repository's source at this tag (base commit `e1251c31` plus the local changes); the file is not signed.

---

## Русский

Тестовый билд для видеокарт NVIDIA с 8 ГБ.

> **0.14 стоит на более новой основе и лучше 0.12 держит память видеокарты.** Замерено на одном ПК
> (RTX 4060 8 ГБ, Ryzen 5 7500F, 32 ГБ) 01.12.2026, профиль Series S, DLSS Balanced:
> **24,2–24,8 кадра в секунду у причала с новыми настройками на скорость** (0.12 в той же сессии Windows: 23,4), в самых лёгких
> видах до 28–30. Полная таблица этого билда (обе группы настроек вместе) скриптовым прогоном не замерена: в её тестовых окнах играли. За двенадцать минут такой игры вылетов не было, в лёгких сценах 22–24 кадра в секунду, карта большую часть времени была выше бюджета памяти.
> Не проверено: генерация кадров на этой основе, езда, другие видеокарты. Если у вас он хуже,
> билд 0.12 лежит на этой же странице: его кэш шейдеров этот билд не трогает.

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
2. Один раз: «Подготовка шейдеров (один раз).cmd». **После любого прежнего билда нужно заново.**
3. По желанию один раз: «Скачать DLSS (один раз).cmd».
4. «Играть.cmd».

Подробности — в `README.md` и `КАК ЗАПУСТИТЬ.txt` внутри архива.

В архиве нет файлов игры и файлов NVIDIA. Раннер `runner\LinkoArts-VI.exe` собран из исходников этого репозитория по этому тегу (коммит основы `e1251c31` + местные правки); файл не подписан.

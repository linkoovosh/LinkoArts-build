# LinkoArts build — how to run it

[Русская инструкция](КАК%20ЗАПУСТИТЬ.txt) · [Полное руководство (русский)](README.md)

Test build 0.21 for NVIDIA cards with 8 GB of video memory (AMD and Intel cards get memory settings
of their own; not checked by us on them). **0.21 adds the game's own graphics settings
(`Играть.cmd -Detail high|medium|low|potato`, or the Mode tab of LinkoArts Launcher 0.4.2) and Darner
of 3-4 December.** Prepare the shaders again (new cache folder `cache-victory-nvidia-b7`).

**0.18 is build 0.17 where the mouse
turns the camera without stopping and foxhound 0.8.3's memory work is on** (not measured by us on
an 8 GB card; go back to 0.17 if it runs worse). After 0.16 or 0.17 the shaders need not be
prepared again.

**0.17 is build 0.16 that starts on
Windows 10:** there the runner fetches Microsoft's newer Direct3D 12 (about 22 MB from nuget.org)
at the first start; on Windows 11 it is 0.16, and after 0.16 the shaders need not be prepared again.

**0.16 is build 0.15 with six changes
from VIctory-Turing** (shaders that read the game's data four words at a time, memory given back
to Windows while the PC is short of it); at the dock on an RTX 4060 it runs like 0.15, 24.2-24.4
frames a second against 24.1-24.6. Shaders have to be prepared again: the translator changed. If
it does not start or runs worse, go back to 0.15, 0.14 or 0.12. This is a runner (a
compatibility layer) that starts your own copy of the game. The game itself is not in the archive.

The start files have Russian names; this page says which is which. The messages the scripts
print are in Russian too.

## What you need

- Windows 10 or 11, 64-bit; 32 GB of RAM; the game on an SSD. With 16 GB of RAM, a page file of at
  least 40 GB on an SSD (not tested by us).
- An NVIDIA RTX card with a current driver (the settings were measured on an RTX 4060 8 GB and a
  Ryzen 5 7500F). Other cards may work but were not tested.
- The game's folder with the file `Game\game_scarlett_master.exe`.

## Steps

1. Unpack the **whole** archive. The easiest place for the `LinkoArts-build` folder is the game's
   folder, next to `Game`:

   ```
   ...\<game folder>\Game\game_scarlett_master.exe
   ...\<game folder>\LinkoArts-build\Играть.cmd
   ```

   The game is then found automatically. If it lies elsewhere, open `game-path.txt` in Notepad
   and add one line with the full path to `game_scarlett_master.exe`.

2. **Once**, double-click `Подготовка шейдеров (один раз).cmd` (Prepare shaders, once).
   It takes 2-5 minutes with the processor fully loaded. A normal end is a green line and, above
   it, `25772 shaders in the cache, 213 do not translate` (about two hundred is as it should be).
   **Do it again after 0.15 and earlier builds:** since 0.16 there is another shader translator
   and a cache folder of its own. Again after every earlier build: 0.21 has a new translator and its own cache folder (`cache-victory-nvidia-b7`). The number of shaders in that line may differ.

3. **Once, optional:** `Скачать DLSS (один раз).cmd` (Download DLSS, once) — about 70 MB of
   libraries from NVIDIA's GitHub. With DLSS the game is 4 frames a second faster; it works
   without it as well.

4. Start `Играть.cmd` (Play). Close the browser and other heavy programs first: the game needs
   about 24 GB of memory and the whole card. The runner presses the A button on the start screen
   by itself in the first half minute.

## The start files

| File | Meaning | What it does |
|---|---|---|
| `Играть.cmd` | Play | DLSS balanced (a 1114x626 frame built up to 1920x1080) |
| `Играть (чётче).cmd` | Play, sharper | DLSS quality (1280x720) |
| `Играть (быстрее).cmd` | Play, faster | DLSS performance (960x540) |
| `Играть (макс. скорость).cmd` | Play, top speed | DLSS balanced without sun shadows at middle distance: 1.5-2 frames faster |
| `Играть (генерация кадров).cmd` | Play, frame generation | DLSS frame generation on from the start (RTX 40 and later) |
| `Подготовка шейдеров (один раз).cmd` | Prepare shaders, once | translates the game's shaders into the cache |
| `Скачать DLSS (один раз).cmd` | Download DLSS, once | fetches NVIDIA's libraries |

`Играть.cmd -Dry` starts nothing and prints what it found and what it would run with.
`Играть.cmd -Dlss off` runs without DLSS.

## Controls (no gamepad needed)

| Keys | Action |
|---|---|
| `W A S D` | move |
| mouse (click in the window first; `F9` lets the mouse go) | camera |
| left / right mouse button | fire (right trigger) / aim (left trigger) |
| `Shift` | sprint (A) |
| `Space` | jump (X) |
| `R` | reload, melee (B) |
| `F` | get in a vehicle, get out (Y) |
| `Tab` | weapon wheel (left bumper; the mouse wheel steps through it) |
| `Q` | cover (right bumper) |
| `Ctrl` | stealth (left stick click) |
| `C` or the middle button | look behind (right stick click) |
| `V` | the View button: the map |
| `E` | context action (right on the D-pad) |
| arrows | D-pad |
| `Esc` or `P` | menu |
| `Enter` / `Backspace` | in the game's menus: select / back |
| `Z` / `X` | the triggers without a mouse: left / right |
| `F1` | settings menu (key bindings are there too) |
| `F3` | panel with the frame rate |
| `F5` / `F6` | frame generation off / x2 (where it was started ready) |
| `[` / `]` | mouse sensitivity down / up |
| `F7` / `F8` | the base's own keys: let go of what the runner keeps in memory (`F7` with a long hitch) |

From build 0.15 this is GTA V's PC layout by default. The actions are named after it;
the layout was not tried in the game on this build yet. Driving: `W` throttle, `S` brake and
reverse, `A` / `D` steer, `Space` handbrake, `E` horn, `F` get out, `C` look behind,
`Shift` / `Ctrl` lean forward / back (bikes, boats).

## What to expect

- The first 10-20 seconds after the world loads run at a few frames a second: the driver is
  making pipelines. It passes by itself. The very first launch takes longer than the others.
- After that, on an RTX 4060 8 GB at the dock with DLSS: 23.7-24.9 frames a second. These are
  real frames, without generation. In heavy places (vegetation, the city) 16-18.
- The card's memory is nearly full (6.4-6.8 of 7 GB): close a browser playing video and a
  Discord stream, or expect stutter.
- Windows may ask about an unknown publisher at the first start: the file is not signed.
- Frame generation works only while the game's window is active, and only from about 12-13 real
  frames a second up; below that NVIDIA's library resets it and shows none of its frames.
- It is a test build: the game can close by itself (`exception 0xc0000005` in the log). Save
  often. The guard of 0.11 against one known cause of that is in 0.12 too; others may remain.

## If something goes wrong

- **"Игра не найдена"** (the game was not found): put the folder next to `Game`, or write the
  path into `game-path.txt`.
- **A black screen or missing objects for the first minutes:** the shader cache is empty; run
  the shader preparation (step 2).
- **Very few frames from the start:** something else is using the card or the memory. Close the
  browser, Discord streaming, recording software.
- The log of the last run is `%TEMP%\victory-nvidia.log`. Attach it when you report a problem.

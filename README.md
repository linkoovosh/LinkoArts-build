# LinkoArts build

**English** · [Русский](README.ru.md)

**A build of VIctory-NVIDIA tuned and measured for NVIDIA cards with 8 GB of video memory.**
Test build 0.16 · 2026-12-02 · on VIctory-NVIDIA v2026.11.30.03, with GTA V's keyboard layout by default and six changes from VIctory-Turing; measured on an RTX 4060 8 GB + Ryzen 5 7500F, 32 GB: 24-25 frames a second at the dock

![license](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)
![build](https://img.shields.io/badge/build-0.16%20test-orange)
![gpu](https://img.shields.io/badge/GPU-NVIDIA%20RTX%208%20GB-76b900)
![os](https://img.shields.io/badge/Windows-10%20%2F%2011%20x64-0078d4)

This is a runner: a compatibility layer that starts **your own copy** of a game made for Xbox
Series. The game, its files and NVIDIA's files are not here and never will be. The project is not
affiliated with or endorsed by the game's developer or publisher, or by NVIDIA.

---

## How it came about

The build grew out of one question: can this be played on an ordinary 8 GB card, not only on
top-end ones? On 26 November 2026 the first build that started on an RTX 4060 gave 11 frames a
second at the dock. Three days of the same work followed: take the best open base, run one and
the same scripted scene, find in the logs and profiles where a frame's time goes, and keep only
what adds frames repeatably and does not spoil the picture.

That is how things turned up that no settings page shows: a ready NVIDIA driver profile of
another game that made every frame wait 8-10 ms; a keep-awake load for the card that cost three
frames; a reserve of buffers so small that every seventh launch ran one and a half times slower.
Where it stands today: **24 real frames at the dock where there were 11**, with the card 99 %
busy. From here it is the game itself that limits the card, not the layer.

---

## What you get on an RTX 4060

![Real frames a second by build](docs/linkoarts/fps.en.svg)

Real frames, no frame generation, the same scripted scene (the dock, about 6,000 draw calls a
frame), started from the package itself:

| Launch | Frames a second |
|---|---|
| `Играть.cmd` (Play) — DLSS balanced | **23.7-24.9** |
| `Играть (чётче).cmd` (Play, sharper) — DLSS quality | 22.5-23.9 |
| `Играть.cmd -Dlss off` — no DLSS | 19.0-20.5 |
| `Играть (генерация кадров).cmd` (Play, frame generation) | 21.6 real, **43 on screen** |

In heavy views (thick vegetation, the city: 9,000-12,000 draw calls) it is 16.5-17.8 real frames;
with frame generation 31-33 on screen.

| Build | Dock, usual view | Dock, heavy view |
|---|---|---|
| 0.4 | 19.2-20.4 | 10.9-11.8 |
| 0.5 | 20.9-21.5 | 12.3-12.7 |
| 0.8 | 20-21 | 16.0-16.1 |
| 0.9 | 22.4-23.3 | 16.5-17.7 |
| **0.10**, **0.11** | **23.7-24.9** | 16.3-17.8 |
| 0.12 (VIctory-NVIDIA v2026.11.29.05) | 23.4 (one run, 1 Dec) | 18.7 |
| **0.14**, **0.15**, **0.16** (v2026.11.30.03) | **24.2-24.8** | see below |

0.11 is 0.10 with one known crash taken away (a damaged entry in the runner's own lists is left out
and written to the log instead of being used); the frame rate is the same.

0.12 carried this build's changes onto VIctory-NVIDIA v2026.11.29.05, and 0.14 onto v2026.11.30.03
(the base's three releases of 30 Nov, 194 pull requests). The dock's heavy view is not comparable
between runs on this base (the idle camera shows different wide views), so 0.14 has no number
there. What 0.14 adds is in how it holds the card's memory: when the card is full a new texture is
shown from its small levels instead of black, and in ten minutes of play 0.12 went 13 % over the
card's budget and fell to 7 frames a second where the new base, 6 % over, stayed at 17-21 (one
play each, different places). The whole table of this build (both groups of settings together) was not measured in a scripted run: its test windows were played in. In twelve minutes of that play there was no crash, with 22-24 frames a second in the lighter scenes and the card over its memory budget most of the time. Shaders have to be prepared again; build 0.12 stays on the
releases page. 0.15 is 0.14 with the keyboard layout PC players know from GTA V as the default;
its shader cache is 0.14's. 0.16 adds six changes from VIctory-Turing (shaders that read the game's
data four words at a time, memory given back to Windows while the PC is short of it); at the dock it
measured like 0.15, and its shaders are prepared again.

**The limit, plainly.** In these scenes the RTX 4060 is 99-100 % busy at full clock, and the
game's own commands take about 39 ms of card time a frame. That is a ceiling of roughly 25 frames
at the dock whatever the layer does; no build has 30 real frames in the open world on a card like
this today. More than 30 on screen comes only from frame generation.

---

## What is different from the base

| | |
|---|---|
| **No wait at the present** | NVIDIA's driver has a ready profile of another game for a file named `victory.exe`: under it every frame waited 8-10 ms. The runner is named `LinkoArts-VI.exe`, and a present takes 0.4 ms. |
| **Less CPU work** | The thread that submits commands works 29.5 ms a frame instead of 45: draw constants no longer go through the card, the game's writes to memory are handled without a thousand page-protection changes a frame, textures are re-checked three times less often. |
| **The card's keep-awake load is off** | On an RTX 4060 it cost up to 3 frames a second. |
| **No "slow launches"** | About one launch in seven used to run at 13-14 frames instead of 19-20: the reserve of working buffers was too small. |
| **All 8 GB are used** | The game's geometry and constants live in the card's memory; an idle reserve of about 2 GB went to textures. |
| **Heavy scenes** | Stops of 30-40 ms a frame in vegetation and the city are gone. |
| **No gamepad needed** | The mouse turns the camera, mouse buttons are the triggers, the usual keys work. |
| **Two-click launch** | The game is found automatically, the start button is pressed automatically, DLSS is fetched by one file from NVIDIA's own GitHub. |

The picture is not cut down: full texture resolution, the Series S profile, and only those passes
are off whose results nothing in this build reads (geometry prepared for ray tracing).

Every local change to the code and every launch setting, with what it measured, is listed in
[linkoarts/CHANGES.txt](linkoarts/CHANGES.txt) (in Russian).

---

## LinkoArts Launcher

A window in place of the `.cmd` files. Download `LinkoArts-Launcher.exe` from the release named
**LinkoArts Launcher** on the [Releases](../../releases) page and start it; nothing is installed.

- It downloads this build by itself and checks it against the SHA-256 GitHub gives for it.
- The modes are switches: DLSS (off, quality, balanced, performance), frame generation, fewer
  shadows, a frame cap. It gives the runner exactly what the `.cmd` files do.
- It prepares the shaders once before the first start, and fetches NVIDIA's DLSS files from
  NVIDIA's GitHub when you press the button for it.
- Saves: export to a ZIP, import from one, named checkpoints.
- It updates the build and itself, and can keep other builds you add yourself.

Saves and the shader cache are the folders the `.cmd` files use, so both ways of starting work
side by side. The exe is not code-signed: Windows may ask before it starts.

The launcher is a fork of [VILauncher](https://github.com/dazacode/vilauncher)
(GPL-3.0-or-later), made with its author's leave. Its source is the
[`launcher`](../../tree/launcher) branch of this repository, and its releases are built from that
branch by GitHub Actions.

---

## Quick start

You need: Windows 10/11 x64, an NVIDIA RTX card with 8 GB and a current driver, a CPU with AVX2,
32 GB of RAM, the game on an SSD (the folder with `Game\game_scarlett_master.exe`).

1. Download `LinkoArts-build.zip` from [Releases](../../releases) and unpack **all of it** into
   the game's folder, next to the `Game` folder.
2. Once: run **`Подготовка шейдеров (один раз).cmd`** (Prepare shaders, once) — 2-5 minutes.
3. Optional, once: **`Скачать DLSS (один раз).cmd`** (Download DLSS, once) — about 70 MB of
   NVIDIA's libraries from their GitHub. With DLSS it is 4 frames faster.
4. Start **`Играть.cmd`** (Play).

| Launch file | What it does |
|---|---|
| `Играть.cmd` | DLSS balanced — the main mode |
| `Играть (чётче).cmd` | DLSS quality: sharper, 1 frame slower |
| `Играть (быстрее).cmd` | DLSS performance |
| `Играть (макс. скорость).cmd` | no sun shadows at middle distance, +1.5-2 frames |
| `Играть (генерация кадров).cmd` | DLSS frame generation (RTX 40 and later): twice the frames on screen |

Keys: `W A S D` move, the mouse turns the camera (a click in the window takes the mouse, `F2`
lets it go), `F1` settings menu, `F3` panel with the frame rate, `F5 / F6 / F7` frame generation.

The English how-to: [linkoarts/HOW-TO-RUN.en.md](linkoarts/HOW-TO-RUN.en.md). The full manual,
known problems and what to do when something goes wrong are in Russian:
[linkoarts/README.md](linkoarts/README.md).

---

## How it was checked

- Every setting was measured in one and the same scripted scene (keys are fed by a script), 2 to
  9 runs each; a gain counts only if it repeats.
- Three control scenes: the dock, a walk with camera turns, vegetation at 10,000-12,000 draw
  calls.
- A 15-minute run of the package without a single error in the log.
- There are no pictures of the game in the repository, by the project's rule
  (docs/asset-policy.md); the chart is drawn from the logs' numbers.

What was tried and gave **no** gain (left in the code, switched off, so that others can check):
a processor core of its own for the submitting thread, asking the memory guards from one thread,
tracking writes by 4 KiB, nine of the game's own settings (shadows, grass, reflections, motion
blur, interface resolution).

---

## Build it yourself

The ready runner is in the release archive. From 0.11 on, the runner and the archive are built by
GitHub Actions from the release's tag (`.github/workflows/runner.yml`), not on the author's PC. To
build it from this repository you need Rust (the
version is pinned in `rust-toolchain.toml`) and the MSVC build tools with a Windows SDK:

```powershell
cargo build --release --locked -p victory
```

That gives `target\release\victory.exe`. Put it as `linkoarts\runner\LinkoArts-VI.exe` (the name
matters, see the table above) next to `vcruntime140.dll`, and the `linkoarts` folder is the same
package as in the release.

---

## What is in the repository

| Path | What is there |
|---|---|
| `linkoarts/` | the build's launcher: start files, scripts, manuals, the list of changes |
| `crates/`, `apps/`, `xtask/` | the runner's source: the VIctory-NVIDIA base (commit `e1251c31`, v2026.11.30.03; `41adb551` in build 0.12, `63b902f` up to build 0.11) with the local changes |
| `docs/README-VIctory-NVIDIA.md` | the base's own README, unchanged |
| `docs/linkoarts/` | the frame rate chart |
| `README.ru.md` | this page in Russian |
| branch [`launcher`](../../tree/launcher) | LinkoArts Launcher's source (another program, with its own history) |
| branch [`next`](../../tree/next) | where this build's changes are carried onto newer VIctory-NVIDIA code and compiled by GitHub at every push; builds 0.12 to 0.16 were made from it |

The base's commit history is kept whole; the local changes are separate commits on top of it.

---

## Credits and license

Nearly all of the work here belongs to the authors of the projects this build stands on:

- [VIctory](https://github.com/Marvisak/VIctory) by Marvisak and its contributors: the loader,
  the runtime services, the Direct3D 12 back end, the shader recompiler;
- [VIctory-NVIDIA](https://github.com/trustno1-coder/VIctory-NVIDIA) by trustno1-coder, on the
  foxhound line (readmet3xt-lab): DLSS, frame generation, the settings menu;
- fxceless/victory-fork, codec-d/cool_fox, avatarmanz, Belobug, DexNom and everyone those
  projects name (see [docs/README-VIctory-NVIDIA.md](docs/README-VIctory-NVIDIA.md) and the
  commit history).

LinkoArts build adds settings for 8 GB cards, a few changes to the runner, the launcher and the
documentation.

The license is **GPL-3.0-or-later**, as VIctory's (see [LICENSE](LICENSE)). NVIDIA's libraries
(DLSS, Streamline) are neither in the repository nor in the archives: a script downloads them
from NVIDIA's own GitHub.

This repository contains no files, code or assets of the game. You need your own copy.

# What was changed from VILauncher

LinkoArts Launcher is a modified version of VILauncher 1.2.2 (commit `56b6080` of
https://github.com/dazacode/vilauncher), distributed under the same licence, GPL-3.0-or-later.
This file says what was changed, as the licence asks. The changes were made on 29 November 2026.

## One build in place of a library

- The project list is no longer read from VIPortLive or PortWatch. It holds one fixed entry,
  LinkoArts build (`linkoovosh/LinkoArts-build`), and nothing is asked of any server for it
  (`src-tauri/src/launcher.rs`, `fetch_projects`).
- New module `src-tauri/src/launcher/linko.rs`:
  - **Install and update** download `LinkoArts-build.zip` from the newest release of the build's
    repository (pre-releases included), check its size and SHA-256 against what GitHub's API gives,
    and unpack it. Nothing is cloned with Git or built with Cargo. An update keeps the replaced
    build for one restore.
  - **The unpacker** accepts the ZIP as Windows' own archiver writes it (`\` between path parts),
    leaves out the ZIP's top folder and entries whose names are not ASCII (the package's
    double-click files), and refuses any path that would leave the destination, and symbolic links.
  - **Play** starts the build's runner through its `run` command with the settings the build's own
    `scripts\play.ps1` would set. They are kept as a table (`src-tauri/linkoarts/build-0.10.json`);
    a later build may bring its own as `linkoarts.json`. A test holds the table against what the
    script prints for 264 combinations of its switches (`src-tauri/linkoarts/play-0.10-settings.txt`).
  - **The mode** (DLSS, frame generation, fewer shadows, frame cap, numbers panel, mouse, start
    key, left-out passes) is a new saved setting, a new action (`set_linko_mode`) and a new part of
    the snapshot (`linko`).
- For this build the launcher does not use VILauncher's general machinery where it would change
  what the build was measured with: the known-problem fixers before Play, the watch on another
  fork's F1 menu file, that fork's DLSS switches, the build's own `play` command, launch presets,
  the launcher's graphics settings and memory saver, and the runner's `warm` step.
- The shaders are prepared once per runner with the runner's `shaders` over the four files the
  build's own `shaders.ps1` names, with `VICTORY_HOST_WAVE=32` on NVIDIA cards. A cache the
  build's scripts filled earlier is taken as it is.
- Saves and the shader cache default to the folders the build's own scripts use
  (`%LOCALAPPDATA%\VIctory\data-coolfox`, `...\cache-victory-nvidia-b2`); NVIDIA's files go to
  `...\nvidia-sdk\Streamline\bin\x64`. Uninstalling the build leaves the shader cache.
- No build tools are asked for: the tools check always reports ready.
- New commands without a window: `--print-launch` (what Play would start, nothing is started),
  `--install-build` and `--update` (the launcher's own update).
- The launcher's own updates come from the build's repository: its code is that repository's
  `launcher` branch, and its releases are the ones tagged `launcher-v<version>`. The updater
  reads the list of releases and takes the newest of those (`updater.rs`, `newest`), where
  VILauncher asks for `releases/latest`.
- `src-tauri/src/platform`: `free_ram_gb` (Windows), for the note before Play when memory is short.

## The window

- The sidebar's project list, search, filters, PC-spec fields and "Import a repo or build" are
  replaced by a list of what a start needs (the build, the game files, NVIDIA's files).
- The Graphics tab is replaced by the Mode tab (`src/features/library/graphics-tab.tsx`).
- New Saves tab (`src/features/library/saves-tab.tsx`): export of the current save, import of a
  ZIP, checkpoints, and "Make current" (new action `use_save`), which makes a copy of a listed
  save the one the next Play continues from without starting the game. VILauncher has import and
  export only inside the dialog Play opens; that dialog is kept.
- A new save profile ("Start fresh", a copied save, "Make current") is given the game's own
  settings file of the profile played before (`linko::carry_title_settings`): VILauncher copies
  only the saves, and the game would start such a profile with its default picture settings.
- A save of this build can be moved to `deleted-saves` although it is outside the launcher's
  folder (the saves folder is the one the build's scripts use).
- The Launch options tab keeps only the player's own switches and arguments; branch, presets,
  script options and add-ons are left out.
- Settings: the build tools, default graphics, FSR DLL, Mac runner, pipelines, default launch
  options, controller keys and AI agents sections are left out.
- The legal notice (`LEGAL.md`, `src/i18n/messages/*/legal.ts`) is rewritten for one build; its
  seventh point is now about NVIDIA's files.
- New messages namespace `linko` (English and Russian).
- The accent colour is violet in place of pink.

## Names, links, pictures

- The name, team, folders, links, updater asset names and report links are LinkoArts Launcher's
  (`src-tauri/src/brand.rs`, `tauri.conf.json`, `Cargo.toml`, `package.json`). The version starts
  again at 0.1.0. Settings are not carried over from VILauncher's or Mandyhub's folders.
- VIPortLive's logo, banner and screenshots are removed; the icon is LinkoArts' own
  (`assets/icon.svg`, `src-tauri/icons`).
- The obfuscated list of the game's names used to clean the tracker's texts is removed with the
  code that read the tracker.

## Languages

- The window speaks English and Russian. The Traditional Chinese, Simplified Chinese, French and
  Spanish catalogues are left out, because the texts changed here have no translation in them.

## Left out

- `scripts/vilauncher-agent.mjs` (the AI-agent tool), `scripts/sign-windows.mjs` and the signing
  step, `docs/MACOS.md`, `docs/FALSE-POSITIVES.md`, and the macOS and Linux jobs of the CI
  workflow. The platform code for macOS and Linux is kept, but only Windows is built and released.

Code of VILauncher that this launcher no longer reaches (installing from Git, building with Cargo,
ZIP import, add-ons, presets, the known-problem fixers) is still in the tree, unchanged.

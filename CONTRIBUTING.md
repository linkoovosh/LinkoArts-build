# Contributing to LinkoArts Launcher

Thank you for helping. LinkoArts Launcher is free software under the GPL-3.0-or-later (see [LICENSE](LICENSE) and [LEGAL.md](LEGAL.md)). By contributing you agree that your contribution is released under the same licence.

## Before you start

- **Small fixes** (typos, a clear bug, a small UI fix): open a pull request directly.
- **Anything larger** (a new feature, a new screen, a change to how the build is installed or started): open an issue first and agree the approach. This saves you time.
- **Security problems**: do not open a public issue. See [SECURITY.md](SECURITY.md).

## Where things belong

- **LinkoArts build** (the runner, its frame rates, its crashes in the game) belongs in [its own repository](https://github.com/linkoovosh/LinkoArts-build).
- **LinkoArts Launcher itself** (the window, the install and update, the mode, its warnings, its docs) lives on the `launcher` branch of the same repository: say "launcher" in the issue's title.
- Something that is the same in **VILauncher** is best fixed there too: this is a fork of it.

## Setting up

Only Windows is built and released. You need Windows 10 or 11, Node.js 22, pnpm 10, and Rust stable with the MSVC toolchain and the Visual Studio C++ build tools. WebView2 ships with Windows.

```powershell
git clone --branch launcher https://github.com/linkoovosh/LinkoArts-build LinkoArts-Launcher
cd LinkoArts-Launcher
pnpm install
pnpm tauri dev
```

The UI also runs in a browser with a mock backend (`src/dev/mock.ts`), which is useful for layout work: run `pnpm dev` and open `http://localhost:1420`. Add `?state=fresh`, `ready`, `update`, `job` or `nonvidia`, and `&lang=ru` or `&lang=en`.

## Before you open a pull request

Run the same checks CI runs:

```powershell
pnpm ci:check
```

Add a test for any logic you change when a test is practical.

- If you change a Tauri command or a settings field, update `src/lib/types.ts` and `src/dev/mock.ts` in the same pull request so the browser mock keeps working.
- If you change what a start sets, the table in `src-tauri/linkoarts/` must still match the build's own `scripts\play.ps1`: the test in `src-tauri/src/launcher/linko.rs` says when it does not. Check the result with `LinkoArts-Launcher.exe --print-launch`, which starts nothing.
- Every text the player sees needs its English and its Russian (docs/I18N.md).

## What a change must not do

- Add, download or point to game files.
- Name the game: in the launcher's texts and code it is "the game".
- Promise a frame rate or stability that was not measured. Say the scene and the PC with every number.
- Read, move or delete saves, except where the player asks (the save picker, import and export).

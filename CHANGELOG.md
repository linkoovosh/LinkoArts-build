# Changelog

The release notes for each tag are taken from the section for that version.

LinkoArts Launcher starts from VILauncher 1.2.2. VILauncher's own history is in
[its changelog](https://github.com/dazacode/vilauncher/blob/main/CHANGELOG.md); what was changed
from it is in [CHANGES.md](CHANGES.md).

## 0.1.0

The first version: VILauncher 1.2.2 cut down to one build, LinkoArts build.

### New
- **One build:** the library, its filters and "Import a repo or build" are gone. The window shows LinkoArts build and what a start needs: the build, the game files, NVIDIA's files.
- **Install without building:** the build's ZIP is downloaded from its GitHub releases (about 7 MB) and checked against the size and SHA-256 GitHub gives for it. Git, Rust and the C++ build tools are not needed.
- **Updates with one step back:** a newer release is shown when it is out; updating keeps the replaced build, which can be restored once.
- **Mode tab:** DLSS (off, quality, balanced, performance), frame generation (off, by key, on), fewer shadows, a frame cap, the numbers panel, the mouse as a device, the start-screen key, and the two groups of passes the build leaves out.
- **The build's own settings:** Play gives the runner what the build's `scripts\play.ps1` would, checked by a test over 264 combinations of the script's switches. A later build can bring its own table as `linkoarts.json`.
- **Shared folders:** saves, the shader cache and NVIDIA's files are where the build's own scripts keep them, so a start through `Играть.cmd` and a start through the launcher use the same.
- **Saves tab:** export the current save to a ZIP, import a ZIP, make named checkpoints, and make any of them the save the next Play continues from. A new save profile takes the game's own settings with it.
- **Without a window:** `--print-launch` prints what Play would start, without starting it; `--install-build` installs or updates the build; `--update` updates the launcher itself.
- **The launcher's own updates** come from the releases tagged `launcher-v…` in the build's repository, built by GitHub Actions from the `launcher` branch and checked against GitHub's SHA-256 before they replace the running program.

### Not checked yet
- Play, the shader preparation and Stop have not been run against the real game from this version: the launcher's part was checked up to the command and its variables (`--print-launch`), not beyond.

### Thanks
- **The VIPortLive team** and the author of VILauncher, who allowed this fork, and **Zettrox** and the Mandyhub contributors, whose launcher VILauncher is built on.

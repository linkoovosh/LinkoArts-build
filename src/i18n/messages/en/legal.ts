// The legal notice and the responsibility warnings (notice-dialog.tsx, src/features/shared/responsibility.tsx).
export default {
  /**
   * LEGAL.md's notice, word for word: keep the two in step (LEGAL.md is also in the README and
   * the installer). The English notice governs; translations say so in `translationNote`.
   * The bold lead of each point is its first sentence.
   */
  notice: {
    title: "Before you start",
    intro: "LinkoArts Launcher installs, updates and starts LinkoArts build, a runner for a game you already own. It can also keep other builds you add yourself, from a Git link or a ZIP, and download, build and start them. That is all it does.",
    points: {
      game: "<b>You must provide the game.</b> LinkoArts Launcher does not include, download, host or distribute any game, game build, game executable, game files or other copyrighted game content. It works only with a copy of a game that you own and supply yourself, from a folder on your own PC. Without one, it cannot start anything.",
      responsibility: "<b>You are responsible for what happens.</b> LinkoArts build is test software. LinkoArts Launcher downloads it from its releases on GitHub, checks the download against the size and SHA-256 checksum GitHub gives for it, and runs it on your PC at your request. A build you add yourself is third-party software made by other people: LinkoArts Launcher fetches its source code from where you point it, builds it, and runs it on your PC at your request, and does not review, certify or guarantee it. Any of these builds can fail or crash, and a crash can take unsaved work in other programs with it. You alone decide what you add, install, build and run, and you are solely responsible for doing so, and for any consequences, including to your PC, your data, your accounts and other people's rights. That includes having the right to use the game files you supply, and following the laws, licences and terms that apply to you.",
      code: "<b>Running code.</b> Running a build runs its program. Building a build you added runs its build scripts and compiles its code. Both can read and change files you can access, use the network, and use your hardware. LinkoArts Launcher shows a warning before the first build you add and before an update; an update of LinkoArts build keeps the replaced build so you can go back to it once. Accepting a warning is your decision and your responsibility.",
      warranty: "<b>No warranty.</b> LinkoArts Launcher is free software, provided \"as is\", without warranty of any kind, express or implied, as set out in sections 15 and 16 of the GNU General Public License version 3. Its authors and contributors are not liable for any damage or loss arising from its use, or from the use of any build it manages.",
      affiliation: "<b>Not affiliated.</b> LinkoArts Launcher and LinkoArts are not affiliated with, endorsed by or connected to Rockstar Games, Take-Two Interactive, or any other game publisher or developer, including the publisher of the game these builds target. They are not affiliated with NVIDIA either, nor with the authors of builds you add. Game titles, names and marks belong to their owners.",
      licence: "<b>Licence and forks.</b> LinkoArts Launcher is licensed under the GNU General Public License version 3 or later (see LICENSE). You may fork, change and redistribute it under that licence. Any version you distribute must remain under the GPL, include its source code, keep the copyright and licence notices, credit the authors and say what you changed. It is a fork of VILauncher by the VIPortLive team, which is a fork of Mandyhub by Zettrox; their copyright and credits are kept. LinkoArts build is licensed under the GNU General Public License version 3, and its source comes in its download.",
      takedowns: "<b>NVIDIA's files.</b> DLSS and DLSS frame generation need files that belong to NVIDIA. Neither LinkoArts Launcher nor LinkoArts build includes them. When you press the button for it, LinkoArts Launcher downloads them from NVIDIA's own GitHub and keeps only files signed by NVIDIA. They are NVIDIA's, under NVIDIA's licences, which you accept by using them.",
      data: "<b>Your data.</b> Settings, saves and the build are stored on your PC in the folders listed in the README. LinkoArts Launcher sends no personal data anywhere. It asks GitHub which release of the build and of the launcher is the newest; those are plain requests with no account. Its problem-report button builds text on your PC and opens a GitHub issue page for you; you choose whether to submit it, and you can read it first. Names and your folders are removed from reports before you see them.",
    },
    closing: "By using LinkoArts Launcher you confirm that you have read and agree to this notice.",
    /** Shown under a translated notice only (not in English). */
    translationNote: "This translation is for convenience only. If it differs from the English notice, the English notice applies.",
    agree: "I understand and agree",
    quit: "Quit",
  },
  /** The warning before each risky step (ResponsibilityId). Keep every risk listed. */
  responsibility: {
    risks: "What could happen",
    accept: "I understand, and I take responsibility for what this does on my PC.",
    importRepo: {
      title: "Before you import this project",
      body: "Importing a repo downloads its code and runs it on this PC. Its build scripts and the programs it builds can read and change files you can access, use the network, and use your graphics card. LinkoArts Launcher checks the repo's game files and verified project list but cannot make unknown code safe. Only import repos you trust, and read the code if you can.",
      risks: {
        build: "It runs build scripts and compiles the code.",
        download: "It may download more code and tools.",
        write: "It can write to folders your user account can write to.",
        saves: "The saves LinkoArts Launcher keeps are separate and an import does not touch them, but the project's own code might.",
      },
    },
    agentAccess: {
      title: "Let AI agents help with builds?",
      body: "Turning this on lets AI agents (for example Claude Code or opencode) read this launcher's logs and projects, and, when you confirm each step, apply a patch to a project's source and run its build. An agent can make mistakes, and its patch runs on this PC.",
      risks: {
        read: "Agents read logs and folder names. Your user name is removed from what is shown.",
        scope: "Patches only touch a project's own source folder.",
        confirm: "Every change needs your confirmation. Nothing is committed or pushed.",
        off: "You can turn this off at any time.",
      },
    },
    agentPatch: {
      title: "Apply this patch?",
      body: "This patch will change the project's source and run its build on this PC. Saves are not touched. The patch is written by an agent and has not been reviewed by the project's authors.",
    },
  },
} as const

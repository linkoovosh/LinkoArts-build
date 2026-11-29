# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for a security problem. Report it privately with GitHub's **Report a vulnerability** button on the repository's Security tab (private vulnerability reporting).

Include what you found, the version (shown in Settings → About), steps to reproduce, and what an attacker could do.

## What counts

- A way for a download, a ZIP or a web page to act beyond what the player agreed to: for example, writing files outside the folder the build is unpacked into, or running a program that did not come from the checked download.
- A way to make the launcher install a build, or its own update, that does not match the SHA-256 digest GitHub records for it.
- A build's own settings table (`linkoarts.json`) making the launcher start something other than the runner inside the build, or set a variable that is not one of the runner's switches.
- Leaking personal data, or private paths, through the launcher, its logs or its reports.

## What does not count

- Bugs and crashes of LinkoArts build itself. Report those to [its repository](https://github.com/linkoovosh/LinkoArts-build).
- Problems that need a computer already controlled by the attacker.
- Game content questions. See [LEGAL.md](LEGAL.md).

## Supported versions

Only the latest release receives security fixes.

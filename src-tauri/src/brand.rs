//! Who this launcher is and where it talks to: one place for the names, links
//! and folders.
//!
//! LinkoArts Launcher is a fork of VILauncher by the VIPortLive team (itself a
//! fork of Mandyhub by Zettrox), cut down to one build: LinkoArts build. The
//! build itself is described in `launcher/linko.rs`.

/// The launcher's name, in the title bar and the updater.
#[cfg(not(feature = "testbuild"))]
pub const NAME: &str = "LinkoArts Launcher";
/// A test launcher (`testbuild`) says so.
#[cfg(feature = "testbuild")]
pub const NAME: &str = "LinkoArts Launcher Test";
/// Who makes it.
pub const TEAM: &str = msg_str!("LinkoArts");
/// The page the launcher belongs to: the build's repository.
pub const SITE: &str = "https://github.com/linkoovosh/LinkoArts-build";
pub const SITE_LABEL: &str = "github.com/linkoovosh/LinkoArts-build";
/// The repository on GitHub (`owner/name`) that holds the launcher's code and releases. It is the
/// build's repository: the launcher's code is its `launcher` branch, and the launcher's releases
/// are the ones tagged `launcher-v<version>`, beside the build's own (`v<number>`).
pub const REPOSITORY: &str = "linkoovosh/LinkoArts-build";
#[cfg(test)]
pub const SOURCE_BRANCH: &str = "launcher";
pub const SOURCE_URL: &str = "https://github.com/linkoovosh/LinkoArts-build/tree/launcher";
/// What a launcher release's tag starts with, before its `v<version>`.
pub const RELEASE_TAG_PREFIX: &str = "launcher-";
/// The release download the updater looks for, for this system. Windows ships a
/// portable exe; the other names are kept so the tree still builds off Windows.
#[cfg(windows)]
pub const RELEASE_ASSET: &str = "LinkoArts-Launcher.exe";
#[cfg(target_os = "macos")]
pub const RELEASE_ASSET: &str = "LinkoArts-Launcher-macos.app.tar.gz";
#[cfg(all(unix, not(target_os = "macos")))]
pub const RELEASE_ASSET: &str = "LinkoArts-Launcher.AppImage";

/// The folder under the system's data folder: the build, pictures and
/// settings. Windows: `%LOCALAPPDATA%` / `%APPDATA%`. macOS: both are
/// `~/Library/Application Support`, the app's own folder there.
#[cfg(not(feature = "testbuild"))]
pub const FOLDER: &str = "LinkoArts-Launcher";
/// A test launcher keeps everything apart from the player's own launcher.
#[cfg(feature = "testbuild")]
pub const FOLDER: &str = "LinkoArts-Launcher-Test";
/// Earlier names of this launcher, whose folders would be carried over. It has none.
pub const LEGACY_FOLDERS: &[&str] = &[];

/// The data folder (the build, pictures): `%LOCALAPPDATA%` on Windows, the
/// platform's own data folder elsewhere.
pub fn local_base() -> std::path::PathBuf {
    #[cfg(windows)]
    {
        std::env::var_os("LOCALAPPDATA")
            .map(Into::into)
            .unwrap_or_else(data_base)
    }
    #[cfg(not(windows))]
    {
        data_base()
    }
}

/// The settings folder: `%APPDATA%` on Windows, the platform's own data
/// folder elsewhere.
pub fn roaming_base() -> std::path::PathBuf {
    #[cfg(windows)]
    {
        std::env::var_os("APPDATA")
            .map(Into::into)
            .unwrap_or_else(data_base)
    }
    #[cfg(not(windows))]
    {
        data_base()
    }
}

/// `~/Library/Application Support` on macOS, `$XDG_DATA_HOME` (else
/// `~/.local/share`) elsewhere.
fn data_base() -> std::path::PathBuf {
    let home = std::env::var_os("HOME").map(std::path::PathBuf::from);
    if cfg!(target_os = "macos") {
        return home
            .map(|h| h.join("Library").join("Application Support"))
            .unwrap_or_else(|| ".".into());
    }
    std::env::var_os("XDG_DATA_HOME")
        .map(Into::into)
        .or_else(|| home.map(|h| h.join(".local").join("share")))
        .unwrap_or_else(|| ".".into())
}

/// What the launcher calls itself to web servers.
pub const USER_AGENT: &str = concat!("LinkoArts-Launcher/", env!("CARGO_PKG_VERSION"));

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_settings_and_projects_folders_are_under_one_data_folder() {
        if cfg!(windows) {
            return;
        }
        // On macOS the roaming and local folders are the same Application
        // Support folder, so settings and projects never split apart.
        assert_eq!(local_base(), roaming_base());
        if cfg!(target_os = "macos") {
            assert!(local_base().ends_with("Library/Application Support"));
        }
    }

    #[test]
    fn the_release_asset_matches_the_system() {
        if cfg!(windows) {
            assert_eq!(RELEASE_ASSET, "LinkoArts-Launcher.exe");
        }
        if cfg!(target_os = "macos") {
            assert!(RELEASE_ASSET.ends_with(".app.tar.gz"));
        }
    }

    #[test]
    fn the_launcher_lives_on_a_branch_of_the_builds_repository() {
        assert_eq!(
            SOURCE_URL,
            format!("https://github.com/{REPOSITORY}/tree/{SOURCE_BRANCH}")
        );
        assert_eq!(REPOSITORY, crate::launcher::linko::REPO);
        assert_eq!(
            SITE,
            format!("https://github.com/{}", crate::launcher::linko::REPO)
        );
    }
}

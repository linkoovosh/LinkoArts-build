"""The mirror manifest for LinkoArts Launcher: the newest file of the launcher, the build and
each mod the launcher may mirror, with its size and SHA-256 as GitHub gives them. The MurCHAT
server keeps one copy of each and serves it to players who cannot reach GitHub; the launcher
takes a file from there only when GitHub failed, and only if this manifest's signature (ed25519,
made here with the key only GitHub Actions has) holds and the file's SHA-256 matches.

Its `tested` is the newest version of each mod checked with a series of the build: LinkoArts
Launcher (0.8.34 and newer) installs none newer, and the mirror keeps that version, not the
author's newest. A new version of a mod reaches players only once it is added here.

Usage: make_manifest.py <out.json> [<current.json>]   (prints "same" when nothing changed)
"""
import hashlib
import json
import os
import sys
import urllib.request
from datetime import datetime, timezone

TOKEN = os.environ.get("GITHUB_TOKEN", "")
# The repository this list is made in: the launcher's and the build's releases are its own
# (linkoovosh/LA-Port since 21 Dec 2026; linkoovosh/LinkoArts-build keeps its own list for older
# launchers, from its own releases).
HOME = os.environ.get("GITHUB_REPOSITORY") or "linkoovosh/LA-Port"

# (id, repo, tag prefix, asset prefix, asset suffix) - as LinkoArts Launcher picks them.
# mod:kerosene is LinkoArts' Kerosene (our servers, the online mod); mod:kerosene-solo is its
# author's, which the single-player launcher takes. Menyoo DX12 is all MIT since its 4.x.
ITEMS = [
    ("launcher", HOME, "launcher-v", "LinkoArts-Launcher", ".exe"),
    # The online launcher. "mod:" because the MurCHAT server and the launchers already out refuse the
    # whole list for an id of any other form; no launcher takes it for a mod: they ask by name.
    ("mod:launcher-online", HOME, "launcher-online-v", "LinkoArts-Launcher-Online", ".exe"),
    ("build", HOME, "v", "LinkoArts-build", ".zip"),
    # From build 0.52 and online mod linkoarts.37 on, for launcher 0.8.47 and newer: under names the
    # launchers before it do not look for, so that they stay with a build they start whole.
    # "build" and "mod:kerosene-multi" keep the last files for them.
    ("mod:build-rp", HOME, "v", "LinkoArts-RP-build", ".zip"),
    # The build for LinkoArts Launcher Online (0.8.50 and newer), under a name of its own (tag v<n>-online).
    ("mod:build-online", HOME, "v", "LinkoArts-Online-build", ".zip"),
    ("mod:online-rp", "linkoovosh/Kerosene-multiplayer", "v", "linkoarts-online-", ".zip"),
    ("mod:kerosene-multi", "linkoovosh/Kerosene-multiplayer", "v", "kerosene-multi-", ".zip"),
    ("mod:kerosene", "linkoovosh/Kerosene", "", "Kerosene-", "-larp.zip"),
    ("mod:kerosene-solo", "ACDevkit/Kerosene", "", "Kerosene-", "-larp.zip"),
    ("mod:vise", "letilav0/VISE", "", "VISE-Runner-Bundle-", "-windows-x64.zip"),
    ("mod:modmee", "Modmee/modmee-character-editor", "", "ModmeeCharacterEditor-", ".zip"),
    # LinkoArts' own release of Modmee's editor, whole (the build's table names its very file).
    ("mod:modmee-linkoarts", "linkoovosh/LA-Port", "modmee-linkoarts-", "LinkoArts-Modmee-", ".zip"),
    # The newest one, for the build of LinkoArts Launcher Online; the line above keeps the one the
    # single-player build 0.55 names (SOLO_EDITOR).
    ("mod:modmee-linkoarts-next", "linkoovosh/LA-Port", "modmee-linkoarts-", "LinkoArts-Modmee-", ".zip"),
    ("mod:protagonist-swap", "Sweet-Victory/protagonist-swap-mod", "", "ProtagonistSwapMod-", ".zip"),
    # Since 1.1.0 a ZIP (ViceMon-v<version>-win64.zip) with its LICENSE and THIRD_PARTY_NOTICES.md.
    ("mod:vicemon", "PEVsufferer/ViceMon", "", "ViceMon-", "-win64.zip"),
    ("mod:menyoo", "joeplenty/menyoo-dx12", "", "Menyoo-DX12-", "-Windows-x64.zip"),
    # GPL-3.0 mods are mirrored only as their authors' unmodified release ZIPs (license inside), and
    # every item carries "code": the author's source at that very tag (GPL-3.0 §6(d) directions).
    # Meritline is not mirrored: its repository states no license, so it may not be redistributed.
]


# The newest version of each mod checked with a series of the build, by its name in ITEMS
# (without "mod:"). A mod not named has no ceiling (LinkoArts' own: the online mod, our Kerosene).
# The mirror keeps each mod at the ceiling of the newest series. Change a line only after the
# version was played with the build (the owner's word of 20 Dec 2026).
TESTED = {
    "v0.49": {
        "kerosene-solo": "v0.14.1-alpha",
        "vise": "v0.9.1",
        "modmee": "v0.41.1",
        "protagonist-swap": "alpha-2.3",
        "vicemon": "v1.2.0",
        "menyoo": "v4.3.2",
        "meritline": "v1.7.0",
    },
}


# The servers whose packs the launcher (0.8.47 and newer) takes, and the public key (ed25519, base64)
# each signs them with. The address is as the launcher keeps it: `https://...` whole, or host:port.
# The private key never comes here: it stays with the server. Empty: nothing is said of servers.
SERVERS = [
    {"address": "https://linkoarst-murchat.ru/linkoarts/rp", "key": "oTVq55Ze7uc6zeU9gUA4qzV3x4nr0wJrMoNPdFOobYA="},
]


# The oldest launcher each build is for, from that build on (read by launcher 0.8.47 and newer): an
# older one stays with the build before it. For example {"v0.53.0": "0.8.50"}.
MIN_LAUNCHER = {"v0.52.0": "0.8.47", "v0.53.0": "0.8.48", "v0.56.0": "0.8.61"}


# The build kept as mod:build-rp, the one the single-player launcher 0.8.48 asks for (the owner's word
# of 27 Dec 2026). MIN_LAUNCHER keeps the online launcher 0.8.47 off it: it takes 0.52.0 from GitHub.
# The next online build gets a name of its own.
ONLINE_BUILD = "v0.56.0"

# The editor the single-player build 0.55 names in its table: the mirror keeps that very file.
SOLO_EDITOR = "modmee-linkoarts-0.42.4-5"

# Servers beside RP that are open to everyone: empty while the normal online is "soon".
OPEN = []

# The files the RP server needs, by its address: launchers read it here when the server does not say
# it itself. It goes out only while every line is the very file the mirror keeps (needs_now).
NEEDS = {'https://linkoarst-murchat.ru/linkoarts/rp': {'format': 1,
                                               'address': 'https://linkoarst-murchat.ru/linkoarts/rp',
                                               'issued': 1798842678,
                                               'items': [{'id': 'build',
                                                          'version': 'v0.55.1-online',
                                                          'size': 32272988,
                                                          'sha256': '498d737a0e3bcc26581fb50e251aa5cb6eecb38acc8af6e5976b5e17edca2a0b',
                                                          'why': {'ru': 'Сборка для РП и онлайна',
                                                                  'en': 'The build for RP and online'}},
                                                         {'id': 'kerosene-multi',
                                                          'version': 'v1.1.1-linkoarts.41',
                                                          'size': 4483025,
                                                          'sha256': '65d773dff60a537c6e59370483a528e9dd68164dc6426975a2b5bc40ffc5bd10',
                                                          'why': {'ru': 'Сетевая игра: без неё на сервер не '
                                                                        'войти',
                                                                  'en': 'The online mod: no server without '
                                                                        'it'}},
                                                         {'id': 'kerosene',
                                                          'version': 'v0.11.1-linkoarts.5',
                                                          'size': 6827239,
                                                          'sha256': '5f178c99db88a3d3796814e607b5daab0225ffc056f7988639e575cb56e45979',
                                                          'why': {'ru': 'Загружает онлайн-мод в игру',
                                                                  'en': 'Loads the online mod into the '
                                                                        'game'}},
                                                         {'id': 'vise',
                                                          'version': 'v0.9.1',
                                                          'size': 15568918,
                                                          'sha256': '22237d6acde43eb4e04fc2fcad8d23ce2191569620d764fead37f52ffe84a0b9',
                                                          'why': {'ru': 'Нужна редактору персонажа',
                                                                  'en': 'The character editor needs it'}},
                                                         {'id': 'modmee',
                                                          'version': 'modmee-linkoarts-0.42.4-5',
                                                          'size': 3405121,
                                                          'sha256': '01969e3001d0a0442c3aeb8a85595c75cd212c32e2059aec22e745ff4702b5d5',
                                                          'why': {'ru': 'Редактор персонажа',
                                                                  'en': 'The character editor'}},
                                                         {'id': 'launcher',
                                                          'version': 'launcher-online-v0.8.56',
                                                          'size': 22998528,
                                                          'sha256': '1153aec459b0c56cf056f41d72757a5f0c08329293c76986e1119ec38bbee21a',
                                                          'why': {'ru': 'Лаунчер, с которым пускает сервер',
                                                                  'en': 'The launcher this server is for'}}]}}

# The name each line of NEEDS has on the mirror.
NEEDS_ITEMS = {"build": "mod:build-online", "kerosene-multi": "mod:online-rp", "kerosene": "mod:kerosene",
               "vise": "mod:vise", "modmee": "mod:modmee-linkoarts-next", "launcher": "mod:launcher-online"}


def needs_now(items):
    """NEEDS without the servers whose files are not the ones the mirror keeps."""
    kept = {i["id"]: (i["tag"], i["size"], i["sha256"]) for i in items}
    out = {}
    for address, needs in NEEDS.items():
        # The launcher's line is the oldest one the server takes: the mirror may keep a newer one.
        wrong = [n["id"] for n in needs["items"]
                 if (kept.get(NEEDS_ITEMS.get(n["id"])) != (n["version"], n["size"], n["sha256"]) if n["id"] != "launcher"
                     else numbers(kept.get("mod:launcher-online", ("0",))[0]) < numbers(n["version"]))]
        if wrong:
            print(f"needs of {address} left out, not the mirror's files: {wrong}", file=sys.stderr)
        else:
            out[address] = needs
    return out


def numbers(tag):
    """The numbers of a tag in order (v0.48.16 is 0, 48, 16), as the launcher reads them."""
    found, part = [], ""
    for c in tag + " ":
        if c.isdigit():
            part += c
        elif part:
            found.append(int(part))
            part = ""
    return found


def not_newer(tag, ceiling):
    """Whether tag is no newer than ceiling, as the launcher decides (release_order.rs)."""
    if tag == ceiling:
        return True
    t, c = numbers(tag), numbers(ceiling)
    if not t or not c:
        return False
    n = max(len(t), len(c))
    t, c = t + [0] * (n - len(t)), c + [0] * (n - len(c))
    return t <= c


def ceiling_of(id_):
    """The ceiling of a mod for the newest series of TESTED, if it has one."""
    if id_ == "mod:build-rp":
        return ONLINE_BUILD
    if id_ == "mod:modmee-linkoarts":
        return SOLO_EDITOR
    if not id_.startswith("mod:") or not TESTED:
        return None
    series = max(TESTED, key=numbers)
    return TESTED[series].get(id_[4:])


def get(url):
    req = urllib.request.Request(url)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("User-Agent", "linkoarts-mirror-manifest")
    if TOKEN:
        req.add_header("Authorization", "Bearer " + TOKEN)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def sha256_of(url):
    h = hashlib.sha256()
    req = urllib.request.Request(url, headers={"User-Agent": "linkoarts-mirror-manifest"})
    with urllib.request.urlopen(req, timeout=300) as r:
        for chunk in iter(lambda: r.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def newest(repo, tag_prefix, prefix, suffix, ceiling=None):
    releases = json.loads(get(f"https://api.github.com/repos/{repo}/releases?per_page=30"))
    # GitHub lists releases by tag name, not by date: launcher-v0.7.9 came before launcher-v0.7.10
    # (12 Dec 2026) and the mirror kept the older launcher. The newest published comes first.
    releases.sort(key=lambda r: r.get("published_at") or r.get("created_at") or "", reverse=True)
    for r in releases:
        if r.get("draft") or not r["tag_name"].startswith(tag_prefix):
            continue
        if ceiling and not not_newer(r["tag_name"], ceiling):
            continue
        # The build's tag is v<n>; the launcher's own tags start with launcher-v.
        if tag_prefix == "v" and repo == HOME and not r["tag_name"][1:2].isdigit():
            continue
        for a in r.get("assets", []):
            name = a["name"]
            if name.startswith(prefix) and name.endswith(suffix) and a.get("state", "uploaded") == "uploaded":
                digest = (a.get("digest") or "")
                sha = digest[7:].lower() if digest.startswith("sha256:") else sha256_of(a["browser_download_url"])
                return {"tag": r["tag_name"], "file": name, "size": a["size"], "sha256": sha,
                        "source": a["browser_download_url"],
                        "code": f"https://github.com/{repo}/tree/{r['tag_name']}"}
    return None


def main():
    out = sys.argv[1]
    items = []
    for id_, repo, tag_prefix, prefix, suffix in ITEMS:
        try:
            found = newest(repo, tag_prefix, prefix, suffix, ceiling_of(id_))
        except Exception as e:  # one repository down does not stop the others
            print(f"{id_}: {e}", file=sys.stderr)
            found = None
        if found:
            items.append({"id": id_, **found})
    needs = needs_now(items)
    if len(sys.argv) > 2 and os.path.exists(sys.argv[2]):
        try:
            current = json.load(open(sys.argv[2], encoding="utf-8"))
            if current.get("items") == items and current.get("tested") == TESTED and current.get("servers", []) == SERVERS and current.get("min_launcher", {}) == MIN_LAUNCHER and current.get("open") == OPEN and current.get("needs", {}) == needs:
                print("same")
                return
        except Exception:
            pass
    manifest = {
        "version": 1,
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "items": items,
        "tested": TESTED,
    }
    if SERVERS:
        manifest["servers"] = SERVERS
    if MIN_LAUNCHER:
        manifest["min_launcher"] = MIN_LAUNCHER
    manifest["open"] = OPEN
    if needs:
        manifest["needs"] = needs
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("changed", len(items))


if __name__ == "__main__":
    main()

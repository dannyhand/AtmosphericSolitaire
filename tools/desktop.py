#!/usr/bin/env python3
"""Makes the desktop app for the kind of computer this runs on: Windows, macOS or Linux.

    python3 tools/desktop.py out        its installers and a portable zip, into out/
    python3 tools/desktop.py --run      only the program itself, and starts it (quicker, to try something)

GitHub runs the first on all three for every release (.github/workflows/release.yml). The app is a window of Tauri's with
the game's files inside: desktop/ has what's ours in it. The apps aren't signed (that costs money every year), so
desktop/PORTABLE.txt says how to open them the first time.

Needs Rust, Node, and what Tauri asks for on that system: https://tauri.app/start/prerequisites/
"""
import argparse, json, pathlib, shutil, subprocess, sys, tempfile, zipfile
import website

ROOT = website.ROOT
DESKTOP = ROOT / 'desktop'
NAME = 'Atmospheric Solitaire'       # productName in tauri.conf.json
PROGRAM = 'atmospheric-solitaire'    # name in Cargo.toml
SYSTEM = {'win32': 'windows', 'darwin': 'macos'}.get(sys.platform, 'linux')
# For each: what the program is made for (Macs of both kinds, in one app), and the end of each installer's name here, by
# where Tauri leaves it. js/updates.js knows a system's files by the "-windows", "-macos" or "-linux" in their names.
TARGET = ['--target', 'universal-apple-darwin'] if SYSTEM == 'macos' else []
INSTALLERS = {
    'windows': {'nsis/*.exe': 'windows-x64-setup.exe', 'msi/*.msi': 'windows-x64-setup.msi'},
    'macos': {'dmg/*.dmg': 'macos-universal.dmg'},
    'linux': {'deb/*.deb': 'linux-amd64.deb', 'rpm/*.rpm': 'linux-x86_64.rpm', 'appimage/*.AppImage': 'linux-x86_64.AppImage'},
}[SYSTEM]
PORTABLE = {'windows': 'windows-x64', 'macos': 'macos-universal', 'linux': 'linux-x86_64'}[SYSTEM] + '-portable.zip'


def tauri(*options):
    """Have Tauri build the app, with the game's version."""
    with tempfile.TemporaryDirectory() as folder:
        config = pathlib.Path(folder) / 'version.json'
        config.write_text(json.dumps({'version': website.version().removeprefix('v')}))
        npx = shutil.which('npx') or sys.exit('Node is missing')  # (its whole name: it's npx.cmd on Windows)
        done = subprocess.run([npx, '--yes', '@tauri-apps/cli@^2', 'build', *TARGET, '--config', str(config), *options], cwd=DESKTOP)
    if done.returncode:
        sys.exit("Tauri couldn't build the app")


def portable(built, to):
    """A zip with the program that needs no installing, and what there is to know about it."""
    if SYSTEM == 'macos':
        # (an app is a folder there, with links in it, that only its own tool keeps)
        with tempfile.TemporaryDirectory() as folder:
            whole = pathlib.Path(folder) / NAME
            shutil.copytree(built / f'bundle/macos/{NAME}.app', whole / f'{NAME}.app', symlinks=True)
            for file in (DESKTOP / 'PORTABLE.txt', ROOT / 'LICENSE'):
                shutil.copy(file, whole)
            subprocess.run(['ditto', '-c', '-k', '--keepParent', str(whole), str(to)], check=True)
        return
    program = built / (f'{PROGRAM}.exe' if SYSTEM == 'windows' else PROGRAM)
    with zipfile.ZipFile(to, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.write(DESKTOP / 'PORTABLE.txt', f'{NAME}/PORTABLE.txt')
        z.write(ROOT / 'LICENSE', f'{NAME}/LICENSE.txt')
        z.write(program, f'{NAME}/{NAME}.exe' if SYSTEM == 'windows' else f'{NAME}/{PROGRAM}')


def main():
    """Build it, and put what comes out in the folder."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('out', type=pathlib.Path, nargs='?', help='the folder for the installers')
    args.add_argument('--run', action='store_true', help='only build the program, and start it')
    args = args.parse_args()
    built = DESKTOP / 'src-tauri/target' / (TARGET[1] if TARGET else '') / 'release'
    if args.run:
        tauri('--no-bundle')
        sys.exit(subprocess.run([str(built / (f'{PROGRAM}.exe' if SYSTEM == 'windows' else PROGRAM))]).returncode)
    if not args.out:
        sys.exit('Which folder? As in: python3 tools/desktop.py out')
    shutil.rmtree(built / 'bundle', ignore_errors=True)  # (or another version's could be taken for this one's)
    tauri()
    args.out.mkdir(parents=True, exist_ok=True)
    start = f'AtmosphericSolitaire-{website.version()}-'
    for where, end in INSTALLERS.items():
        found = list((built / 'bundle').glob(where))
        if len(found) != 1:
            sys.exit(f'There should be one {where}, not {len(found)}')
        shutil.copy(found[0], args.out / (start + end))
    portable(built, args.out / (start + PORTABLE))
    for file in sorted(args.out.glob(f'{start}*')):
        print(f'{file.name}: {file.stat().st_size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()

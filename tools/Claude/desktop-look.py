#!/usr/bin/env python3
"""Tries the real desktop app on Linux, on a screen that isn't there: opens it, deals, draws, asks for a hint, follows the
banner's link, fills the screen, and opens it a second time to see whether the game was kept. Says whether there was sound
and which link it opened, and puts pictures of it all in one.

    python3 tools/desktop.py /tmp/apps
    python3 tools/Claude/desktop-look.py /tmp/apps/*.AppImage look.png
    python3 tools/Claude/desktop-look.py desktop/src-tauri/target/release/atmospheric-solitaire look.png

Needs: apt install xvfb xdotool openbox imagemagick dbus-x11 pulseaudio gstreamer1.0-plugins-good gstreamer1.0-pulseaudio
"""
import argparse, os, pathlib, subprocess, tempfile
from PIL import Image

# What's done, in the window (1180 x 800) that opens in the middle of the screen
STEPS = r'''
openbox >/dev/null 2>&1 &
pulseaudio -D -n --exit-idle-time=-1 --load=module-null-sink --load=module-native-protocol-unix 2>/dev/null
start() {  # open the app, and wait until it's there
  "$APP" >>"$OUT/log.txt" 2>&1 &
  for i in $(seq 40); do ID=$(xdotool search --onlyvisible --name "Atmospheric Solitaire" 2>/dev/null | tail -1); [ -n "$ID" ] && break; sleep 1; done
  sleep 10; eval $(xdotool getwindowgeometry --shell $ID)
}
press() { xdotool mousemove $((X+$1)) $((Y+$2)) click 1; sleep $3; }  # a click in the window, and a wait
shot() { import -window root "$OUT/$1.png"; }                          # a picture of the screen
start; shot 1-menu
press 590 755 2
press 590 405 7; xdotool key d; sleep 1; pactl list sink-inputs short >"$OUT/sound.txt"
xdotool key h; sleep 3; shot 2-hint
xdotool key F11; sleep 3; shot 3-full; xdotool key F11; sleep 2
xdotool windowclose $ID; sleep 3
start; shot 4-again
'''


def main():
    """Do it all, and say what came of it."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('app', type=pathlib.Path, help='the program, or an .AppImage')
    args.add_argument('picture', help='where the pictures go, as one')
    args = args.parse_args()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        out = pathlib.Path(folder)
        for name in ('home', 'bin', 'run'):
            (out / name).mkdir(mode=0o700)
        opener = out / 'bin/xdg-open'  # (notes the link that a browser would get)
        opener.write_text(f'#!/bin/sh\necho "$@" >>{out}/links.txt\n')
        opener.chmod(0o755)
        args.app.chmod(0o755)
        # (an .AppImage unpacks itself, as there may be no FUSE here)
        env = os.environ | dict(APP=str(args.app.resolve()), OUT=folder, HOME=f'{out}/home', XDG_RUNTIME_DIR=f'{out}/run', PATH=f"{out}/bin:{os.environ['PATH']}", APPIMAGE_EXTRACT_AND_RUN='1')
        subprocess.run(['timeout', '200', 'dbus-run-session', 'xvfb-run', '-a', '-s', '-screen 0 1400x900x24', 'bash', '-c', STEPS], env=env, stderr=subprocess.DEVNULL)

        def said(name):
            """What a file says, if it's there."""
            return (out / name).read_text().strip() if (out / name).exists() else ''
        print('sound:', 'yes' if said('sound.txt') else 'NO')
        print('link:', said('links.txt') or 'NONE')
        print(said('log.txt')[-1500:])
        shots = [Image.open(p).convert('RGB').resize((1050, 675)) for p in sorted(out.glob('*.png'))]
        whole = Image.new('RGB', (2100, 1350))
        for n, shot in enumerate(shots):
            whole.paste(shot, (n % 2 * 1050, n // 2 * 675))
        whole.save(args.picture)


if __name__ == '__main__':
    main()

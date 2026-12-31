#!/usr/bin/env python3
"""Makes the Android app: the game's files inside Capacitor, so that it plays without a connection from the start.

    python3 tools/android.py out          the app for GitHub (.apk) and the one for Google Play (.aab), into out/
    python3 tools/android.py out --test   only an .apk to try on a phone: "Solitaire test", which goes beside the real one
    python3 tools/android.py out --test --play   the same as the app from Google Play has it, with locked themes. It buys
                                          nothing: tools/Claude/store-stand-in.js stands in for the store

GitHub runs the first for every release (.github/workflows/release.yml), with the key that the apps are signed with:
KEYSTORE_BASE64, KEYSTORE_PASSWORD and KEY_PASSWORD, from the repo's secrets. Without those the apps aren't signed, and
no phone takes them. The --test one is signed with a key made for it.

No Android project is kept in the repo: it's made anew each time, in a temporary folder (--project says where, to look
at it). What's ours in it: the game's files, native/android/, and the icons, from img/icon-maskable-512.png.

Needs Node, Java 21, `pip install pillow numpy`, and ANDROID_HOME, a folder with Google's Android SDK. Two parts of that
are enough, both from https://dl.google.com/android/repository/: the one folder in platform-36_r02.zip goes there as
platforms/android-36, and the one in build-tools_r35_linux.zip as build-tools/35.0.0.
"""
import argparse, base64, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import numpy
from PIL import Image, ImageDraw
import website

ROOT = website.ROOT
ID = 'us.dannyhand.solitaire'  # (it can never change: a phone would take it for another app)
NAME = 'Solitaire'  # under the icon, as in manifest.webmanifest
FIRST = '#fbf2e2'  # the game's colour in its first moment: Seaside's (index.html)
PLUGINS = ['app', 'filesystem', 'haptics', 'share']  # (js/native.js uses these)
BILLING = 'cordova-plugin-purchase@^13'  # what js/purchases.js sells All Themes with: only in the app for Google Play


def run(*command, cwd, show=False):
    """Run a program, and stop with what it said if it fails."""
    done = subprocess.run([str(c) for c in command], cwd=cwd, capture_output=True, text=True)
    said = done.stdout + done.stderr
    if done.returncode:
        sys.exit(f"{' '.join(map(str, command[:3]))} didn't work:\n{said[-5000:]}")
    if show:
        print(said)


def gradle(android, task):
    """Build something. Maven gives only so much at once, so when it says that it's too much, go on from there later."""
    print(f'gradle {task}', flush=True)
    for wait in (20, 40, 60, 0):
        done = subprocess.run(['./gradlew', task, '--no-daemon'], cwd=android, capture_output=True, text=True)
        said = done.stdout + done.stderr
        if not done.returncode:
            return
        if 'Too Many Requests' not in said or not wait:
            sys.exit(f"gradle {task} didn't work:\n{said[-5000:]}")
        time.sleep(wait)


def change(file, old, new):
    """Change something in a file of the project, and stop if it isn't there any more."""
    text = file.read_text()
    if not re.search(old, text):
        sys.exit(f'{file.name} has no {old}')
    file.write_text(re.sub(old, lambda _: new, text))


def version():
    """The game's version for people, and as the number that Android compares: v0.2.5 is 205, and v1.10.3 is 11003."""
    name = website.version().removeprefix('v')
    major, minor, patch = map(int, name.split('.'))
    return name, major * 10000 + minor * 100 + patch


def project(folder, app_id, name):
    """Make the Android project, with the game in it."""
    run('node', ROOT / 'tools/app-files.mjs', folder / 'www', cwd=folder, show=True)
    (folder / 'package.json').write_text('{ "name": "app", "version": "1.0.0", "private": true }')
    run('npm', 'install', '@capacitor/core@^8', '@capacitor/android@^8', '@capacitor/cli@^8', *(f'@capacitor/{p}@^8' for p in PLUGINS), cwd=folder)
    # (a test can be looked into from a computer, with chrome://inspect)
    config = dict(appId=app_id, appName=name, webDir='www', backgroundColor=FIRST, android=dict(webContentsDebuggingEnabled=app_id != ID))
    (folder / 'capacitor.config.json').write_text(json.dumps(config, indent=2))
    run('npx', 'cap', 'add', 'android', cwd=folder)
    android = folder / 'android'
    # our own screen, in the place of Capacitor's
    theirs = next((android / 'app/src/main/java').rglob('MainActivity.java'))
    ours = (ROOT / 'native/android/MainActivity.java').read_text()
    theirs.write_text(ours.replace(f'package {ID};', f'package {app_id};'))
    name, code = version()
    change(android / 'app/build.gradle', r'versionCode \d+', f'versionCode {code}')
    change(android / 'app/build.gradle', r'versionName "[^"]*"', f'versionName "{name}"')
    icons(android / 'app/src/main/res')
    run('npx', 'cap', 'sync', 'android', cwd=folder)
    return android


def icons(res):
    """The icon in every size, and the picture while the app starts. They're lossless WebP: as good as a PNG, and smaller."""
    # (one of Capacitor's own beside ours, with the same name, would stop the build)
    for old in [*res.glob('mipmap-*/ic_launcher*.png'), *res.glob('drawable*/splash.png')]:
        old.unlink()

    def save(picture, name):
        """Save one of them."""
        (res / name).parent.mkdir(parents=True, exist_ok=True)
        picture.save(res / f'{name}.webp', lossless=True, quality=100, method=6)

    def cut(shape):
        """The icon cut to a shape. (That's drawn 4 times as large first, for a smooth edge.)"""
        mask = Image.new('L', (2048, 2048))
        shape(ImageDraw.Draw(mask))
        picture = square.copy()
        picture.putalpha(mask.resize(square.size, Image.LANCZOS))
        return picture

    square = Image.open(ROOT / 'img/icon-maskable-512.png').convert('RGB')
    disc = cut(lambda draw: draw.ellipse((0, 0, 2047, 2047), fill=255))
    rounded = cut(lambda draw: draw.rounded_rectangle((0, 0, 2047, 2047), 420, fill=255))
    for dpi, scale in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
        def sized(picture, dp):
            """A picture this large, in the points that Android counts in."""
            return picture.resize((round(dp * scale),) * 2, Image.LANCZOS)

        # Android 7
        save(sized(rounded, 48), f'mipmap-{dpi}/ic_launcher')
        save(sized(disc, 48), f'mipmap-{dpi}/ic_launcher_round')
        # Newer ones cut the 72 points in the middle of 108 to the phone's own shape. What's around them can be seen while
        # an icon moves, so the sea goes on there: its edge, mirrored a few times. (Only a tenth of the icon at once:
        # there's no part of the spade in that)
        sea, left = numpy.asarray(sized(square, 72)), round(18 * scale)
        while left:
            strip = min(left, round(7 * scale))
            sea, left = numpy.pad(sea, ((strip, strip), (strip, strip), (0, 0)), mode='reflect'), left - strip
        save(Image.fromarray(sea), f'mipmap-{dpi}/ic_launcher_foreground')
        save(sized(rounded, 128), f'drawable-{dpi}/splash_icon')
    xml = '<?xml version="1.0" encoding="utf-8"?>\n'
    space = 'xmlns:android="http://schemas.android.com/apk/res/android"'
    (res / 'mipmap-anydpi-v26').mkdir(exist_ok=True)
    for name in ('ic_launcher', 'ic_launcher_round'):
        (res / f'mipmap-anydpi-v26/{name}.xml').write_text(
            f'{xml}<adaptive-icon {space}>\n    <background android:drawable="@color/ic_launcher_background"/>\n'
            '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
    behind = '#{:02x}{:02x}{:02x}'.format(*square.getpixel((0, 256)))  # (the foreground covers it)
    (res / 'values/ic_launcher_background.xml').write_text(f'{xml}<resources>\n    <color name="ic_launcher_background">{behind}</color>\n</resources>\n')
    # (Android 7 to 11. Later ones show the icon by themselves, on a colour that they're told)
    change(res / 'values/styles.xml', r'(?<=parent="Theme.SplashScreen">)', f'\n        <item name="windowSplashScreenBackground">{FIRST}</item>')
    (res / 'drawable/splash.xml').write_text(
        f'{xml}<layer-list {space}>\n    <item><color android:color="{FIRST}"/></item>\n'
        '    <item><bitmap android:src="@drawable/splash_icon" android:gravity="center"/></item>\n</layer-list>\n')


def sign(built, to, key):
    """Sign an .apk or .aab. key: { file, alias, store, own }, the last two being its passwords."""
    os.environ.update(STORE_PASSWORD=key['store'], OWN_PASSWORD=key['own'])  # (so they aren't in any command)
    if to.suffix == '.aab':
        shutil.copy(built, to)
        run('jarsigner', '-keystore', key['file'], '-storepass:env', 'STORE_PASSWORD', '-keypass:env', 'OWN_PASSWORD', to, key['alias'], cwd=ROOT)
        return
    tools = max((pathlib.Path(os.environ['ANDROID_HOME']) / 'build-tools').iterdir(), key=lambda f: [int(n) for n in re.findall(r'\d+', f.name)])
    aligned = built.with_name('aligned.apk')
    run(tools / 'zipalign', '-p', '-f', '4', built, aligned, cwd=ROOT)
    run(tools / 'apksigner', 'sign', '--ks', key['file'], '--ks-key-alias', key['alias'], '--ks-pass', 'env:STORE_PASSWORD',
        '--key-pass', 'env:OWN_PASSWORD', '--v4-signing-enabled', 'false', '--out', to, aligned, cwd=ROOT)
    run(tools / 'apksigner', 'verify', to, cwd=ROOT)


def key_for(folder, test):
    """What to sign with: the real key, one made for a test, or None."""
    if test:
        file = pathlib.Path.home() / '.android/atmospheric-test.keystore'  # (kept, so that the next test can go over the last one)
        if not file.exists():
            file.parent.mkdir(exist_ok=True)
            run('keytool', '-genkeypair', '-keystore', file, '-alias', 'test', '-storepass', 'testing', '-keypass', 'testing', '-keyalg', 'RSA',
                '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Test', cwd=ROOT)
        return dict(file=file, alias='test', store='testing', own='testing')
    names = ('KEYSTORE_BASE64', 'KEYSTORE_PASSWORD', 'KEY_PASSWORD')
    if not all(os.environ.get(n) for n in names):
        return None
    file = folder / 'key.keystore'
    file.write_bytes(base64.b64decode(os.environ['KEYSTORE_BASE64']))
    return dict(file=file, alias='android', store=os.environ['KEYSTORE_PASSWORD'], own=os.environ['KEY_PASSWORD'])


def main():
    """Make the project, then the apps from it."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('out', type=pathlib.Path, help='the folder for the apps')
    args.add_argument('--test', action='store_true', help='one to try on a phone, beside the real one')
    args.add_argument('--play', action='store_true', help='with --test: as the app from Google Play, with a stand-in for its store')
    args.add_argument('--project', type=pathlib.Path, help='keep the Android project in this folder (an empty or a new one)')
    args = args.parse_args()
    if args.play and not args.test:
        sys.exit('--play is for --test: without it, both apps are made.')
    if not (pathlib.Path(os.environ.get('ANDROID_HOME', '')) / 'platforms').is_dir():
        sys.exit('ANDROID_HOME has to say where the Android SDK is: see the top of tools/android.py.')
    os.environ.pop('NODE_PATH', None)  # (with TypeScript in it, Capacitor wants its settings in another file)
    out = args.out.resolve()
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='solitaire-app-') as temporary:
        folder = args.project.resolve() if args.project else pathlib.Path(temporary) / 'project'
        folder.mkdir(parents=True, exist_ok=True)
        key = key_for(pathlib.Path(temporary), args.test)
        android = project(folder, f'{ID}.test' if args.test else ID, f'{NAME} test' if args.test else NAME)
        built = android / 'app/build/outputs'
        name = f"AtmosphericSolitaire-{website.version()}-android{'-test' if args.test else ''}{'-play' if args.play else ''}"

        def finish(file, to):
            """Put an app that was made in the folder, signed if there's a key."""
            to = out / f"{to}{'' if key else '-unsigned'}{file.suffix}"
            if key:
                sign(file, to, key)
            else:
                shutil.copy(file, to)
            print(f'{to}: {to.stat().st_size / 1e6:.1f} MB', flush=True)

        def for_google_play():
            """Make it the app for Google Play: it gets its new versions from there, and some themes are locked (js/native.js)."""
            change(folder / 'www/js/native.js', r'PLAY_BUILD = false', 'PLAY_BUILD = true')

        if args.play:
            for_google_play()
            shutil.copy(ROOT / 'tools/Claude/store-stand-in.js', folder / 'www')
            change(folder / 'www/index.html', r'(?=</head>)', '<script src="store-stand-in.js"></script>')
            run('npx', 'cap', 'copy', 'android', cwd=folder)
        gradle(android, 'assembleRelease')
        finish(built / 'apk/release/app-release-unsigned.apk', name)
        if args.test:
            return
        # and the one for Google Play. Google's billing comes in only now, so that the other app hasn't got it
        for_google_play()
        run('npm', 'install', BILLING, cwd=folder)
        run('npx', 'cap', 'sync', 'android', cwd=folder)
        gradle(android, 'bundleRelease')
        finish(built / 'bundle/release/app-release.aab', name)


if __name__ == '__main__':
    main()

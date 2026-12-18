# Tetris Flow Arcade — Python + pygame-ce

A separate reference-inspired redesign of Tetris Flow. All gameplay, rendering, menus, controls and animations are Python. Android uses SDL2/python-for-android; the browser uses Pygbag/WebAssembly; Windows uses PyInstaller. Only the generated browser loader and offline worker use browser infrastructure scripts.

## Public test builds

- Web: https://vishnuram-rr.github.io/tetris-flow-arcade-python/v1.1.1/
- APK: https://github.com/Vishnuram-rr/tetris-flow-arcade-python/releases/download/v1.1.1/Tetris-Flow-Arcade-1.1.1.apk
- Windows: https://github.com/Vishnuram-rr/tetris-flow-arcade-python/releases/download/v1.1.1/Tetris-Flow-Arcade-Windows-1.1.1.zip

Android 8+ ARM64, package `com.tetrisflow.tetrisarcade`. The APK is test-signed and installs as a separate app, preserving every existing installation. Windows is unsigned: extract the entire ZIP and keep `_internal` beside the executable. The initial browser runtime download requires an internet connection; cached gameplay then works offline. These are test builds, not signed production Play Store submissions.

## Design scope: original gameplay preserved

The gameplay screen is exactly the accepted version 1.0.1 design: original 480x900 canvas, board/grid/block drawing, stats, next preview, colors and five buttons (Pause, Left, Right, Rotate, Drop). The original rendering methods and palettes are reused directly. Pixel comparisons in both themes at four window sizes verify exact equality against reference fixtures generated read-only from the accepted source.

Reference-inspired gradients, glow outlines, shadows, glossy buttons and the colorful wordmark are restricted to menus, Settings, pause, help, leaderboard and game-over screens. Settings retains Light/Dark choices and minus/value/plus controls for starting level and sound volume. Gameplay uses its original Light/Dark palette and host background.

No new sidebar, Hold panel, live theme controls or extra gameplay buttons are added. Hold remains available through C/Shift and Pause > Hold & resume, preserving its functionality outside the gameplay layout. All existing projects remain untouched.

## Gameplay and controls

10x20 board, 7-bag generator, clockwise/counterclockwise rotation and wall kicks, progressive gravity from 800 ms/row at level 1 to 55 ms/row at level 25, lock delay, line-clear scoring/animation, next-three preview, ghost, particles, top-five named scores, local saves, Continue, pause/resume, audio, optional vibration and editable keyboard controls are preserved.

The reference's Hold is fully implemented: save or swap once per piece, then lock/drop a piece to enable Hold again. Hold state survives local saving. Soft Drop remains removed. Drop lands instantly and awards two points per row.

- Touch: original Left, Rotate, Right, Drop and Pause controls. Restart, Main menu, Settings and Hold & resume are in Pause.
- Keyboard: arrows Left/Right, Up/X clockwise, Z counterclockwise, C/Shift Hold, Space Drop, P/Esc pause/back, R restart, M mute, minus/equal volume. Change bindings in Settings. Enter starts a new game; name entry supports Backspace and Enter/Save.

Scores, settings, progress and pending results are stored locally. Browser storage prefix is `tetris-arcade-v1:`. Windows uses `%LOCALAPPDATA%/TetrisFlowArcade/player-data`; Android uses private app files. No cloud database, ads, analytics or Android shared-storage permissions. The new app has separate saves and does not overwrite/import old project data.

## Source overview

- `app/main.py`: initialized pygame and monotonic async game loop with small simulation steps.
- `app/ui.py`: shared responsive layouts, screens and pointer/keyboard dispatch.
- `app/arcade.py`: cached procedural artwork, skins, icons, gradients and block sprites.
- `app/tetrisflow/`: board, pieces, pure-Python rules, Hold, controller, settings and validated local storage.
- `app/services.py`: platform storage, audio, vibration and host-theme adapters.
- `app/assets/`: font, icon and generated WAV sounds.
- `recipes/pygame-ce/`: tested custom pygame-ce SDL2 recipe.
- `scripts/`: builds, signing, artifact verification and actual browser/phone tests.
- `tests/`: gameplay/storage/input/layout regressions and native/WebAssembly replay.
- `logs/`: build/test evidence. `dist/`: APK, Windows ZIP, source archive and hashes.

## Run and build

```powershell
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements-build.txt
.venv/Scripts/python.exe app/main.py
$env:PYTHONPATH='app'
.venv/Scripts/python.exe -B -m unittest discover -s tests -v
```

Browser:

```powershell
.venv/Scripts/python.exe -m pygbag --build --PYBUILD 3.12 --width 480 --height 900 --no_opt --disable-sound-format-error --title "Tetris Flow Arcade" app
.venv/Scripts/python.exe scripts/finish_web.py
.venv/Scripts/python.exe -m http.server 4183 --directory app/build/web
```

Windows:

```powershell
.venv/Scripts/python.exe -m PyInstaller --noconfirm --clean --onedir --windowed --name Tetris-Flow-Arcade --distpath dist/windows --workpath build/windows --specpath build --add-data "D:/Tetris-Arcade-PygameCE/app/assets;assets" app/main.py
```

Android uses the existing tested Python 3.14.2/pygame-ce 2.5.8/SDL2 runtime, target SDK 36, minimum 26, NDK 28c, ARM64. Only the new `tetris-arcade-*` Docker volumes are writable. Existing build caches are mounted read-only for the initial clone. `scripts/seed-runtime.py` runs inside the new work volume to seed the identical tested native distribution under its separate name. Then run `powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1`. Set `JAVA_HOME` and `ANDROID_HOME` if not using the local read-only tool paths. Never publish `.signing/`.

Build limitation: this machine's pinned python-for-android fresh-distribution stage hit a corrupted pip virtualenv (`capture_logging` import failure). The actual delivered build reuses the already-tested identical native runtime inside independently cloned caches. A completely clean native-runtime rebuild on another machine needs its p4a/pip environment resolved; this release does not claim that clean-cache build was validated. Source application changes build normally using the seeded runtime.

Windows uses pygame-ce 2.5.8; Pygbag 0.9.3 bundles pygame-ce 2.5.7 with CPython 3.12.12. The Python game/renderer source is shared; runtime binaries differ. Native/WebAssembly replay compares 160 states and all 25 speeds. Test scripts currently use the installed Playwright package/Chrome and read-only SDK paths; adjust these tool paths on another machine.

Native UI diagnostics are off by default. Only the device-test script explicitly enables a private test marker, reads actual widget bounds/state to synchronize ADB taps, and removes the marker afterward. No diagnostics appear in normal UI or leave the device.

All five existing Tetris projects are untouched. This project is `D:/Tetris-Arcade-PygameCE`.


## Completed validation

- 60 Python tests passed, including hold rules/save migration, input repeat, scoring, levels, settings and non-overlapping layouts in both themes.
- Real Chrome/WebAssembly: original gameplay layout at 320x568, 390x844, 844x390 and 1280x900; actual touch, Hold, rotation, Drop, idle gravity, numeric controls, themes, named scores, Continue, offline reload and no browser/Python errors.
- Native/WebAssembly: 160 seeded action states including Hold and all 25 gravity intervals matched.
- Physical Moto g86 Power 5G / Android 16: starting level 25, volume, Hold once/after lock, rotation, Left/Right/Drop, automatic falling, themes via Settings, Settings return, Continue, background pause and force-stop/theme recovery passed. No Python traceback. Optional test diagnostics removed afterward.
- Packaged Windows EXE launched in both themes, fell without input, captured screenshots and exited successfully.
- APK signature, 16 KB ZIP/ELF alignment and 118 ARM64 native modules verified. No Kivy Python framework or HTML/CSS/JavaScript game assets in APK.
- 444 audited source/asset hashes across the five existing projects remained unchanged.

Android physical testing covers one ARM64 phone; other devices were not physically tested. Audio assets loaded and settings work; physical audibility/vibration were not independently confirmed in this UI regression run.

Version 1.1.1 supersedes the unapproved gameplay redesign; gameplay pixel parity is required by the regression tests.

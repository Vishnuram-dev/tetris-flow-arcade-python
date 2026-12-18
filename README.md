# Tetris Flow Arcade — Python + pygame-ce

A separate reference-inspired redesign of Tetris Flow. All gameplay, rendering, menus, controls and animations are Python. Android uses SDL2/python-for-android; the browser uses Pygbag/WebAssembly; Windows uses PyInstaller. Only the generated browser loader and offline worker use browser infrastructure scripts.

## Public test builds

- Web: https://vishnuram-rr.github.io/tetris-flow-arcade-python/v1.1.3/
- APK: https://github.com/Vishnuram-rr/tetris-flow-arcade-python/releases/download/v1.1.3/Tetris-Flow-Arcade-1.1.3.apk
- Windows: https://github.com/Vishnuram-rr/tetris-flow-arcade-python/releases/download/v1.1.3/Tetris-Flow-Arcade-Windows-1.1.3.zip

Android 8+ ARM64, package `com.tetrisflow.tetrisarcade`. The APK is test-signed and installs as a separate app, preserving every existing installation. Windows is unsigned: extract the entire ZIP and keep `_internal` beside the executable. The initial browser runtime download requires an internet connection; cached gameplay then works offline. These are test builds, not signed production Play Store submissions.

## Classic design, responsive physical-pixel rendering

Version 1.1.3 keeps the same board, piece colors, stats/next arrangement and five visible gameplay controls. It now uses the available portrait height instead of letterboxing a fixed 480x900 image. The header is compacted, the board grows with a strict 10x20 / 1:2 aspect ratio, and the two rows of full-size touch buttons remain below it. Android system bars/cutouts are excluded from the usable area.

Text is rasterized at its final display-pixel size, with cached glyphs/fonts; it is never magnified from the small logical canvas. Width-constrained native text is re-rendered at a fitting font size rather than bitmap-resized. The board is drawn directly at physical resolution. Static decorative artwork remains cached. The colorful menu wordmark is generated at sufficient resolution and cached too. This avoids the slow full-screen software smoothscale path on ARM.

Browsers allocate a pixel framebuffer for devicePixelRatio (up to 3x, capped at a 3200px long edge for memory/performance), with CSS sizing used only to present that framebuffer. Desktop Windows explicitly requests per-monitor V2 DPI awareness before SDL video initialization, preventing OS bitmap virtualization. Keyboard/mouse/finger input uses the inverse of the same content transform, including Android insets.

Colors and Theme remain in Settings. Hold stays on keyboard and Pause > Hold & resume. No gameplay features or input actions were removed.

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


## Validation

Current per-platform results are recorded in TEST_RESULTS.json and TEST_RESULTS.md. Tests include physical-pixel glyph comparison, portrait board coverage and aspect ratio, touch coordinates at multiple viewport sizes, all rules/storage/controller regressions, actual packaged Windows launches and Windows process DPI awareness, WebAssembly acceptance at seven sizes and 3x density, shared Python replay, and physical Android gameplay/settings/menu checks.

Android tests require an awake/unlocked connected device. Test-only private diagnostics expose geometry/input to the ADB test driver and are disabled after tests. Other Android models were not physically tested on this machine.

Fonts remain offline Fredoka/Nunito static instances. Sources and weights are in vendor/fonts/SOURCES.json; OFL licenses ship with the app. No new runtime dependency was added for these rendering changes.

Completed 1.1.3 validation: 67 Python tests, physical Android gameplay/menu suites, browser acceptance at seven sizes plus 3x density, native/WebAssembly replay, packaged Windows launches and confirmed per-monitor DPI awareness passed. On the tested phone the board is 839x1678 pixels, about 50% more area than before. See TEST_RESULTS.md/JSON.

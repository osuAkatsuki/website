---
title: "Filtre pentru tabletă"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Aceasta este o listă a filtrelor pentru OpenTabletDriver, cu informații despre care dintre ele ai voie să le folosești în modurile de joc **Relax**.

- Filtrele din orice altă sursă nu sunt permise, decât dacă echipa Akatsuki le-a verificat pentru tine. Poți cere asta deschizând un tichet de suport pe serverul nostru de [Discord](/discord).
- Echipa Akatsuki poate schimba aceste decizii pe măsură ce testăm mai mult.

## Interzise

Folosirea oricăruia dintre acestea, în orice mod, este motiv de restricționare.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (întreaga suită)
- `Windows Ink`
- `Saturn` (Position Interpolation și Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Permise cu excepții

Le poți folosi în anumite limite.

### `Temporal Resampler`

- Orice valoare a `Prediction Ratio` peste 0 este interzisă.
- Orice valoare a `Frame Time Shift` peste 0 este interzisă.
- Orice valoare a `Reverse EMA` sub 0.6 este interzisă.
- Folosirea `Reverse EMA` împreună cu setările EMA ale oricărui alt filtru este interzisă.

### `Reconstructor`

- Orice valoare a `EMA Weight` sub 0.6 este interzisă.
- Folosirea `Reconstructor` împreună cu setările EMA ale oricărui alt filtru este interzisă.

### `jaaakb's ScuffedInter/Extrapolator`

- Orice valoare a `Interpolation` sub 1 este interzisă.

### `Devochub Antichatter`

- Orice folosire a `Prediction` este interzisă.

### `Saturn` (fără interpolare)

- Orice valoare a `Reverse EMA` sub 0.6 este interzisă.
- Folosirea `Reverse EMA` împreună cu setările EMA ale oricărui alt filtru este interzisă.
- Orice valoare a `Stock EMA weight` sub 1 este interzisă.

## Pe propriul risc

Pe acestea încă le testăm și le discutăm, mai mult decât pe oricare altele.

- `MouseUtils`
- `ScriptRunner`

## Permise

Am constatat că acestea sunt în regulă, dar multe combinații între ele nu au fost încă testate.

- `Kuuube's CHATTER EXTERMINATOR` (întreaga suită)
- `AbstractQbit's Radial Follow Smoothing` (întreaga suită)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (întreaga suită)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (întreaga suită)
- `Tilt Calibration`
- `HawkuFilters` (întreaga suită)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (întreaga suită)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

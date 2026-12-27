---
title: "Tablet-Filter"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Dies ist eine Liste der Filter für OpenTabletDriver und ob du sie in unseren **Relax**-Spielmodi verwenden darfst.

- Filter aus anderen Quellen sind nicht erlaubt, es sei denn, das Akatsuki-Team hat sie für dich überprüft. Das kannst du über ein Support-Ticket auf unserem [Discord](/discord) anfragen.
- Das Akatsuki-Team kann diese Entscheidungen ändern, wenn wir weitere Tests durchführen.

## Verboten

Die Verwendung eines dieser Filter, egal auf welche Weise, ist ein Grund für eine Einschränkung deines Accounts.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (gesamte Sammlung)
- `Windows Ink`
- `Saturn` (Position Interpolation und Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Mit Einschränkungen erlaubt

Diese Filter darfst du innerhalb bestimmter Grenzen verwenden.

### `Temporal Resampler`

- Jeder Wert von `Prediction Ratio` über 0 ist verboten.
- Jeder Wert von `Frame Time Shift` über 0 ist verboten.
- Jeder Wert von `Reverse EMA` unter 0.6 ist verboten.
- `Reverse EMA` zusammen mit den EMA-Einstellungen eines anderen Filters zu verwenden, ist verboten.

### `Reconstructor`

- Jeder Wert von `EMA Weight` unter 0.6 ist verboten.
- `Reconstructor` zusammen mit den EMA-Einstellungen eines anderen Filters zu verwenden, ist verboten.

### `jaaakb's ScuffedInter/Extrapolator`

- Jeder Wert von `Interpolation` unter 1 ist verboten.

### `Devochub Antichatter`

- Jede Verwendung von `Prediction` ist verboten.

### `Saturn` (ohne Interpolation)

- Jeder Wert von `Reverse EMA` unter 0.6 ist verboten.
- `Reverse EMA` zusammen mit den EMA-Einstellungen eines anderen Filters zu verwenden, ist verboten.
- Jeder Wert von `Stock EMA weight` unter 1 ist verboten.

## Verwendung auf eigenes Risiko

Diese Filter testen und diskutieren wir noch, mehr als alle anderen.

- `MouseUtils`
- `ScriptRunner`

## Erlaubt

Diese Filter haben sich als unbedenklich erwiesen, viele Kombinationen davon wurden aber noch nicht getestet.

- `Kuuube's CHATTER EXTERMINATOR` (gesamte Sammlung)
- `AbstractQbit's Radial Follow Smoothing` (gesamte Sammlung)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (gesamte Sammlung)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (gesamte Sammlung)
- `Tilt Calibration`
- `HawkuFilters` (gesamte Sammlung)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (gesamte Sammlung)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

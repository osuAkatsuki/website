---
title: "Tabletszűrők"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Ez az OpenTabletDriver szűrőinek listája, és itt láthatod azt is, hogy melyiket használhatod a **Relax** játékmódjainkban.

- Máshonnan származó szűrőket nem használhatsz, kivéve ha az Akatsuki stábja ellenőrizte őket neked. Ezt egy support tickettel kérheted a [Discord](/discord)-szerverünkön.
- Az Akatsuki stábja a további tesztek alapján megváltoztathatja ezeket a döntéseket.

## Tiltott

Ha ezek bármelyikét bármilyen módon használod, az okot ad a fiókod korlátozására.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (a teljes csomag)
- `Windows Ink`
- `Saturn` (Position Interpolation és Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Kivételekkel engedélyezett

Ezeket bizonyos határokon belül használhatod.

### `Temporal Resampler`

- A `Prediction Ratio` bármely 0 feletti értéke tiltott.
- A `Frame Time Shift` bármely 0 feletti értéke tiltott.
- A `Reverse EMA` bármely 0,6 alatti értéke tiltott.
- Tilos a `Reverse EMA` használata bármely más szűrő EMA-beállításaival együtt.

### `Reconstructor`

- Az `EMA Weight` bármely 0,6 alatti értéke tiltott.
- Tilos a `Reconstructor` használata bármely más szűrő EMA-beállításaival együtt.

### `jaaakb's ScuffedInter/Extrapolator`

- Az `Interpolation` bármely 1 alatti értéke tiltott.

### `Devochub Antichatter`

- A `Prediction` bármilyen használata tiltott.

### `Saturn` (interpoláció nélkül)

- A `Reverse EMA` bármely 0,6 alatti értéke tiltott.
- Tilos a `Reverse EMA` használata bármely más szűrő EMA-beállításaival együtt.
- A `Stock EMA weight` bármely 1 alatti értéke tiltott.

## Saját felelősségre

Ezeket minden másnál alaposabban teszteljük és vitatjuk meg még.

- `MouseUtils`
- `ScriptRunner`

## Engedélyezett

Ezeket rendben lévőnek találtuk, de sok kombinációjukat még nem teszteltük.

- `Kuuube's CHATTER EXTERMINATOR` (a teljes csomag)
- `AbstractQbit's Radial Follow Smoothing` (a teljes csomag)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (a teljes csomag)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (a teljes csomag)
- `Tilt Calibration`
- `HawkuFilters` (a teljes csomag)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (a teljes csomag)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

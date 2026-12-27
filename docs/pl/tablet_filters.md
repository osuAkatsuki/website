---
title: "Filtry tabletu"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

To lista filtrów do OpenTabletDriver wraz z informacją, czy możesz ich używać w naszych trybach gry **Relax**.

- Filtry z innych źródeł są niedozwolone, chyba że sprawdzi je dla ciebie ekipa Akatsuki. Możesz o to poprosić, zakładając zgłoszenie do pomocy (ticket) na naszym [Discordzie](/discord).
- Ekipa Akatsuki może zmienić te decyzje w miarę dalszych testów.

## Zakazane

Używanie któregokolwiek z nich, w jakikolwiek sposób, jest podstawą do nałożenia ograniczenia na konto.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (cały pakiet)
- `Windows Ink`
- `Saturn` (Position Interpolation i Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Dozwolone z wyjątkami

Możesz ich używać w określonych granicach.

### `Temporal Resampler`

- Każda wartość `Prediction Ratio` powyżej 0 jest zakazana.
- Każda wartość `Frame Time Shift` powyżej 0 jest zakazana.
- Każda wartość `Reverse EMA` poniżej 0.6 jest zakazana.
- Używanie `Reverse EMA` razem z ustawieniami EMA dowolnego innego filtra jest zakazane.

### `Reconstructor`

- Każda wartość `EMA Weight` poniżej 0.6 jest zakazana.
- Używanie `Reconstructor` razem z ustawieniami EMA dowolnego innego filtra jest zakazane.

### `jaaakb's ScuffedInter/Extrapolator`

- Każda wartość `Interpolation` poniżej 1 jest zakazana.

### `Devochub Antichatter`

- Jakiekolwiek użycie `Prediction` jest zakazane.

### `Saturn` (bez interpolacji)

- Każda wartość `Reverse EMA` poniżej 0.6 jest zakazana.
- Używanie `Reverse EMA` razem z ustawieniami EMA dowolnego innego filtra jest zakazane.
- Każda wartość `Stock EMA weight` poniżej 1 jest zakazana.

## Na własne ryzyko

Te wciąż testujemy i omawiamy bardziej niż wszystkie pozostałe.

- `MouseUtils`
- `ScriptRunner`

## Dozwolone

Uznaliśmy, że te są w porządku, ale wiele ich kombinacji nie zostało jeszcze przetestowanych.

- `Kuuube's CHATTER EXTERMINATOR` (cały pakiet)
- `AbstractQbit's Radial Follow Smoothing` (cały pakiet)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (cały pakiet)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (cały pakiet)
- `Tilt Calibration`
- `HawkuFilters` (cały pakiet)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (cały pakiet)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

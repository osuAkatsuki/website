---
title: "Tabletfilters"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Dit is een lijst van de filters voor OpenTabletDriver, met daarbij of je ze in onze **Relax**-spelmodi mag gebruiken.

- Filters van ergens anders zijn niet toegestaan, tenzij het Akatsuki-team ze voor je heeft gecontroleerd. Je kunt daarom vragen met een supportticket op onze [Discord](/discord).
- Het Akatsuki-team kan deze beslissingen veranderen naarmate we meer testen.

## Verboden

Als je een van deze filters gebruikt, op welke manier dan ook, is dat reden voor een beperking van je account.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (de hele suite)
- `Windows Ink`
- `Saturn` (Position Interpolation en Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Toegestaan met uitzonderingen

Deze kun je binnen bepaalde grenzen gebruiken.

### `Temporal Resampler`

- Elke waarde van `Prediction Ratio` boven 0 is verboden.
- Elke waarde van `Frame Time Shift` boven 0 is verboden.
- Elke waarde van `Reverse EMA` onder 0.6 is verboden.
- `Reverse EMA` samen gebruiken met de EMA-instellingen van een ander filter is verboden.

### `Reconstructor`

- Elke waarde van `EMA Weight` onder 0.6 is verboden.
- `Reconstructor` samen gebruiken met de EMA-instellingen van een ander filter is verboden.

### `jaaakb's ScuffedInter/Extrapolator`

- Elke waarde van `Interpolation` onder 1 is verboden.

### `Devochub Antichatter`

- Elk gebruik van `Prediction` is verboden.

### `Saturn` (zonder interpolatie)

- Elke waarde van `Reverse EMA` onder 0.6 is verboden.
- `Reverse EMA` samen gebruiken met de EMA-instellingen van een ander filter is verboden.
- Elke waarde van `Stock EMA weight` onder 1 is verboden.

## Gebruik op eigen risico

Deze testen en bespreken we nog, meer dan alle andere.

- `MouseUtils`
- `ScriptRunner`

## Toegestaan

Deze vonden we in orde, maar veel combinaties ervan zijn nog niet getest.

- `Kuuube's CHATTER EXTERMINATOR` (de hele suite)
- `AbstractQbit's Radial Follow Smoothing` (de hele suite)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (de hele suite)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (de hele suite)
- `Tilt Calibration`
- `HawkuFilters` (de hele suite)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (de hele suite)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

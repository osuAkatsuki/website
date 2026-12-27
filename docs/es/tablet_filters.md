---
title: "Filtros de tableta"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Esta es una lista de los filtros de OpenTabletDriver en la que se indica si puedes usarlos en nuestros modos de juego **Relax**.

- No se permiten filtros de ninguna otra fuente, salvo que el staff de Akatsuki los haya revisado por ti. Puedes pedirlo abriendo un ticket de soporte en nuestro [Discord](/discord).
- El staff de Akatsuki puede cambiar estas decisiones a medida que hagamos más pruebas.

## Prohibidos

Usar cualquiera de estos, de cualquier forma, es motivo de restricción.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (todo el paquete)
- `Windows Ink`
- `Saturn` (Position Interpolation y Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Permitidos con excepciones

Puedes usar estos dentro de ciertos límites.

### `Temporal Resampler`

- Se prohíbe cualquier valor de `Prediction Ratio` mayor que 0.
- Se prohíbe cualquier valor de `Frame Time Shift` mayor que 0.
- Se prohíbe cualquier valor de `Reverse EMA` menor que 0.6.
- Se prohíbe usar `Reverse EMA` junto con los ajustes de EMA de cualquier otro filtro.

### `Reconstructor`

- Se prohíbe cualquier valor de `EMA Weight` menor que 0.6.
- Se prohíbe usar `Reconstructor` junto con los ajustes de EMA de cualquier otro filtro.

### `jaaakb's ScuffedInter/Extrapolator`

- Se prohíbe cualquier valor de `Interpolation` menor que 1.

### `Devochub Antichatter`

- Se prohíbe cualquier uso de `Prediction`.

### `Saturn` (sin interpolación)

- Se prohíbe cualquier valor de `Reverse EMA` menor que 0.6.
- Se prohíbe usar `Reverse EMA` junto con los ajustes de EMA de cualquier otro filtro.
- Se prohíbe cualquier valor de `Stock EMA weight` menor que 1.

## Úsalos bajo tu propio riesgo

Todavía estamos probando y debatiendo estos, más que cualquier otro.

- `MouseUtils`
- `ScriptRunner`

## Permitidos

No hemos encontrado problemas con estos, pero todavía no hemos probado muchas combinaciones entre ellos.

- `Kuuube's CHATTER EXTERMINATOR` (todo el paquete)
- `AbstractQbit's Radial Follow Smoothing` (todo el paquete)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (todo el paquete)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (todo el paquete)
- `Tilt Calibration`
- `HawkuFilters` (todo el paquete)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (todo el paquete)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

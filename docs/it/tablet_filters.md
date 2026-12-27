---
title: "Filtri per tavoletta"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Questa è una lista dei filtri per OpenTabletDriver, con l'indicazione di quali puoi usare nelle nostre modalità di gioco **Relax**.

- I filtri che non vengono da qui non sono consentiti, a meno che lo staff di Akatsuki non li abbia controllati per te. Puoi chiederlo aprendo un ticket di supporto sul nostro [Discord](/discord).
- Lo staff di Akatsuki potrebbe cambiare queste decisioni man mano che fa altri test.

## Vietati

Usare uno di questi filtri, in qualsiasi modo, è motivo di restrizione.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (intera suite)
- `Windows Ink`
- `Saturn` (Position Interpolation e Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Consentiti con eccezioni

Puoi usare questi filtri entro certi limiti.

### `Temporal Resampler`

- Qualsiasi valore di `Prediction Ratio` superiore a 0 è vietato.
- Qualsiasi valore di `Frame Time Shift` superiore a 0 è vietato.
- Qualsiasi valore di `Reverse EMA` inferiore a 0.6 è vietato.
- Usare `Reverse EMA` insieme alle impostazioni EMA di qualsiasi altro filtro è vietato.

### `Reconstructor`

- Qualsiasi valore di `EMA Weight` inferiore a 0.6 è vietato.
- Usare `Reconstructor` insieme alle impostazioni EMA di qualsiasi altro filtro è vietato.

### `jaaakb's ScuffedInter/Extrapolator`

- Qualsiasi valore di `Interpolation` inferiore a 1 è vietato.

### `Devochub Antichatter`

- Qualsiasi uso di `Prediction` è vietato.

### `Saturn` (senza interpolazione)

- Qualsiasi valore di `Reverse EMA` inferiore a 0.6 è vietato.
- Usare `Reverse EMA` insieme alle impostazioni EMA di qualsiasi altro filtro è vietato.
- Qualsiasi valore di `Stock EMA weight` inferiore a 1 è vietato.

## Usali a tuo rischio

Stiamo ancora testando e valutando questi filtri, più di tutti gli altri.

- `MouseUtils`
- `ScriptRunner`

## Consentiti

Abbiamo verificato che questi filtri vanno bene, ma molte loro combinazioni non sono ancora state testate.

- `Kuuube's CHATTER EXTERMINATOR` (intera suite)
- `AbstractQbit's Radial Follow Smoothing` (intera suite)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (intera suite)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (intera suite)
- `Tilt Calibration`
- `HawkuFilters` (intera suite)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (intera suite)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

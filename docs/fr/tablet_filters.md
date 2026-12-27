---
title: "Filtres pour tablette"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Voici la liste des filtres pour OpenTabletDriver, avec pour chacun l'indication de si tu peux l'utiliser ou non dans nos modes de jeu **Relax**.

- Les filtres provenant d'ailleurs ne sont pas autorisés, sauf si le staff d'Akatsuki les a vérifiés pour toi. Tu peux en faire la demande en ouvrant un ticket de support sur notre [Discord](/discord).
- Le staff d'Akatsuki peut revenir sur ces décisions au fil de ses tests.

## Interdits

Utiliser l'un de ces filtres, de quelque manière que ce soit, peut entraîner une restriction.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (toute la suite)
- `Windows Ink`
- `Saturn` (Position Interpolation et Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Autorisés avec des exceptions

Tu peux utiliser ces filtres dans certaines limites.

### `Temporal Resampler`

- Toute valeur de `Prediction Ratio` supérieure à 0 est interdite.
- Toute valeur de `Frame Time Shift` supérieure à 0 est interdite.
- Toute valeur de `Reverse EMA` inférieure à 0.6 est interdite.
- Utiliser `Reverse EMA` en même temps que les paramètres EMA d'un autre filtre est interdit.

### `Reconstructor`

- Toute valeur de `EMA Weight` inférieure à 0.6 est interdite.
- Utiliser `Reconstructor` en même temps que les paramètres EMA d'un autre filtre est interdit.

### `jaaakb's ScuffedInter/Extrapolator`

- Toute valeur de `Interpolation` inférieure à 1 est interdite.

### `Devochub Antichatter`

- Toute utilisation de `Prediction` est interdite.

### `Saturn` (sans interpolation)

- Toute valeur de `Reverse EMA` inférieure à 0.6 est interdite.
- Utiliser `Reverse EMA` en même temps que les paramètres EMA d'un autre filtre est interdit.
- Toute valeur de `Stock EMA weight` inférieure à 1 est interdite.

## À tes risques et périls

Ces filtres sont encore en cours de test et de discussion, plus que tous les autres.

- `MouseUtils`
- `ScriptRunner`

## Autorisés

Ces filtres ne nous ont posé aucun problème, mais beaucoup de combinaisons entre eux n'ont pas encore été testées.

- `Kuuube's CHATTER EXTERMINATOR` (toute la suite)
- `AbstractQbit's Radial Follow Smoothing` (toute la suite)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (toute la suite)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (toute la suite)
- `Tilt Calibration`
- `HawkuFilters` (toute la suite)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (toute la suite)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

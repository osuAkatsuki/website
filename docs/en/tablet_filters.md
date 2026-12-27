---
title: "Tablet Filters"
---

This is a list of the filters for OpenTabletDriver, and whether you may use them in our **Relax** gamemodes.

- Filters from anywhere else aren't allowed, unless Akatsuki staff have checked them for you. You can ask for that with a support ticket on our [Discord](/discord).
- Akatsuki staff may change these decisions as we test more.

## Banned

Using any of these, in any way, is grounds for restriction.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (entire suite)
- `Windows Ink`
- `Saturn` (Position Interpolation and Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Allowed with exceptions

You can use these within certain limits.

### `Temporal Resampler`

- Any value of `Prediction Ratio` above 0 is banned.
- Any value of `Frame Time Shift` above 0 is banned.
- Any value of `Reverse EMA` below 0.6 is banned.
- Using `Reverse EMA` together with any other filter's EMA settings is banned.

### `Reconstructor`

- Any value of `EMA Weight` below 0.6 is banned.
- Using `Reconstructor` together with any other filter's EMA settings is banned.

### `jaaakb's ScuffedInter/Extrapolator`

- Any value of `Interpolation` below 1 is banned.

### `Devochub Antichatter`

- Any use of `Prediction` is banned.

### `Saturn` (without interpolation)

- Any value of `Reverse EMA` below 0.6 is banned.
- Using `Reverse EMA` together with any other filter's EMA settings is banned.
- Any value of `Stock EMA weight` below 1 is banned.

## Use at your own risk

We're still testing and discussing these, more than any others.

- `MouseUtils`
- `ScriptRunner`

## Allowed

We found these to be fine, but many combinations of them haven't been tested yet.

- `Kuuube's CHATTER EXTERMINATOR` (entire suite)
- `AbstractQbit's Radial Follow Smoothing` (entire suite)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (entire suite)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (entire suite)
- `Tilt Calibration`
- `HawkuFilters` (entire suite)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (entire suite)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

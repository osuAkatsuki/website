---
title: "数位板滤镜"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

以下列出了 OpenTabletDriver 的各个滤镜，以及它们能否在我们的 Relax 游戏模式中使用。

- 其他来源的滤镜一律不允许使用，除非 Akatsuki 工作人员已经帮你检查过。你可以在我们的 [Discord](/discord) 上提交支持工单来申请检查。
- 随着测试的深入，Akatsuki 工作人员可能会更改这些决定。

## 禁止使用

以任何方式使用以下任何一个滤镜，都可能导致账号受限。

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL`（整套）
- `Windows Ink`
- `Saturn`（Position Interpolation 和 Velocity Interpolation）
- `Stroke Snapping`
- `BezierInterpolator`

## 有条件允许

以下滤镜可以在一定限制内使用。

### `Temporal Resampler`

- 禁止将 `Prediction Ratio` 设为大于 0 的任何值。
- 禁止将 `Frame Time Shift` 设为大于 0 的任何值。
- 禁止将 `Reverse EMA` 设为小于 0.6 的任何值。
- 禁止将 `Reverse EMA` 与任何其他滤镜的 EMA 设置同时使用。

### `Reconstructor`

- 禁止将 `EMA Weight` 设为小于 0.6 的任何值。
- 禁止将 `Reconstructor` 与任何其他滤镜的 EMA 设置同时使用。

### `jaaakb's ScuffedInter/Extrapolator`

- 禁止将 `Interpolation` 设为小于 1 的任何值。

### `Devochub Antichatter`

- 禁止以任何方式使用 `Prediction`。

### `Saturn`（不使用插值）

- 禁止将 `Reverse EMA` 设为小于 0.6 的任何值。
- 禁止将 `Reverse EMA` 与任何其他滤镜的 EMA 设置同时使用。
- 禁止将 `Stock EMA weight` 设为小于 1 的任何值。

## 使用风险自负

与其他滤镜相比，我们对以下滤镜的测试和讨论还最不充分。

- `MouseUtils`
- `ScriptRunner`

## 允许使用

我们认为以下滤镜没有问题，但它们之间的许多组合还没有经过测试。

- `Kuuube's CHATTER EXTERMINATOR`（整套）
- `AbstractQbit's Radial Follow Smoothing`（整套）
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes`（整套）
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration`（整套）
- `Tilt Calibration`
- `HawkuFilters`（整套）
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area`（整套）
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

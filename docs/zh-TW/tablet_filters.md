---
title: "繪圖板濾鏡"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

這裡列出了 OpenTabletDriver 的各種濾鏡，以及它們能不能在我們的 Relax 遊戲模式中使用。

- 其他來源的濾鏡一律不得使用，除非 Akatsuki 工作人員已經幫你檢查過。你可以在我們的 [Discord](/discord) 開一張客服單來申請檢查。
- 隨著測試持續進行，Akatsuki 工作人員可能會調整這些決定。

## 禁止使用

只要以任何方式使用以下任何一項，都可能讓你的帳號被限制。

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL`（整套）
- `Windows Ink`
- `Saturn`（Position Interpolation 與 Velocity Interpolation）
- `Stroke Snapping`
- `BezierInterpolator`

## 有條件允許

以下濾鏡可以在一定的限制內使用。

### `Temporal Resampler`

- `Prediction Ratio` 的值大於 0 即屬違規。
- `Frame Time Shift` 的值大於 0 即屬違規。
- `Reverse EMA` 的值小於 0.6 即屬違規。
- 禁止將 `Reverse EMA` 與任何其他濾鏡的 EMA 設定同時使用。

### `Reconstructor`

- `EMA Weight` 的值小於 0.6 即屬違規。
- 禁止將 `Reconstructor` 與任何其他濾鏡的 EMA 設定同時使用。

### `jaaakb's ScuffedInter/Extrapolator`

- `Interpolation` 的值小於 1 即屬違規。

### `Devochub Antichatter`

- 禁止以任何方式使用 `Prediction`。

### `Saturn`（不含插值）

- `Reverse EMA` 的值小於 0.6 即屬違規。
- 禁止將 `Reverse EMA` 與任何其他濾鏡的 EMA 設定同時使用。
- `Stock EMA weight` 的值小於 1 即屬違規。

## 使用風險自負

比起其他濾鏡，我們對這些仍在進一步測試和討論中。

- `MouseUtils`
- `ScriptRunner`

## 允許使用

我們認為以下濾鏡沒有問題，但它們之間的許多組合還沒有經過測試。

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

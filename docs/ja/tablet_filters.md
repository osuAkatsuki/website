---
title: "タブレットフィルター"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

OpenTabletDriver のフィルターの一覧です。それぞれ、Akatsuki の Relax ゲームモードで使ってよいかどうかをまとめています。

- この一覧以外で手に入れたフィルターは使用できません。ただし、Akatsuki のスタッフが確認したものは例外です。確認は [Discord](/discord) のサポートチケットで依頼できます。
- テストを進めるなかで、Akatsuki のスタッフがこれらの判断を変更することがあります。

## 禁止

以下のフィルターを使った場合は、使い方に関係なく制限の対象となります。

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL`（スイート全体）
- `Windows Ink`
- `Saturn`（Position Interpolation と Velocity Interpolation）
- `Stroke Snapping`
- `BezierInterpolator`

## 条件付きで許可

以下のフィルターは、一定の範囲内であれば使用できます。

### `Temporal Resampler`

- `Prediction Ratio` を 0 より大きい値にすることは禁止です。
- `Frame Time Shift` を 0 より大きい値にすることは禁止です。
- `Reverse EMA` を 0.6 未満の値にすることは禁止です。
- `Reverse EMA` を他のフィルターの EMA 設定と併用することは禁止です。

### `Reconstructor`

- `EMA Weight` を 0.6 未満の値にすることは禁止です。
- `Reconstructor` を他のフィルターの EMA 設定と併用することは禁止です。

### `jaaakb's ScuffedInter/Extrapolator`

- `Interpolation` を 1 未満の値にすることは禁止です。

### `Devochub Antichatter`

- `Prediction` の使用は、どのような形でも禁止です。

### `Saturn`（補間なし）

- `Reverse EMA` を 0.6 未満の値にすることは禁止です。
- `Reverse EMA` を他のフィルターの EMA 設定と併用することは禁止です。
- `Stock EMA weight` を 1 未満の値にすることは禁止です。

## 自己責任で使用

以下のフィルターは、ほかのどのフィルターよりもテストと検討がまだ続いている段階です。

- `MouseUtils`
- `ScriptRunner`

## 許可

以下のフィルターは問題ないことを確認していますが、組み合わせの多くはまだテストしていません。

- `Kuuube's CHATTER EXTERMINATOR`（スイート全体）
- `AbstractQbit's Radial Follow Smoothing`（スイート全体）
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes`（スイート全体）
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration`（スイート全体）
- `Tilt Calibration`
- `HawkuFilters`（スイート全体）
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area`（スイート全体）
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

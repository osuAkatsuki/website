---
title: "태블릿 필터"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

OpenTabletDriver 필터 목록이에요. 각 필터를 **Relax** 게임 모드에서 써도 되는지 정리해 두었어요.

- 다른 곳에서 구한 필터는 Akatsuki 스태프가 확인해 주기 전에는 쓸 수 없어요. 확인을 받으려면 [Discord](/discord)에서 지원 티켓을 열어 주세요.
- 테스트를 더 진행하면서 Akatsuki 스태프가 이 결정을 바꿀 수도 있어요.

## 금지

아래 필터를 어떤 방식으로든 사용하면 계정이 제한될 수 있어요.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (모음 전체)
- `Windows Ink`
- `Saturn` (Position Interpolation 및 Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## 조건부 허용

아래 필터는 정해진 범위 안에서만 쓸 수 있어요.

### `Temporal Resampler`

- `Prediction Ratio` 값이 0보다 크면 금지예요.
- `Frame Time Shift` 값이 0보다 크면 금지예요.
- `Reverse EMA` 값이 0.6보다 작으면 금지예요.
- `Reverse EMA`를 다른 필터의 EMA 설정과 함께 쓰는 것은 금지예요.

### `Reconstructor`

- `EMA Weight` 값이 0.6보다 작으면 금지예요.
- `Reconstructor`를 다른 필터의 EMA 설정과 함께 쓰는 것은 금지예요.

### `jaaakb's ScuffedInter/Extrapolator`

- `Interpolation` 값이 1보다 작으면 금지예요.

### `Devochub Antichatter`

- `Prediction`은 어떤 식으로든 사용하면 금지예요.

### `Saturn` (보간 미사용)

- `Reverse EMA` 값이 0.6보다 작으면 금지예요.
- `Reverse EMA`를 다른 필터의 EMA 설정과 함께 쓰는 것은 금지예요.
- `Stock EMA weight` 값이 1보다 작으면 금지예요.

## 사용 시 책임은 본인에게

아래 필터는 다른 필터들보다 아직 테스트와 논의가 더 많이 필요한 상태예요.

- `MouseUtils`
- `ScriptRunner`

## 허용

아래 필터는 문제없다고 판단했지만, 여러 필터를 조합하는 경우는 아직 테스트하지 않은 것이 많아요.

- `Kuuube's CHATTER EXTERMINATOR` (모음 전체)
- `AbstractQbit's Radial Follow Smoothing` (모음 전체)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (모음 전체)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (모음 전체)
- `Tilt Calibration`
- `HawkuFilters` (모음 전체)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (모음 전체)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

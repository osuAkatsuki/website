---
title: "Фильтры для планшета"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Это список фильтров для OpenTabletDriver с пометками о том, можно ли их использовать в наших режимах **Relax**.

- Фильтры из любых других источников запрещены, если только персонал Akatsuki не проверил их для тебя. Попросить о проверке можно, создав тикет в поддержку на нашем [Discord-сервере](/discord).
- По мере дальнейших тестов персонал Akatsuki может пересмотреть эти решения.

## Запрещены

Использование любого из этих фильтров в любом виде — основание для ограничения аккаунта.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (весь набор)
- `Windows Ink`
- `Saturn` (Position Interpolation и Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Разрешены с оговорками

Эти фильтры можно использовать в определённых пределах.

### `Temporal Resampler`

- Запрещено любое значение `Prediction Ratio` больше 0.
- Запрещено любое значение `Frame Time Shift` больше 0.
- Запрещено любое значение `Reverse EMA` меньше 0.6.
- Запрещено использовать `Reverse EMA` вместе с настройками EMA любого другого фильтра.

### `Reconstructor`

- Запрещено любое значение `EMA Weight` меньше 0.6.
- Запрещено использовать `Reconstructor` вместе с настройками EMA любого другого фильтра.

### `jaaakb's ScuffedInter/Extrapolator`

- Запрещено любое значение `Interpolation` меньше 1.

### `Devochub Antichatter`

- Запрещено любое использование `Prediction`.

### `Saturn` (без интерполяции)

- Запрещено любое значение `Reverse EMA` меньше 0.6.
- Запрещено использовать `Reverse EMA` вместе с настройками EMA любого другого фильтра.
- Запрещено любое значение `Stock EMA weight` меньше 1.

## На твой страх и риск

Эти фильтры мы всё ещё тестируем и обсуждаем — больше, чем любые другие.

- `MouseUtils`
- `ScriptRunner`

## Разрешены

С этими фильтрами проблем мы не нашли, но многие их сочетания ещё не проверены.

- `Kuuube's CHATTER EXTERMINATOR` (весь набор)
- `AbstractQbit's Radial Follow Smoothing` (весь набор)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (весь набор)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (весь набор)
- `Tilt Calibration`
- `HawkuFilters` (весь набор)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (весь набор)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

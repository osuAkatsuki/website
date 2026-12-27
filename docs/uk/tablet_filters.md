---
title: "Фільтри для планшета"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Це список фільтрів для OpenTabletDriver, де вказано, чи можна використовувати їх у наших режимах **Relax**.

- Фільтри з будь-яких інших джерел заборонені, якщо їх для тебе не перевірив персонал Akatsuki. Попросити про це можна, створивши тікет у підтримку на нашому [Discord](/discord).
- Персонал Akatsuki може змінювати ці рішення в міру подальшого тестування.

## Заборонені

Використання будь-якого з цих фільтрів, у будь-який спосіб, є підставою для обмеження акаунта.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (увесь набір)
- `Windows Ink`
- `Saturn` (Position Interpolation і Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Дозволені з винятками

Ці фільтри можна використовувати в певних межах.

### `Temporal Resampler`

- Будь-яке значення `Prediction Ratio` понад 0 заборонене.
- Будь-яке значення `Frame Time Shift` понад 0 заборонене.
- Будь-яке значення `Reverse EMA` нижче 0.6 заборонене.
- Використання `Reverse EMA` разом із налаштуваннями EMA будь-якого іншого фільтра заборонене.

### `Reconstructor`

- Будь-яке значення `EMA Weight` нижче 0.6 заборонене.
- Використання `Reconstructor` разом із налаштуваннями EMA будь-якого іншого фільтра заборонене.

### `jaaakb's ScuffedInter/Extrapolator`

- Будь-яке значення `Interpolation` нижче 1 заборонене.

### `Devochub Antichatter`

- Будь-яке використання `Prediction` заборонене.

### `Saturn` (без інтерполяції)

- Будь-яке значення `Reverse EMA` нижче 0.6 заборонене.
- Використання `Reverse EMA` разом із налаштуваннями EMA будь-якого іншого фільтра заборонене.
- Будь-яке значення `Stock EMA weight` нижче 1 заборонене.

## На твій власний ризик

Ці фільтри ми досі тестуємо й обговорюємо більше за всі інші.

- `MouseUtils`
- `ScriptRunner`

## Дозволені

Ми не знайшли в цих фільтрах проблем, але багато їхніх комбінацій ще не перевірені.

- `Kuuube's CHATTER EXTERMINATOR` (увесь набір)
- `AbstractQbit's Radial Follow Smoothing` (увесь набір)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (увесь набір)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (увесь набір)
- `Tilt Calibration`
- `HawkuFilters` (увесь набір)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (увесь набір)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

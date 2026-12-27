---
title: "Filtros de Mesa Digitalizadora"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Esta é uma lista dos filtros do OpenTabletDriver, indicando se você pode usá-los nos nossos modos de jogo **Relax**.

- Filtros de qualquer outra fonte não são permitidos, a menos que a staff do Akatsuki os tenha verificado para você. Você pode pedir isso abrindo um ticket de suporte no nosso [Discord](/discord).
- A staff do Akatsuki pode mudar essas decisões conforme testarmos mais.

## Proibidos

Usar qualquer um destes, de qualquer forma, é motivo para restrição.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (pacote inteiro)
- `Windows Ink`
- `Saturn` (Position Interpolation e Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Permitidos com exceções

Você pode usar estes dentro de certos limites.

### `Temporal Resampler`

- Qualquer valor de `Prediction Ratio` acima de 0 é proibido.
- Qualquer valor de `Frame Time Shift` acima de 0 é proibido.
- Qualquer valor de `Reverse EMA` abaixo de 0.6 é proibido.
- Usar `Reverse EMA` junto com as configurações de EMA de qualquer outro filtro é proibido.

### `Reconstructor`

- Qualquer valor de `EMA Weight` abaixo de 0.6 é proibido.
- Usar `Reconstructor` junto com as configurações de EMA de qualquer outro filtro é proibido.

### `jaaakb's ScuffedInter/Extrapolator`

- Qualquer valor de `Interpolation` abaixo de 1 é proibido.

### `Devochub Antichatter`

- Qualquer uso de `Prediction` é proibido.

### `Saturn` (sem interpolação)

- Qualquer valor de `Reverse EMA` abaixo de 0.6 é proibido.
- Usar `Reverse EMA` junto com as configurações de EMA de qualquer outro filtro é proibido.
- Qualquer valor de `Stock EMA weight` abaixo de 1 é proibido.

## Use por sua conta e risco

Ainda estamos testando e discutindo estes, mais do que quaisquer outros.

- `MouseUtils`
- `ScriptRunner`

## Permitidos

Consideramos estes aceitáveis, mas muitas combinações entre eles ainda não foram testadas.

- `Kuuube's CHATTER EXTERMINATOR` (pacote inteiro)
- `AbstractQbit's Radial Follow Smoothing` (pacote inteiro)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (pacote inteiro)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (pacote inteiro)
- `Tilt Calibration`
- `HawkuFilters` (pacote inteiro)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (pacote inteiro)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

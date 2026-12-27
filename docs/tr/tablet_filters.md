---
title: "Tablet Filtreleri"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Bu sayfada OpenTabletDriver filtrelerini ve bunları **Relax** oyun modlarımızda kullanıp kullanamayacağını bulabilirsin.

- Başka bir yerden gelen filtreler, Akatsuki ekibi senin için kontrol etmediği sürece yasaktır. Bunun için [Discord](/discord) sunucumuzda bir destek talebi açabilirsin.
- Akatsuki ekibi, daha fazla test yaptıkça bu kararları değiştirebilir.

## Yasaklı

Bunlardan herhangi birini, herhangi bir şekilde kullanmak kısıtlanma sebebidir.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (tüm paket)
- `Windows Ink`
- `Saturn` (Position Interpolation ve Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Sınırlı olarak izin verilenler

Bunları belirli sınırlar içinde kullanabilirsin.

### `Temporal Resampler`

- `Prediction Ratio` için 0'ın üzerindeki her değer yasaktır.
- `Frame Time Shift` için 0'ın üzerindeki her değer yasaktır.
- `Reverse EMA` için 0,6'nın altındaki her değer yasaktır.
- `Reverse EMA`'yı başka herhangi bir filtrenin EMA ayarlarıyla birlikte kullanmak yasaktır.

### `Reconstructor`

- `EMA Weight` için 0,6'nın altındaki her değer yasaktır.
- `Reconstructor`'ı başka herhangi bir filtrenin EMA ayarlarıyla birlikte kullanmak yasaktır.

### `jaaakb's ScuffedInter/Extrapolator`

- `Interpolation` için 1'in altındaki her değer yasaktır.

### `Devochub Antichatter`

- `Prediction` özelliğini herhangi bir şekilde kullanmak yasaktır.

### `Saturn` (interpolasyon olmadan)

- `Reverse EMA` için 0,6'nın altındaki her değer yasaktır.
- `Reverse EMA`'yı başka herhangi bir filtrenin EMA ayarlarıyla birlikte kullanmak yasaktır.
- `Stock EMA weight` için 1'in altındaki her değer yasaktır.

## Riski sana ait

Bunları test etmeye ve tartışmaya, diğerlerinin hepsinden daha fazla devam ediyoruz.

- `MouseUtils`
- `ScriptRunner`

## İzin verilenler

Bunlarda bir sorun bulmadık, ancak birbirleriyle olan birçok kombinasyonları henüz test edilmedi.

- `Kuuube's CHATTER EXTERMINATOR` (tüm paket)
- `AbstractQbit's Radial Follow Smoothing` (tüm paket)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (tüm paket)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (tüm paket)
- `Tilt Calibration`
- `HawkuFilters` (tüm paket)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (tüm paket)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

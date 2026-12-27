---
title: "Penapis Tablet"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Ini senarai penapis untuk OpenTabletDriver, dan sama ada kau boleh gunakannya dalam mod permainan **Relax** kami.

- Penapis dari tempat lain tak dibenarkan, kecuali kakitangan Akatsuki dah semak penapis itu untuk kau. Kau boleh minta semakan ini melalui tiket sokongan di [Discord](/discord) kami.
- Kakitangan Akatsuki boleh ubah keputusan ini apabila kami buat lebih banyak ujian.

## Diharamkan

Menggunakan mana-mana penapis ini, dengan apa jua cara, boleh menyebabkan akaun kau dikenakan sekatan.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (keseluruhan set)
- `Windows Ink`
- `Saturn` (Position Interpolation dan Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Dibenarkan dengan pengecualian

Kau boleh guna penapis ini dalam had tertentu.

### `Temporal Resampler`

- Sebarang nilai `Prediction Ratio` melebihi 0 diharamkan.
- Sebarang nilai `Frame Time Shift` melebihi 0 diharamkan.
- Sebarang nilai `Reverse EMA` kurang daripada 0.6 diharamkan.
- Menggunakan `Reverse EMA` bersama tetapan EMA penapis lain diharamkan.

### `Reconstructor`

- Sebarang nilai `EMA Weight` kurang daripada 0.6 diharamkan.
- Menggunakan `Reconstructor` bersama tetapan EMA penapis lain diharamkan.

### `jaaakb's ScuffedInter/Extrapolator`

- Sebarang nilai `Interpolation` kurang daripada 1 diharamkan.

### `Devochub Antichatter`

- Sebarang penggunaan `Prediction` diharamkan.

### `Saturn` (tanpa interpolasi)

- Sebarang nilai `Reverse EMA` kurang daripada 0.6 diharamkan.
- Menggunakan `Reverse EMA` bersama tetapan EMA penapis lain diharamkan.
- Sebarang nilai `Stock EMA weight` kurang daripada 1 diharamkan.

## Guna atas risiko sendiri

Kami masih menguji dan membincangkan penapis ini, lebih daripada penapis lain.

- `MouseUtils`
- `ScriptRunner`

## Dibenarkan

Kami dapati penapis ini tak bermasalah, tetapi banyak gabungannya belum diuji lagi.

- `Kuuube's CHATTER EXTERMINATOR` (keseluruhan set)
- `AbstractQbit's Radial Follow Smoothing` (keseluruhan set)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (keseluruhan set)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (keseluruhan set)
- `Tilt Calibration`
- `HawkuFilters` (keseluruhan set)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (keseluruhan set)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

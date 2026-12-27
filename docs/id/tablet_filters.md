---
title: "Filter Tablet"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Ini adalah daftar filter untuk OpenTabletDriver, beserta keterangan apakah kamu boleh memakainya di mode permainan **Relax** kami.

- Filter dari sumber lain tidak diizinkan, kecuali staf Akatsuki sudah memeriksanya untukmu. Kamu bisa memintanya lewat tiket dukungan di [Discord](/discord) kami.
- Staf Akatsuki bisa mengubah keputusan ini seiring kami melakukan lebih banyak pengujian.

## Dilarang

Memakai salah satu filter ini, dengan cara apa pun, bisa membuat akunmu dibatasi.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (seluruh paket)
- `Windows Ink`
- `Saturn` (Position Interpolation dan Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Diizinkan dengan pengecualian

Kamu boleh memakai filter ini dalam batas tertentu.

### `Temporal Resampler`

- Nilai `Prediction Ratio` di atas 0 dilarang.
- Nilai `Frame Time Shift` di atas 0 dilarang.
- Nilai `Reverse EMA` di bawah 0.6 dilarang.
- Memakai `Reverse EMA` bersamaan dengan pengaturan EMA dari filter lain dilarang.

### `Reconstructor`

- Nilai `EMA Weight` di bawah 0.6 dilarang.
- Memakai `Reconstructor` bersamaan dengan pengaturan EMA dari filter lain dilarang.

### `jaaakb's ScuffedInter/Extrapolator`

- Nilai `Interpolation` di bawah 1 dilarang.

### `Devochub Antichatter`

- Penggunaan `Prediction` dalam bentuk apa pun dilarang.

### `Saturn` (tanpa interpolasi)

- Nilai `Reverse EMA` di bawah 0.6 dilarang.
- Memakai `Reverse EMA` bersamaan dengan pengaturan EMA dari filter lain dilarang.
- Nilai `Stock EMA weight` di bawah 1 dilarang.

## Risiko ditanggung sendiri

Filter ini masih kami uji dan diskusikan, lebih dari filter lainnya.

- `MouseUtils`
- `ScriptRunner`

## Diizinkan

Menurut kami filter ini aman, tetapi banyak kombinasinya yang belum diuji.

- `Kuuube's CHATTER EXTERMINATOR` (seluruh paket)
- `AbstractQbit's Radial Follow Smoothing` (seluruh paket)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (seluruh paket)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (seluruh paket)
- `Tilt Calibration`
- `HawkuFilters` (seluruh paket)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (seluruh paket)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

---
title: "ฟิลเตอร์แท็บเล็ต"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

นี่คือรายชื่อฟิลเตอร์ของ OpenTabletDriver พร้อมบอกว่าใช้ในโหมด **Relax** ของเราได้หรือไม่

- ฟิลเตอร์จากแหล่งอื่นใช้ไม่ได้ เว้นแต่ทีมงาน Akatsuki ได้ตรวจสอบให้แล้ว ขอให้ตรวจสอบได้โดยเปิด support ticket ใน [Discord](/discord) ของเรา
- ทีมงาน Akatsuki อาจเปลี่ยนการตัดสินเหล่านี้ได้เมื่อทดสอบเพิ่มเติม

## ห้ามใช้

การใช้ฟิลเตอร์ใดก็ตามในรายการนี้ ไม่ว่าจะใช้แบบไหน ถือเป็นเหตุให้บัญชีถูกจำกัดสิทธิ์ (restrict)

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (ทั้งชุด)
- `Windows Ink`
- `Saturn` (Position Interpolation และ Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## ใช้ได้แบบมีข้อยกเว้น

ฟิลเตอร์เหล่านี้ใช้ได้ภายในขอบเขตที่กำหนด

### `Temporal Resampler`

- ห้ามตั้ง `Prediction Ratio` เป็นค่าใดก็ตามที่มากกว่า 0
- ห้ามตั้ง `Frame Time Shift` เป็นค่าใดก็ตามที่มากกว่า 0
- ห้ามตั้ง `Reverse EMA` เป็นค่าใดก็ตามที่น้อยกว่า 0.6
- ห้ามใช้ `Reverse EMA` ร่วมกับการตั้งค่า EMA ของฟิลเตอร์อื่นใด

### `Reconstructor`

- ห้ามตั้ง `EMA Weight` เป็นค่าใดก็ตามที่น้อยกว่า 0.6
- ห้ามใช้ `Reconstructor` ร่วมกับการตั้งค่า EMA ของฟิลเตอร์อื่นใด

### `jaaakb's ScuffedInter/Extrapolator`

- ห้ามตั้ง `Interpolation` เป็นค่าใดก็ตามที่น้อยกว่า 1

### `Devochub Antichatter`

- ห้ามใช้ `Prediction` ในทุกกรณี

### `Saturn` (แบบไม่ใช้ interpolation)

- ห้ามตั้ง `Reverse EMA` เป็นค่าใดก็ตามที่น้อยกว่า 0.6
- ห้ามใช้ `Reverse EMA` ร่วมกับการตั้งค่า EMA ของฟิลเตอร์อื่นใด
- ห้ามตั้ง `Stock EMA weight` เป็นค่าใดก็ตามที่น้อยกว่า 1

## ใช้โดยยอมรับความเสี่ยงเอง

ฟิลเตอร์เหล่านี้เรายังทดสอบและพิจารณากันอยู่ มากกว่าฟิลเตอร์อื่นทั้งหมด

- `MouseUtils`
- `ScriptRunner`

## ใช้ได้

เราพบว่าฟิลเตอร์เหล่านี้ไม่มีปัญหา แต่ยังมีการใช้ร่วมกันอีกหลายแบบที่ยังไม่ได้ทดสอบ

- `Kuuube's CHATTER EXTERMINATOR` (ทั้งชุด)
- `AbstractQbit's Radial Follow Smoothing` (ทั้งชุด)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (ทั้งชุด)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (ทั้งชุด)
- `Tilt Calibration`
- `HawkuFilters` (ทั้งชุด)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (ทั้งชุด)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

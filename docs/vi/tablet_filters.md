---
title: "Bộ lọc cho bảng vẽ"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Đây là danh sách các bộ lọc (filter) cho OpenTabletDriver, kèm theo việc bạn có được dùng chúng trong các chế độ chơi **Relax** của chúng mình hay không.

- Không được dùng bộ lọc từ bất kỳ nguồn nào khác, trừ khi đội ngũ Akatsuki đã kiểm tra chúng cho bạn. Bạn có thể yêu cầu kiểm tra bằng cách mở ticket hỗ trợ trên [Discord](/discord) của chúng mình.
- Đội ngũ Akatsuki có thể thay đổi các quyết định này khi thử nghiệm thêm.

## Bị cấm

Sử dụng bất kỳ bộ lọc nào dưới đây, dưới bất kỳ hình thức nào, đều là lý do để tài khoản bị hạn chế.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (toàn bộ gói)
- `Windows Ink`
- `Saturn` (Position Interpolation và Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Được phép có điều kiện

Bạn có thể dùng những bộ lọc này trong một số giới hạn nhất định.

### `Temporal Resampler`

- Mọi giá trị `Prediction Ratio` lớn hơn 0 đều bị cấm.
- Mọi giá trị `Frame Time Shift` lớn hơn 0 đều bị cấm.
- Mọi giá trị `Reverse EMA` nhỏ hơn 0.6 đều bị cấm.
- Dùng `Reverse EMA` cùng với cài đặt EMA của bất kỳ bộ lọc nào khác đều bị cấm.

### `Reconstructor`

- Mọi giá trị `EMA Weight` nhỏ hơn 0.6 đều bị cấm.
- Dùng `Reconstructor` cùng với cài đặt EMA của bất kỳ bộ lọc nào khác đều bị cấm.

### `jaaakb's ScuffedInter/Extrapolator`

- Mọi giá trị `Interpolation` nhỏ hơn 1 đều bị cấm.

### `Devochub Antichatter`

- Mọi hình thức sử dụng `Prediction` đều bị cấm.

### `Saturn` (không có interpolation)

- Mọi giá trị `Reverse EMA` nhỏ hơn 0.6 đều bị cấm.
- Dùng `Reverse EMA` cùng với cài đặt EMA của bất kỳ bộ lọc nào khác đều bị cấm.
- Mọi giá trị `Stock EMA weight` nhỏ hơn 1 đều bị cấm.

## Tự chịu rủi ro khi sử dụng

Đây là những bộ lọc mà chúng mình vẫn đang thử nghiệm và thảo luận nhiều hơn cả.

- `MouseUtils`
- `ScriptRunner`

## Được phép

Chúng mình thấy những bộ lọc này không có vấn đề gì, nhưng vẫn còn nhiều cách kết hợp giữa chúng chưa được thử nghiệm.

- `Kuuube's CHATTER EXTERMINATOR` (toàn bộ gói)
- `AbstractQbit's Radial Follow Smoothing` (toàn bộ gói)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (toàn bộ gói)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (toàn bộ gói)
- `Tilt Calibration`
- `HawkuFilters` (toàn bộ gói)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (toàn bộ gói)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

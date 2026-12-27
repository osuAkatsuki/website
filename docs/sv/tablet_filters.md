---
title: "Ritplattefilter"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Här är en lista över filter till OpenTabletDriver och om du får använda dem i våra **Relax**-spellägen.

- Filter från andra källor är inte tillåtna, om inte Akatsukis personal har granskat dem åt dig. Det kan du be om genom att öppna ett supportärende på vår [Discord](/discord).
- Akatsukis personal kan ändra de här besluten när vi testar mer.

## Förbjudna

Om du använder något av de här filtren, på något sätt, är det skäl för begränsning av ditt konto.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (hela paketet)
- `Windows Ink`
- `Saturn` (Position Interpolation och Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Tillåtna med undantag

Du får använda de här inom vissa gränser.

### `Temporal Resampler`

- Alla värden för `Prediction Ratio` över 0 är förbjudna.
- Alla värden för `Frame Time Shift` över 0 är förbjudna.
- Alla värden för `Reverse EMA` under 0.6 är förbjudna.
- Det är förbjudet att använda `Reverse EMA` tillsammans med EMA-inställningar i något annat filter.

### `Reconstructor`

- Alla värden för `EMA Weight` under 0.6 är förbjudna.
- Det är förbjudet att använda `Reconstructor` tillsammans med EMA-inställningar i något annat filter.

### `jaaakb's ScuffedInter/Extrapolator`

- Alla värden för `Interpolation` under 1 är förbjudna.

### `Devochub Antichatter`

- All användning av `Prediction` är förbjuden.

### `Saturn` (utan interpolering)

- Alla värden för `Reverse EMA` under 0.6 är förbjudna.
- Det är förbjudet att använda `Reverse EMA` tillsammans med EMA-inställningar i något annat filter.
- Alla värden för `Stock EMA weight` under 1 är förbjudna.

## Använd på egen risk

Vi testar och diskuterar fortfarande de här, mer än några andra.

- `MouseUtils`
- `ScriptRunner`

## Tillåtna

Vi har kommit fram till att de här är okej, men många kombinationer av dem har inte testats än.

- `Kuuube's CHATTER EXTERMINATOR` (hela paketet)
- `AbstractQbit's Radial Follow Smoothing` (hela paketet)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (hela paketet)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (hela paketet)
- `Tilt Calibration`
- `HawkuFilters` (hela paketet)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (hela paketet)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

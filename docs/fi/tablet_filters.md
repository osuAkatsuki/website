---
title: "Piirtopöydän suodattimet"
reference_version: 266dca9f4abc2d8063ae4d284d2c95b1
---

Tämä on luettelo OpenTabletDriverin suodattimista ja siitä, saako niitä käyttää **Relax**-pelitiloissamme.

- Muualta peräisin olevat suodattimet eivät ole sallittuja, ellei Akatsukin henkilökunta ole tarkistanut niitä sinulle. Voit pyytää tarkistusta tukipyynnöllä [Discordissamme](/discord).
- Akatsukin henkilökunta voi muuttaa näitä päätöksiä testauksen edetessä.

## Kielletyt

Minkä tahansa näistä käyttäminen millä tahansa tavalla on peruste tilin rajoittamiselle.

- `Chatter Generator`
- `sin(cursor)`
- `SpringInterpolator`
- `MeL` (koko paketti)
- `Windows Ink`
- `Saturn` (Position Interpolation ja Velocity Interpolation)
- `Stroke Snapping`
- `BezierInterpolator`

## Sallitut poikkeuksin

Näitä saa käyttää tietyissä rajoissa.

### `Temporal Resampler`

- Mikä tahansa 0:aa suurempi `Prediction Ratio` -arvo on kielletty.
- Mikä tahansa 0:aa suurempi `Frame Time Shift` -arvo on kielletty.
- Mikä tahansa 0,6:ta pienempi `Reverse EMA` -arvo on kielletty.
- `Reverse EMA` -asetuksen käyttäminen yhdessä minkä tahansa muun suodattimen EMA-asetusten kanssa on kielletty.

### `Reconstructor`

- Mikä tahansa 0,6:ta pienempi `EMA Weight` -arvo on kielletty.
- `Reconstructor`-suodattimen käyttäminen yhdessä minkä tahansa muun suodattimen EMA-asetusten kanssa on kielletty.

### `jaaakb's ScuffedInter/Extrapolator`

- Mikä tahansa 1:tä pienempi `Interpolation`-arvo on kielletty.

### `Devochub Antichatter`

- Kaikenlainen `Prediction`-asetuksen käyttö on kielletty.

### `Saturn` (ilman interpolointia)

- Mikä tahansa 0,6:ta pienempi `Reverse EMA` -arvo on kielletty.
- `Reverse EMA` -asetuksen käyttäminen yhdessä minkä tahansa muun suodattimen EMA-asetusten kanssa on kielletty.
- Mikä tahansa 1:tä pienempi `Stock EMA weight` -arvo on kielletty.

## Käyttö omalla vastuulla

Näitä testaamme ja käsittelemme vielä enemmän kuin mitään muita.

- `MouseUtils`
- `ScriptRunner`

## Sallitut

Totesimme nämä hyväksyttäviksi, mutta monia niiden yhdistelmiä ei ole vielä testattu.

- `Kuuube's CHATTER EXTERMINATOR` (koko paketti)
- `AbstractQbit's Radial Follow Smoothing` (koko paketti)
- `Wireless Kit Addon`
- `Touch Gestures Installer`
- `Tablet Debounce`
- `Scroll Bindings`
- `nzbasic's Hand Speed Viewer`
- `Monitor Toggle`
- `MabletMapping`
- `LED Sandbox`
- `Hover Distance Limiter`
- `Flip Axes` (koko paketti)
- `BetterCalibrator`
- `OpenKneeboard OTD-IPC`
- `Precision Control`
- `PSSA`
- `Relative Mode Area`
- `Tablet Calibration` (koko paketti)
- `Tilt Calibration`
- `HawkuFilters` (koko paketti)
- `Tablet Area Randomizer`
- `TouchEmu`
- `Circular Area` (koko paketti)
- `SlimyScylla`
- `Cycle Keybind`
- `DragThreshold`
- `Additional Keys`
- `DualActionBinds`
- `Enhanced Output modes`
- `Erase button`
- `Ux remote`
- `VMultiMode`

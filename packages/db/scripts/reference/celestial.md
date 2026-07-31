# Celestial navigation reference facts (celestial_navigation)

## Intercept method (Marcq St-Hilaire)
Compute the calculated altitude (**Hc**) of a body from an assumed position using sight reduction tables/the nautical almanac, and compare it to the sextant-observed altitude (**Ho**, after corrections). The difference — the **intercept** — is plotted in nautical miles toward the body (if Ho > Hc) or away from it (if Ho < Hc) along its azimuth, giving a line of position (LOP).

## Sextant altitude corrections (applied to sextant reading to get true altitude)
- **Dip**: always **subtracted**; corrects for the observer's height of eye above sea level depressing the visible horizon. Approximation: dip (arcminutes) ≈ 1.76 × √(height in metres).
- **Refraction**: atmospheric bending near the horizon, always makes bodies appear higher than they are — corrected by subtraction, largest near the horizon.
- **Semi-diameter**: applied for sun/moon sights depending on whether the lower or upper limb was observed.
- **Parallax**: significant mainly for the moon (close to Earth), applied as an addition.

## Noon sight
A **noon sight** (meridian passage) gives latitude directly from the sun's maximum altitude at local apparent noon, without needing precise time — one of the simplest celestial fixes.

## Almanac & sight reduction
The **Nautical Almanac** provides the Greenwich Hour Angle (GHA) and declination of celestial bodies for any time; sight reduction tables (or calculation) combine this with an assumed position to compute Hc and the azimuth (Zn) for the intercept method.

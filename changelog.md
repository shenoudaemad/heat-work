# changelog

## v1.0.0 — 2026-12-18

First release.

- A working day in WBGT: solar position, clear-sky irradiance, a daily temperature curve and humidity from a fixed dew point.
- Wet bulb (Stull) and globe temperature (Hunter-Minyard) combined into WBGT, hour by hour from 6 am to 6 pm.
- Published continuous-work limits by metabolic class, with the work/rest cycle they imply and the safe hours that come out.
- Three cities, twelve months and three kinds of work, with the seasonal squeeze drawn month by month.
- `model.py` runs the same model from the command line; `verify.py` checks the psychrometrics, the ordering and the rest rule.

Republished the same day with corrected wording: the output is a modelled estimate, not a safety verdict. The page now carries a warning above the numbers, the labels say "modeled hours", and the README opens with the same warning. No numbers changed.

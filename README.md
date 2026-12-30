# Solar Sizing Calculator

A client-side solar sizing calculator built to `SPEC.md`, designed for off-grid and hybrid household setups (12V, 24V, and 48V banks, tubular lead-acid, AGM/Gel, and LiFePO4 chemistries, and common 330W/550W panel blocks). It separates pure calculation logic from DOM rendering, enforces series/parallel battery layout math, flags charge-deficit and hardware warnings, persists state in `localStorage`, and supports CSV/JSON workflows.

## Features

- **Editable appliance table:** Add, edit, and remove loads with `name`, `watts`, `hoursPerDay`, `qty`, and `surgeMultiplier` (default `1`).
- **System & hardware presets:** Configure bank voltage (`12V`, `24V`, `48V`), chemistry (`tubular_lead_acid` at 50% DoD, `agm_gel` at 50% DoD, `lifepo4` at 80% DoD), battery block specs (default `12V 220Ah`, `maxChargeCRate` default `0.2`), panel wattage (`330W`/`550W` presets or custom), autonomy days, peak sun hours, derating factor, inverter efficiency, and inverter idle draw.
- **Deterministic sizing outputs:** Daily load Wh, idle Wh, required DC Wh, harvest Wh, net surplus/deficit Wh, peak running W, peak surge W, required Ah, series/parallel battery layout (`seriesCount`, `parallelCount`, `totalBlocks`, `bankVoltageV`, `bankCapacityAh`, `nominalWh`, `usableWh`), PV array sizing (`requiredWp`, `panelCount`, `actualWp`), and estimated charge C-rate.
- **Structured warnings:** Emits `DAILY_ENERGY_DEFICIT`, `LOW_ABSORPTION_MARGIN`, `AUTONOMY_SHORTFALL`, `HIGH_PARALLEL_STRINGS`, `CHARGE_CURRENT_HIGH`, and `HIGH_INVERTER_IDLE` badges.
- **Persistence & export:** Saves state in `localStorage` and supports CSV export (plus JSON import/export if wired in `storage.js`).

## Repository Structure

```text
.
├── SPEC.md
├── package.json
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── calc.js
    ├── config.js
    ├── main.js
    ├── storage.js
    ├── validate.js
    ├── warnings.js
    └── ui/
        ├── form.js
        └── results.js
```

## Verification & Sanity Checks

- **Spec parity:** Confirm `js/calc.js` keeps `calculateSolarSizing(spec)` pure (no DOM reads/writes) and applies `Math.ceil` / `Math.max(1, ...)` guards on `seriesCount`, `parallelCount`, and `panelCount`, with `qty` included in `peakSurgeW`.
- **Example payload check:** Plug in a `24V` `tubular_lead_acid` bank (`12V 220Ah` blocks) and `550W` panels with router, LED, and laptop loads; verify `seriesCount = 2`, `parallelCount >= 1`, and no `NaN` values in rendered cards or CSV output.
- **Warning check:** Test an undersized `peakSunHours` or `panelCount` value to confirm `DAILY_ENERGY_DEFICIT` and `LOW_ABSORPTION_MARGIN` trigger as expected.

## Disclaimer

Sizing estimates are planning aids, not electrical engineering sign-off. Always verify inverter surge ratings, MPPT/PWM controller `Voc` limits (with temperature margin), cable gauge, fusing/breakers, and battery manufacturer charging limits before wiring hardware.


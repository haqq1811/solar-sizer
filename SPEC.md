# Solar Sizing Spec (Markdown + JSON Schema)

## 1. Calculation Formulas (Plain Text)

### Loads & Losses
- Appliance daily energy: `load_wh_i = watts_i * hours_per_day_i * qty_i`
- Total raw load energy: `load_wh_day = sum(load_wh_i)`
- Inverter idle energy (24/7 operation): `idle_wh_day = inverter_idle_w * 24`
- Total DC-equivalent energy needed from bank: `required_dc_wh_day = (load_wh_day + idle_wh_day) / inverter_efficiency`
- Peak running power: `peak_run_w = sum(watts_i * qty_i)`
- Peak surge power: `peak_surge_w = max_i(watts_i * surge_multiplier_i) + sum_other(watts_j * qty_j)`

### Battery Bank & Series/Parallel Math
- Target usable energy for autonomy days: `usable_wh_req = required_dc_wh_day * autonomy_days`
- Required nominal bank energy: `nominal_wh_req = usable_wh_req / dod`
- Required bank amp-hours at target voltage: `ah_req = nominal_wh_req / system_voltage_v`
- Series strings (monoblocks in series): `series_count = max(1, ceil(system_voltage_v / block_voltage_v))`
- Parallel strings (strings in parallel): `parallel_count = max(1, ceil(ah_req / block_capacity_ah))`
- Resulting bank specs:
  - `total_blocks = series_count * parallel_count`
  - `bank_voltage_v = series_count * block_voltage_v`
  - `bank_capacity_ah = parallel_count * block_capacity_ah`
  - `nominal_wh = bank_voltage_v * bank_capacity_ah`
  - `usable_wh = nominal_wh * dod`

### Solar Array & Charge Balance
- Required PV array wattage: `required_wp = required_dc_wh_day / (peak_sun_hours * derating_factor)`
- Panel count: `panel_count = ceil(required_wp / panel_watts)`
- Actual PV wattage: `actual_wp = panel_count * panel_watts`
- Estimated daily harvest: `harvest_wh_day = actual_wp * peak_sun_hours * derating_factor`
- Net daily energy surplus/deficit: `net_surplus_wh_day = harvest_wh_day - required_dc_wh_day`
- Estimated charge current: `charge_current_a = (actual_wp * derating_factor) / bank_voltage_v`
- Charge C-rate: `charge_c_rate = charge_current_a / bank_capacity_ah`

## 2. Warning Rules

| Severity | Condition | Code | Meaning |
| :--- | :--- | :--- | :--- |
| error | `harvest_wh_day < required_dc_wh_day` | `DAILY_ENERGY_DEFICIT` | Array cannot even cover daily loads + idle draw. |
| warn | `harvest_wh_day < required_dc_wh_day * 1.15` | `LOW_ABSORPTION_MARGIN` | Low surplus for absorption/equalization on lead-acid. |
| warn | `usable_wh < usable_wh_req` | `AUTONOMY_SHORTFALL` | Bank cannot hold full requested autonomy days. |
| warn | `parallel_count > 3` (lead-acid) or `> 4` (LiFePO4) | `HIGH_PARALLEL_STRINGS` | Imbalance risk; step up `system_voltage_v`. |
| warn | `charge_c_rate > max_charge_c_rate` | `CHARGE_CURRENT_HIGH` | Risk of overheating/gassing; raise Ah or lower PV. |
| info | `idle_wh_day > load_wh_day * 0.25` | `HIGH_INVERTER_IDLE` | Idle draw eats >25% of load energy; use DC-DC or duty-cycle. |

## 3. JSON Schema (Draft 2020-12)

```json
{
  "$schema": "[https://json-schema.org/draft/2020-12/schema](https://json-schema.org/draft/2020-12/schema)",
  "$id": "[https://example.invalid/schemas/solar-sizing-spec.json](https://example.invalid/schemas/solar-sizing-spec.json)",
  "title": "SolarSizingSpec",
  "type": "object",
  "additionalProperties": false,
  "required": ["system", "loads", "batteryBlock", "panelSpec"],
  "properties": {
    "system": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "voltageV",
        "chemistry",
        "dod",
        "autonomyDays",
        "peakSunHours",
        "deratingFactor",
        "inverterEfficiency",
        "inverterIdleW"
      ],
      "properties": {
        "voltageV": { "type": "integer", "enum": [12, 24, 48] },
        "chemistry": {
          "type": "string",
          "enum": ["tubular_lead_acid", "agm_gel", "lifepo4"]
        },
        "dod": { "type": "number", "exclusiveMinimum": 0, "maximum": 1 },
        "autonomyDays": { "type": "number", "minimum": 0.25, "maximum": 14 },
        "peakSunHours": { "type": "number", "minimum": 1, "maximum": 10 },
        "deratingFactor": { "type": "number", "exclusiveMinimum": 0, "maximum": 1 },
        "inverterEfficiency": { "type": "number", "exclusiveMinimum": 0, "maximum": 1 },
        "inverterIdleW": { "type": "number", "minimum": 0, "maximum": 1000 }
      }
    },
    "loads": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["name", "watts", "hoursPerDay", "qty"],
        "properties": {
          "name": { "type": "string", "minLength": 1, "maxLength": 80 },
          "watts": { "type": "number", "minimum": 0, "maximum": 50000 },
          "hoursPerDay": { "type": "number", "minimum": 0, "maximum": 24 },
          "qty": { "type": "integer", "minimum": 1, "maximum": 500 },
          "surgeMultiplier": { "type": "number", "minimum": 1, "maximum": 10, "default": 1 }
        }
      }
    },
    "batteryBlock": {
      "type": "object",
      "additionalProperties": false,
      "required": ["voltageV", "capacityAh", "maxChargeCRate"],
      "properties": {
        "voltageV": { "type": "number", "exclusiveMinimum": 0 },
        "capacityAh": { "type": "number", "exclusiveMinimum": 0 },
        "maxChargeCRate": { "type": "number", "exclusiveMinimum": 0, "maximum": 2 }
      }
    },
    "panelSpec": {
      "type": "object",
      "additionalProperties": false,
      "required": ["watts"],
      "properties": {
        "watts": { "type": "number", "exclusiveMinimum": 0 },
        "vocV": { "type": "number", "minimum": 0 }
      }
    },
    "output": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "energy": {
          "type": "object",
          "properties": {
            "loadWhDay": { "type": "number" },
            "idleWhDay": { "type": "number" },
            "requiredDcWhDay": { "type": "number" },
            "harvestWhDay": { "type": "number" },
            "netSurplusWhDay": { "type": "number" },
            "peakRunW": { "type": "number" },
            "peakSurgeW": { "type": "number" }
          }
        },
        "batteryLayout": {
          "type": "object",
          "properties": {
            "seriesCount": { "type": "integer", "minimum": 1 },
            "parallelCount": { "type": "integer", "minimum": 1 },
            "totalBlocks": { "type": "integer", "minimum": 1 },
            "bankVoltageV": { "type": "number" },
            "bankCapacityAh": { "type": "number" },
            "nominalWh": { "type": "number" },
            "usableWh": { "type": "number" },
            "estimatedChargeCRate": { "type": "number" }
          }
        },
        "arrayLayout": {
          "type": "object",
          "properties": {
            "requiredWp": { "type": "number" },
            "panelCount": { "type": "integer", "minimum": 0 },
            "actualWp": { "type": "number" }
          }
        },
        "warnings": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["code", "severity", "message"],
            "properties": {
              "code": {
                "type": "string",
                "enum": [
                  "DAILY_ENERGY_DEFICIT",
                  "LOW_ABSORPTION_MARGIN",
                  "AUTONOMY_SHORTFALL",
                  "HIGH_PARALLEL_STRINGS",
                  "CHARGE_CURRENT_HIGH",
                  "HIGH_INVERTER_IDLE"
                ]
              },
              "severity": { "type": "string", "enum": ["info", "warn", "error"] },
              "message": { "type": "string" }
            }
          }
        }
      }
    }
  }
}
```

## 4. Example Payload

```json
{
  "system": {
    "voltageV": 24,
    "chemistry": "tubular_lead_acid",
    "dod": 0.5,
    "autonomyDays": 1.5,
    "peakSunHours": 4.5,
    "deratingFactor": 0.78,
    "inverterEfficiency": 0.88,
    "inverterIdleW": 25
  },
  "loads": [
    { "name": "Router", "watts": 12, "hoursPerDay": 24, "qty": 1, "surgeMultiplier": 1 },
    { "name": "LED Bulbs", "watts": 10, "hoursPerDay": 6, "qty": 4, "surgeMultiplier": 1 },
    { "name": "Laptop", "watts": 45, "hoursPerDay": 5, "qty": 1, "surgeMultiplier": 1.5 }
  ],
  "batteryBlock": { "voltageV": 12, "capacityAh": 220, "maxChargeCRate": 0.2 },
  "panelSpec": { "watts": 550, "vocV": 49.5 }
}
```

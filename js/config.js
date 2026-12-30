export const EXAMPLE={system:{voltageV:24,chemistry:"tubular_lead_acid",dod:.5,autonomyDays:1.5,peakSunHours:4.5,deratingFactor:.78,inverterEfficiency:.88,inverterIdleW:25},
loads:[{name:"Router",watts:12,hoursPerDay:24,qty:1,surgeMultiplier:1},{name:"LED Bulbs",watts:10,hoursPerDay:6,qty:4,surgeMultiplier:1},{name:"Laptop",watts:45,hoursPerDay:5,qty:1,surgeMultiplier:1.5}],
batteryBlock:{voltageV:12,capacityAh:220,maxChargeCRate:.2},panelSpec:{watts:550,vocV:49.5}};
export const OPTS={voltageV:[[12,"12"],[24,"24"],[48,"48"]],chemistry:[["tubular_lead_acid","Tubular lead-acid"],["agm_gel","AGM / gel"],["lifepo4","LiFePO4"]]};
// [key, label, min, max, minIsExclusive, integer, options]
export const SYS=[["voltageV","System voltage (V)",,,,,OPTS.voltageV],["chemistry","Chemistry",,,,,OPTS.chemistry],["dod","Depth of discharge (0–1)",0,1,1],["autonomyDays","Autonomy (days)",.25,14],["peakSunHours","Peak sun hours",1,10],["deratingFactor","Derating factor (0–1)",0,1,1],["inverterEfficiency","Inverter efficiency (0–1)",0,1,1],["inverterIdleW","Inverter idle (W)",0,1000]];
export const BAT=[["voltageV","Block voltage (V)",0,Infinity,1],["capacityAh","Block capacity (Ah)",0,Infinity,1],["maxChargeCRate","Max charge C-rate",0,2,1]];
export const PAN=[["watts","Panel size (W)",0,Infinity,1],["vocV","Panel Voc (V, optional)",0,Infinity]];
export const LOAD=[["name","Name"],["watts","Watts",0,50000],["hoursPerDay","Hours/day",0,24],["qty","Qty",1,500,0,1],["surgeMultiplier","Surge ×",1,10]];

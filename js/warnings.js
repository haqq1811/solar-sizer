// Add a warning by adding one entry here.
const rule=(severity,code,message,when)=>({severity,code,message,when});
export const RULES=[
  rule("error","DAILY_ENERGY_DEFICIT","The array can’t cover daily loads plus idle draw.",v=>v.harvestWhDay<v.requiredDcWhDay-1e-6),
  rule("warn","LOW_ABSORPTION_MARGIN","Low surplus for absorption and equalization on lead-acid.",v=>v.harvestWhDay<v.requiredDcWhDay*1.15),
  rule("warn","AUTONOMY_SHORTFALL","The bank can’t hold the requested autonomy days.",v=>v.usableWh<v.usableReq-1e-6),
  rule("warn","HIGH_PARALLEL_STRINGS","Strings may imbalance. Use a higher system voltage.",v=>v.parallelCount>(v.s.chemistry==="lifepo4"?4:3)),
  rule("warn","CHARGE_CURRENT_HIGH","Heating or gassing risk. Add Ah or reduce PV.",v=>v.c>v.b.maxChargeCRate),
  rule("info","HIGH_INVERTER_IDLE","Inverter idle draw exceeds 25% of load energy. Try DC-DC or duty-cycling.",v=>v.idleWhDay>v.loadWhDay*.25)
];
export const getWarnings=v=>RULES.filter(r=>r.when(v)).map(({code,severity,message})=>({code,severity,message}));

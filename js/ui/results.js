import {calculate} from "../calc.js";
const n=(x,d=0)=>x.toLocaleString("en",{maximumFractionDigits:d});
export function showResults(el,state,errors){
  if(errors.length){el.innerHTML="<h2>Fix these to see results</h2>"+errors.map(x=>`<p class="msg error">${x}</p>`).join("");return}
  const {amps,output:o}=calculate(state),{energy:e,batteryLayout:b,arrayLayout:a,warnings}=o;
  const max=Math.max(e.harvestWhDay,e.requiredDcWhDay)||1;
  const bar=(t,v,c)=>`<div class="bar"><span>${t}</span><span><i style="--c:var(${c});width:${v/max*100}%"></i></span><b>${n(v)} Wh</b></div>`;
  const rows=[["Battery wiring",`${b.seriesCount}S × ${b.parallelCount}P`],["Bank",`${n(b.bankVoltageV,1)} V, ${n(b.bankCapacityAh)} Ah`],["Nominal / usable",`${n(b.nominalWh)} / ${n(b.usableWh)} Wh`],["PV needed / fitted",`${n(a.requiredWp)} / ${n(a.actualWp)} Wp`],["Daily surplus",`${n(e.netSurplusWhDay)} Wh`],["Load / inverter idle",`${n(e.loadWhDay)} / ${n(e.idleWhDay)} Wh`],["Running / surge peak",`${n(e.peakRunW)} / ${n(e.peakSurgeW)} W`],["Charge current",`${n(amps,1)} A (${n(b.estimatedChargeCRate,3)} C)`]];
  el.innerHTML=`<p class="big">${a.panelCount} ${a.panelCount===1?"panel":"panels"} and ${b.totalBlocks} ${b.totalBlocks===1?"battery":"batteries"}</p>`+bar("Sun gives",e.harvestWhDay,"--sun")+bar("You need",e.requiredDcWhDay,"--cell")+
  warnings.map(w=>`<div class="msg ${w.severity}">${w.message}<br><small>${w.code}</small></div>`).join("")+`<dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("")}</dl>`;
}

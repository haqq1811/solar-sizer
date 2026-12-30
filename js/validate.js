import {SYS,BAT,PAN,LOAD} from "./config.js";
export function clean(d){
  const pick=(o,f)=>Object.fromEntries(f.filter(([k])=>o[k]!==undefined).map(([k])=>[k,o[k]]));
  return {system:pick(d.system,SYS),loads:d.loads.map(l=>({surgeMultiplier:1,...pick(l,LOAD)})),batteryBlock:pick(d.batteryBlock,BAT),panelSpec:pick(d.panelSpec,PAN)};
}
export function validate(d){
  const e=[];
  const check=(o,fields,where)=>fields.forEach(([k,label,min,max,ex,int,opts])=>{
    const v=o[k],at=where+label;
    if(opts){if(!opts.some(x=>x[0]===v))e.push(at+": pick a listed value");return}
    if(k==="name"){if(typeof v!=="string"||!v||v.length>80)e.push(at+": enter 1–80 characters");return}
    if(k==="vocV"&&v===undefined)return;
    if(!Number.isFinite(v)||v<min||(ex&&v===min)||v>max||(int&&!Number.isInteger(v)))
      e.push(`${at}: must be ${int?"a whole number ":""}${ex?"above":"at least"} ${min}${max<Infinity?" and at most "+max:""}`);
  });
  check(d.system,SYS,"");check(d.batteryBlock,BAT,"");check(d.panelSpec,PAN,"");
  if(!d.loads.length)e.push("Add at least one appliance");
  d.loads.forEach((l,i)=>check(l,LOAD,`Appliance ${i+1}, `));
  return e;
}

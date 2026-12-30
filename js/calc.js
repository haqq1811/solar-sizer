import {getWarnings} from "./warnings.js";
export function calculate({system:s,loads,batteryBlock:b,panelSpec:p}){
  const sum=f=>loads.reduce((a,l)=>a+f(l),0),up=x=>Math.ceil(x-1e-9);
  const loadWhDay=sum(l=>l.watts*l.hoursPerDay*l.qty),idleWhDay=s.inverterIdleW*24;
  const requiredDcWhDay=(loadWhDay+idleWhDay)/s.inverterEfficiency;
  const peakRunW=sum(l=>l.watts*l.qty);
  const top=loads.reduce((a,l)=>l.watts*l.surgeMultiplier>a.watts*a.surgeMultiplier?l:a);
  const peakSurgeW=top.watts*top.surgeMultiplier+peakRunW-top.watts;
  const usableReq=requiredDcWhDay*s.autonomyDays;
  const ahReq=usableReq/s.dod/s.voltageV;
  const seriesCount=Math.max(1,up(s.voltageV/b.voltageV)),parallelCount=Math.max(1,up(ahReq/b.capacityAh));
  const bankVoltageV=seriesCount*b.voltageV,bankCapacityAh=parallelCount*b.capacityAh;
  const nominalWh=bankVoltageV*bankCapacityAh,usableWh=nominalWh*s.dod;
  const requiredWp=requiredDcWhDay/(s.peakSunHours*s.deratingFactor);
  const panelCount=up(requiredWp/p.watts),actualWp=panelCount*p.watts;
  const harvestWhDay=actualWp*s.peakSunHours*s.deratingFactor;
  const amps=actualWp*s.deratingFactor/bankVoltageV,c=amps/bankCapacityAh;
  const warnings=getWarnings({s,b,loadWhDay,idleWhDay,requiredDcWhDay,harvestWhDay,usableWh,usableReq,parallelCount,c});
  return {amps,output:{
    energy:{loadWhDay,idleWhDay,requiredDcWhDay,harvestWhDay,netSurplusWhDay:harvestWhDay-requiredDcWhDay,peakRunW,peakSurgeW},
    batteryLayout:{seriesCount,parallelCount,totalBlocks:seriesCount*parallelCount,bankVoltageV,bankCapacityAh,nominalWh,usableWh,estimatedChargeCRate:c},
    arrayLayout:{requiredWp,panelCount,actualWp},warnings}};
}

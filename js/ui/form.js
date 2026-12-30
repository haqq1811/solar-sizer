import {SYS,BAT,PAN,LOAD} from "../config.js";
function field(obj,[k,label,,,,,opts],onChange,cls=""){
  const l=document.createElement("label");l.textContent=label;l.className=cls;
  const el=document.createElement(opts?"select":"input");
  if(opts)opts.forEach(([v,t])=>el.add(new Option(t,v)));
  else if(k!=="name"){el.type="number";el.step="any";el.inputMode="decimal"}
  el.value=obj[k]??"";
  el.oninput=()=>{
    if(k==="name"||k==="chemistry")obj[k]=el.value;
    else if(el.value===""&&k==="vocV")delete obj[k];
    else obj[k]=el.value===""?NaN:Number(el.value);
    onChange();
  };
  l.append(el);return l;
}
export function renderForm(state,onChange){
  const $=id=>document.getElementById(id),make=(obj,cls)=>def=>field(obj,def,onChange,cls);
  $("system").replaceChildren(...SYS.map(make(state.system)));
  $("parts").replaceChildren(...BAT.map(make(state.batteryBlock)),...PAN.map(make(state.panelSpec)));
  $("loads").replaceChildren(...state.loads.map((load,i)=>{
    const d=document.createElement("div");d.className="load";
    const x=document.createElement("button");x.textContent="Remove";
    x.onclick=()=>{state.loads.splice(i,1);renderForm(state,onChange);onChange()};
    d.append(make(load,"name")(LOAD[0]),x,...LOAD.slice(1).map(make(load)));return d;
  }));
}

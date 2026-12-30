import {EXAMPLE} from "./config.js";
import {clean,validate} from "./validate.js";
import {calculate} from "./calc.js";
import {load,save} from "./storage.js";
import {renderForm} from "./ui/form.js";
import {showResults} from "./ui/results.js";
const $=id=>document.getElementById(id);
let state=load();
function refresh(){save(state);showResults($("out"),state,validate(state))}
function redraw(){renderForm(state,refresh);refresh()}
const toJSON=()=>{
  if(validate(state).length){$("note").textContent="Fix the errors above, then export.";return false}
  $("json").value=JSON.stringify({...state,output:calculate(state).output},null,2);return true;
};
$("add").onclick=()=>{state.loads.push({name:"Appliance",watts:10,hoursPerDay:1,qty:1,surgeMultiplier:1});redraw()};
$("exp").onclick=()=>{if(toJSON())$("note").textContent="JSON shown."};
$("copy").onclick=async()=>{
  if(!toJSON())return;
  try{await navigator.clipboard.writeText($("json").value);$("note").textContent="Copied."}
  catch(_){$("json").select();$("note").textContent="Text selected. Copy it from the menu."}
};
$("imp").onclick=()=>{
  try{const d=clean(JSON.parse($("json").value)),e=validate(d);if(e.length){$("note").textContent="Not loaded. "+e[0];return}state=d;redraw();$("note").textContent="Loaded."}
  catch(_){$("note").textContent="Not loaded. Paste JSON with system, loads, batteryBlock and panelSpec."}
};
$("reset").onclick=()=>{state=structuredClone(EXAMPLE);redraw();$("note").textContent="Example restored."};
redraw();

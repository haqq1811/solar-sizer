import {EXAMPLE} from "./config.js";
import {clean} from "./validate.js";
const KEY="solar-sizing-v1";
export function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch(_){return structuredClone(EXAMPLE)}}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}}

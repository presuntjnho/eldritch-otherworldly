import {test} from "node:test";
import assert from "node:assert/strict";
import {CATALOG,localization,catalogCount} from "../scripts/catalog.mjs";
import {adjustedNumber,wireNumericControls,NUMERIC_HINT} from "../scripts/numeric.mjs";
import {readFile} from "node:fs/promises";
const counts=catalogCount();
test("seventeen populated compendium categories plus all 23 creature and 15 human mechanical profiles",()=>{
 assert.equal(CATALOG.length,17);assert.equal(counts.bestiary,23);assert.equal(counts.adversaries,15);
 assert.equal(counts.effects,72);assert.equal(counts.talents,56);assert.equal(counts.spells+counts.rituals,50);
 for(const [key,,,type,rows] of CATALOG){
  assert.ok(rows.length>0,key);
  for(const r of rows){const data=localization(r,true);assert.ok(data.name);assert.ok(data.system.reference||data.system.notes);if(type==="Actor"){assert.ok(data.system.body.max);assert.ok(data.items);}}
 }
});
test("spell and ritual summaries contain effects in both languages; references retained",()=>{
 for(const [key,,,type,rows] of CATALOG.filter(x=>["spells","rituals"].includes(x[0])))for(const r of rows){assert.ok(localization(r,true).system.effect,r.pt);assert.ok(localization(r,false).system.effect,r.en);assert.ok(!("localizedEffect" in localization(r,true).system));}
 assert.ok(CATALOG.find(x=>x[0]==="fear")[4][0].system.reference.includes("D66"));
});
test("Doom ability entries charge a point and regular ability entries do not",()=>{
 assert.ok(CATALOG.find(x=>x[0]==="doom-powers")[4].every(x=>x.system.doom===1));assert.ok(CATALOG.find(x=>x[0]==="abilities")[4].every(x=>!x.system.doom));
});
test("number step is exactly one and never exceeds min or max",()=>{
 assert.equal(adjustedNumber("3",1,"0","4"),4);
 assert.equal(adjustedNumber("4",1,"0","4"),4);
 assert.equal(adjustedNumber("0",-1,"0",""),0);
 assert.equal(adjustedNumber("2.5",-1,"0","100"),1.5);
});
test("click increments, right click decrements, double click edits without extra step",async()=>{
 class Input extends EventTarget{
  value="3";type="number";min="0";max="10";isConnected=true;classList={add(){},remove(){}};selected=false;changes=0;
  focus(){}select(){this.selected=true;}blur(){this.dispatchEvent(new Event("blur"));}
 }
 const el=new Input();el.addEventListener("change",()=>el.changes++);
 wireNumericControls({querySelectorAll:()=>[el]},"pt-BR");
 const trigger=(type,params={})=>{const e=new Event(type,{cancelable:true});Object.assign(e,params);return el.dispatchEvent(e);};
 const pause=()=>new Promise(r=>setTimeout(r,430));
 assert.equal(el.title,NUMERIC_HINT.pt);
 trigger("click",{button:0,detail:1});await pause();assert.equal(el.value,"4");
 trigger("contextmenu");assert.equal(el.value,"3");
 trigger("click",{button:0,detail:1});trigger("click",{button:0,detail:2});trigger("dblclick");await pause();
 assert.equal(el.value,"3");assert.equal(el.type,"text");assert.ok(el.selected);
 el.value="9";trigger("keydown",{key:"Enter"});assert.equal(el.value,"9");assert.equal(el.type,"number");assert.equal(el.changes,3);
});
test("character sheet contains no GM-only controls or duplicated upload shortcuts",async()=>{
 const html=await readFile(new URL("../templates/actor.hbs",import.meta.url),"utf8");
 for(const action of ["gm","damage","hazard","table","swap","actionReset","darkness","prototype","image","token"])assert.ok(!html.includes('data-eld="'+action+'"'),action);
 assert.equal((html.match(/data-edit="img"/g)||[]).length,1);
 assert.ok(html.includes('data-action="editImage"'));
 const css=await readFile(new URL("../styles/eldritch.css",import.meta.url),"utf8");
 assert.ok(!css.includes(".eldritch-dialog button"));
 assert.ok(css.includes("appearance:none!important"));
});

import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {CATALOG,localization} from "../scripts/catalog.mjs";
import {conditionModifier} from "../scripts/rules.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const pack=k=>CATALOG.find(p=>p[0]===k)[4];
test("all published item records and embedded creature items contain localized descriptions",()=>{
 for(const [, , ,type,rows] of CATALOG)for(const row of rows)for(const pt of [true,false]){
  const data=localization(row,pt);
  for(const item of type==="Item"?[data]:data.items){
   assert.ok(item.system.description?.length>4,item.name);
   assert.ok(!("localizedDescription" in item.system));
  }
 }
 assert.match(localization(pack("talents")[1],true).system.description,/duas vezes/);
 assert.match(localization(pack("equipment")[4],true).system.description,/1 Mente/);
 assert.equal(pack("weapons").find(x=>x.en==="Small explosive").system.blast,9);
 assert.equal(pack("items").find(x=>x.en==="Train passage").system.costMax,2);
});
test("effect items apply only when active and scoped, avoid duplicate native condition modifiers",()=>{
 const it={type:"effect",system:{active:true,modifier:2,modifierScope:"strength fight"}};
 assert.equal(conditionModifier({conditions:{}},"strength","fight","skill",[it]),2);
 assert.equal(conditionModifier({conditions:{}},"wits","learning","skill",[it]),0);
 assert.equal(conditionModifier({conditions:{}},"strength","fight","skill",[{...it,system:{...it.system,active:false}}]),0);
 const blessed={type:"effect",system:{key:"blessed",active:true,modifier:1,modifierScope:"all"}};
 assert.equal(conditionModifier({conditions:{blessed:1}},"strength","fight","skill",[blessed]),1);
});
test("identity items, armour and wealth moved to the intended tabs; selectors replace free text keys",()=>{
 const js=read("scripts/sheets.mjs"),actor=read("templates/actor.hbs"),item=read("templates/item.hbs");
 assert.equal((js.match(/\["identity",\["contact","debt"\]\]/g)||[]).length,2);
 assert.equal((js.match(/\["attacks",\["weapon","armor"\]\]/g)||[]).length,3);
 assert.equal((js.match(/\["effects",\["effect"\]\]/g)||[]).length,3);
 assert.ok(!actor.includes('name="system.contact"'));assert.ok(!actor.includes('name="system.debt"'));
 assert.match(actor,/\{\{#if gear\}\}[\s\S]*?name="system.wealth"/);
 assert.match(js,/add\("modifierScope","select"\)/);assert.match(js,/add\("skill","select"\)/);
 assert.match(item,/<select name="system.\{\{k\}\}">/);
});

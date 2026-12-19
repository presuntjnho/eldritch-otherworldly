import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {ageCategory,suggestedAllocation,allocationCheck,investigatorData} from "../scripts/creator-data.mjs";
import {ATTRS,SKILLS,initialBudget} from "../scripts/rules.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("age groups use the book budgets including the established age-50 boundary",()=>{
 for(const [age,group,budget] of [[16,"young",[15,10]],[25,"young",[15,10]],[26,"middle",[14,12]],[50,"middle",[14,12]],[51,"old",[13,14]]]){
  assert.equal(ageCategory(age),group);assert.deepEqual(initialBudget(group),budget);
 }
 assert.equal(ageCategory(15),null);assert.equal(ageCategory(30.5),null);
});
test("suggested and random allocation satisfy every age and key combination",()=>{
 for(const group of ["young","middle","old"])for(const a of Object.keys(ATTRS))for(const s of Object.keys(SKILLS))for(const method of [{},{random:true,rng:()=>0},{random:true,rng:()=>0.99}]){
  const {attributes,skills}=suggestedAllocation(group,a,s,method);
  assert.equal(allocationCheck(attributes,skills,group,a,s).valid,true);
  assert.equal(attributes[a],5);assert.equal(skills[s],3);
 }
});
test("manual allocation rejects fraction, out-of-range and unmet budget",()=>{
 const {attributes,skills}=suggestedAllocation("middle","strength","fight");
 assert.equal(allocationCheck({...attributes,strength:4.5,agility:attributes.agility+0.5},skills,"middle","strength","fight").valid,false);
 assert.equal(allocationCheck({...attributes,strength:6},skills,"middle","strength","fight").valid,false);
 assert.equal(allocationCheck(attributes,{...skills,fight:2},"middle","strength","fight").valid,false);
});
test("creation initializes derived resources, talent, contact and player ownership",()=>{
 const {attributes,skills}=suggestedAllocation("middle","strength","fight");
 const data={name:" Investigator ",age:30,ageGroup:"middle",keyAttribute:"strength",keySkill:"fight",wealth:5,attributes,skills,items:[{name:"Tough Body",type:"talent",system:{key:"toughBody"}},{name:"Contact",type:"contact",system:{}}],ownerId:"player"};
 const actor=investigatorData(data);
 assert.equal(actor.name,"Investigator");assert.equal(actor.type,"investigator");
 assert.equal(actor.system.body.value,attributes.strength+attributes.agility+2);
 assert.equal(actor.system.mind.value,attributes.wits+attributes.empathy);
 assert.equal(actor.system.body.max,actor.system.body.value);assert.equal(actor.system.luck,6);
 assert.equal(actor.system.capital,2);assert.equal(actor.system.creation,false);
 assert.equal(actor.ownership.player,3);assert.equal(actor.prototypeToken.actorLink,true);
 assert.throws(()=>investigatorData({...data,items:[]}));
 assert.throws(()=>investigatorData({...data,age:20}));
});
test("all actor sheets retain single-row attribute grids and move combat and weapons to Attacks",()=>{
 const css=read("styles/eldritch.css"),sheet=read("scripts/sheets.mjs"),tpl=read("templates/actor.hbs");
 assert.match(css,/\.eld-stat-grid-human\{grid-template-columns:repeat\(4,/);
 assert.match(css,/\.eld-stat-grid-creature\{grid-template-columns:repeat\(3,/);
 assert.match(css,/\.eld-attribute-scroll\{overflow-x:auto/);
 assert.match(tpl,/aria-orientation="vertical"/);
 assert.match(tpl,/\{\{#if attacks\}\}[\s\S]*?ELD\.tabs\.combat/);
 assert.equal((sheet.match(/\["attacks",\["weapon"\]\]/g)||[]).length,3);
 assert.equal((sheet.match(/\["gear",\["armor","gear"\]\]/g)||[]).length,2);
});
test("Central's side tabs expose all dedicated GM macro actions",()=>{
 const gm=read("templates/gm.hbs"),macros=read("scripts/compendia.mjs");
 const list=macros.split("export const MACROS=")[1].split("];")[0];
 const keys=[...list.matchAll(/\["([^"]+)",/g)].map(m=>m[1]).filter(k=>k!=="central");
 for(const k of keys)assert.ok(gm.includes('data-gm-macro="'+k+'"'),k);
 assert.match(gm,/aria-orientation="vertical"/);
 assert.match(macros,/return provisionMacros\(\)/);
});

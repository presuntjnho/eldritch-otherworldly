import {test} from "node:test";
import assert from "node:assert/strict";
import {ATTRS,SKILLS,initialBudget,creationCheck} from "../scripts/rules.mjs";
import {initialProgression,advancementPatch,progressionSummary,creationChoicePatch} from "../scripts/progression.mjs";
import {suggestedAllocation} from "../scripts/creator-data.mjs";
import {TALENTS,talentPreset,talentSelectionUpdate} from "../scripts/talents.mjs";
globalThis.foundry={documents:{ChatMessage:class{}}};
const {itemEnrichment}=await import("../scripts/compendia.mjs");
const base=()=>({creation:true,ageGroup:"middle",keyAttribute:"strength",keySkill:"fight",attributes:Object.fromEntries(Object.keys(ATTRS).map(a=>[a,3])),skills:Object.fromEntries(Object.keys(SKILLS).map(s=>[s,0])),xp:40});
test("budget indicators independently report assigned and unassigned points",()=>{
 const s=base(),p=progressionSummary(s);
 assert.equal(p.attributes.total,12);assert.equal(p.attributes.budget,14);assert.equal(p.attributes.remaining,2);
 assert.equal(p.skills.total,0);assert.equal(p.skills.budget,12);assert.equal(p.skills.remaining,12);assert.equal(p.valid,false);
});
test("changing a key automatically allocates appropriate points for every age bracket",()=>{
 for(const ageGroup of ["young","middle","old"])for(const keyAttribute of Object.keys(ATTRS))for(const keySkill of Object.keys(SKILLS)){
  const s={...base(),ageGroup,keyAttribute,keySkill};
  const p=creationChoicePatch(s,"ageGroup",ageGroup),[ap,sp]=initialBudget(ageGroup);
  const a=p["system.attributes"],sk=p["system.skills"];
  assert.equal(Object.values(a).reduce((n,v)=>n+v,0),ap);assert.equal(a[keyAttribute],5);
  assert.equal(Object.values(sk).reduce((n,v)=>n+v,0),sp);assert.equal(sk[keySkill],3);
  assert.ok(creationCheck(a,sk,ageGroup,keyAttribute,keySkill).valid);
 }
 const p=creationChoicePatch(base(),"keyAttribute","empathy");
 assert.equal(p["system.attributes"].empathy,5);assert.equal(p["system.skills"],undefined);
 assert.deepEqual(creationChoicePatch({...base(),creation:false},"ageGroup","old"),{"system.ageGroup":"old"});
});
test("earned skill points and actual XP expenditures update while initial budget stays fixed",()=>{
 const s={...base(),...suggestedAllocation("middle","strength","fight"),creation:false};
 s.progression=initialProgression(s);const patch=advancementPatch(s,"skills",20);
 s.progression=patch["system.progression"];s.xp=patch["system.xp"];s.skills.fight++;s.ageGroup="old";
 const p=progressionSummary(s,[{type:"talent"}]);
 assert.equal(p.skills.budget,12);assert.equal(p.skills.total,13);assert.equal(p.skills.difference,1);assert.equal(p.skillChange,1);assert.equal(p.xp,20);assert.equal(p.xpSpentTotal,20);assert.equal(p.talents,1);
 const next=advancementPatch(s,"talents",10);assert.equal(next["system.progression"].xpSpent.skills,20);assert.equal(next["system.progression"].xpSpent.talents,10);
 assert.throws(()=>advancementPatch(s,"wealth",30));
});
test("legacy characters retain their values without invented XP history",()=>{
 const s={...base(),creation:false};
 s.skills.fight=5;s.progression=initialProgression(s,{legacy:true});
 const p=progressionSummary(s);assert.equal(p.legacy,true);assert.equal(p.xpSpentTotal,0);assert.equal(p.skills.total,5);assert.equal(p.skillChange,0);
});
test("all 56 talent presets populate bilingual descriptive and mechanical data",()=>{
 assert.equal(TALENTS.length,56);
 for(const row of TALENTS)for(const pt of [false,true]){
  const p=talentPreset(row.system.key,pt),d=p.system;
  assert.equal(p.name,pt?row.pt:row.en);assert.ok(d.description);assert.ok(d.effect);assert.ok(d.reference);
  assert.equal(d.key,row.system.key);assert.equal(d.active,true);assert.equal(d.used,false);
  assert.equal(typeof d.bonus,"number");assert.equal(typeof d.modifier,"number");assert.equal(typeof d.perSession,"boolean");
 }
 const patch=talentSelectionUpdate("empathetic",true);
 assert.equal(patch.name,"Empático");assert.equal(patch["system.modifierScope"],"empathy");assert.equal(patch["system.castingAttribute"],"empathy");assert.equal(patch["system.bonus"],0);assert.match(patch["system.description"],/duas vezes/);
 assert.equal(talentPreset("medic",true).system.skill,"medicine");assert.equal(talentPreset("medic",true).system.perSession,true);
 assert.equal(talentPreset("healer",true).system.castingAttribute,"empathy");
 assert.equal(talentPreset("not-a-talent",true),null);
});
test("update fills empty old talent sheets but preserves personal text",()=>{
 const p=talentPreset("empathetic",true);
 const update=itemEnrichment({id:"1",name:"Novo Talento",type:"talent",system:{key:"empathetic",description:"",reference:""}},p);
 assert.equal(update.name,"Empático");assert.equal(update["system.castingAttribute"],"empathy");assert.ok(update["system.description"]);
 const custom=itemEnrichment({id:"2",name:"My version",type:"talent",system:{key:"empathetic",description:"Custom text",reference:"Personal reference"}},p);
 assert.equal(custom["system.description"],undefined);assert.equal(custom.name,undefined);
});

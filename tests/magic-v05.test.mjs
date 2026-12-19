import test from "node:test";
import assert from "node:assert/strict";
import {CATALOG,localization} from "../scripts/catalog.mjs";
import {castingProfile,magicResult,RITUAL_SKILLS} from "../scripts/magic.mjs";
import {conditionModifier,stats} from "../scripts/rules.mjs";
const rows=CATALOG.filter(x=>["spells","rituals"].includes(x[0])).flatMap(x=>x[4]);
const item=(key,pt=true)=>localization(rows.find(x=>x.system.key===key),pt);
const actor={type:"investigator",system:{attributes:{wits:4,empathy:3,strength:3,agility:3},skills:{learning:2,occult:3,will:2},conditions:{},body:{value:6,max:6,permanent:0},mind:{value:7,max:7,permanent:0}},items:[]};
test("all 50 entries have preselected casting method, action, resistance, duration, effect and consequence",()=>{
 assert.equal(rows.length,50);
 for(const row of rows)for(const pt of [true,false]){
  const d=localization(row,pt).system;
  assert.ok(d.key);assert.ok(d.effect);assert.ok(d.duration);assert.ok(d.failureEffect);assert.equal(d.resistSkill,"will");assert.equal(d.testKind,row.type);
  if(row.type==="spell"){assert.equal(d.castingAttribute,"wits");assert.equal(d.secondaryAttribute,"empathy");assert.equal(d.skill,"");assert.equal(d.threshold,1);}
  else{assert.ok(RITUAL_SKILLS.includes(d.skill));assert.ok(d.ritualCost>d.threshold);assert.equal(d.actionKind,"ceremony");}
 }
 assert.equal(item("alterFate").system.actionKind,"fast");assert.equal(item("banish").system.modifier,-3);
 assert.equal(item("summoning").system.otherworldModifier,-2);
 assert.equal(item("bloodMagic").system.selfHarm,1);
 assert.equal(item("bloodPact").system.successDoom,1);
});
test("normal casting uses Wits and Empathy; Lore uses Learning; Affinity adds one",()=>{
 assert.equal(castingProfile(actor,"spell").base,7);
 const lore={type:"talent",system:{key:"eldritchLore",active:true}},aff={type:"talent",system:{key:"magicalAffinity",active:true}};
 const p=castingProfile({...actor,items:[lore,aff]},"spell");
 assert.equal(p.base,6);assert.equal(p.skill,"learning");assert.equal(p.affinity,1);
 assert.equal(castingProfile({...actor,type:"creature",system:{attributes:{might:9}}},"spell").base,9);
});
test("ritual default sources and alternative skills compute the correct linked attribute",()=>{
 assert.equal(castingProfile(actor,"ritual",item("commune")).base,5);
 assert.equal(castingProfile(actor,"ritual",item("pactOfKnowledge")).base,6);
 assert.equal(castingProfile(actor,"ritual",item("bloodPact")).base,7);
 assert.equal(castingProfile(actor,"ritual",item("bloodPact"),"will").base,5);
 assert.equal(castingProfile(actor,"ritual",item("bloodPact"),"fight").base,7);
});
test("ritual threshold, full cost and one named bonus are distinct",()=>{
 const st={kind:"ritual",required:1,ritualCost:2,magic:{bonusEffect:"Bonus"},values:[6]};
 assert.deepEqual(magicResult(st),{success:true,costMet:false,bonusAvailable:false,consequence:true});
 assert.equal(magicResult({...st,values:[6,6]}).bonusAvailable,false);
 assert.equal(magicResult({...st,values:[6,6,6]}).bonusAvailable,true);
 assert.equal(magicResult({...st,values:[6,6,6],opposed:1}).bonusAvailable,false);
 assert.equal(magicResult({kind:"spell",required:1,values:[3],normalPushes:1}).consequence,true);
});
test("combined casting modifiers count both mental attributes but general modifier once",()=>{
 assert.equal(conditionModifier({conditions:{confused:1,doubtful:1,blessed:1}},["wits","empathy"],"","spell",[]),-3);
 assert.equal(stats(actor.system,[{type:"effect",system:{key:"magic-strengthOfMind-modifier",active:true,bonus:2}}]).mind,9);
});
test("Foundry mocked casting execution routes a spell and ritual with preset pools",async()=>{
 class Roll{constructor(formula){this.formula=formula;const n=Number(formula.split("d")[0]);this.dice=[{results:Array.from({length:n},()=>({result:6,active:true}))}];}async evaluate(){return this;}toJSON(){return {formula:this.formula};}}
 class App{}
 let dialog,reply;
 class ChatMessage{static getSpeaker(){return {};}static applyMode(x){return x;}static async create(x){return x;}}
 globalThis.foundry={documents:{ChatMessage},dice:{Roll},applications:{api:{ApplicationV2:App,HandlebarsApplicationMixin:x=>x,DialogV2:{wait:async(opts)=>{dialog=opts;return reply;}}}}};
 globalThis.game={i18n:{localize:k=>k,lang:"pt-BR"},settings:{get:(_id,k)=>k==="table"?{doom:0,teamwork:0,capacity:5,clocks:[]}:k==="messageMode"?"public":false},user:{targets:new Set()},combat:null};
 globalThis.ui={notifications:{warn:x=>{throw Error(x);}}};
 const {startRoll}=await import("../scripts/rolls.mjs");
 const a={...actor,isOwner:true,uuid:"Actor.a",name:"Tester"};
 reply={modifier:"0",bonus:"0",required:"1",opposed:"0",visibility:"public"};
 let m=await startRoll(a,"spell",{kind:"spell",item:{...item("banish"),uuid:"Item.banish"}});
 assert.equal(m.flags["eldritch-otherworldly"].roll.values.length,4);assert.match(dialog.content,/ELD.labels.wits \+ ELD.labels.empathy/);
 reply={...reply,ritualSkill:"will"};
 m=await startRoll(a,"occult",{kind:"ritual",item:{...item("commune"),uuid:"Item.commune"}});
 assert.equal(m.flags["eldritch-otherworldly"].roll.values.length,3);assert.equal(m.flags["eldritch-otherworldly"].roll.key,"will");assert.match(dialog.content,/value="will" selected/);
});
